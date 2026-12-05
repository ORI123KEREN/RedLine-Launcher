import { calculateNutritionTargets } from './nutritionCalc';
import { computePushUpSetPlan, getWorkoutStyleMeta } from '../daily/training';
import {
  WARDROBE_CATALOG,
  type OnboardingState,
  type RedlineDailyBlueprint,
  type RedlineExportSchema,
} from './types';

/** Deterministic, human-readable Setup Code (RL2-XXXX-XXXX) derived from profile content */
export function generateSetupCode(state: OnboardingState): string {
  const payload = JSON.stringify({
    id: state.identity,
    m: state.modules,
    b: state.focus.dailyBudgetMinutes,
    a: state.focus.blockedApps,
    st: state.focus.strictness,
    nm: state.nutrition.mode,
    g: state.nutrition.goal,
    w: state.nutrition.weightKg,
    h: state.nutrition.heightCm,
    pu: state.training.dailyPushUpsGoal,
    ws: state.training.workoutStyle,
    s: state.wardrobe.styleDirection,
    i: state.wardrobe.ownedItemIds,
    t: state.aiConfig.tone,
  });

  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const h1 = hash >>> 0;
  const h2 = Math.imul(h1 ^ 0x9e3779b9, 2654435761) >>> 0;

  const part = (num: number) => {
    let out = '';
    let n = num;
    for (let i = 0; i < 4; i++) {
      out += alphabet[n % alphabet.length];
      n = Math.floor(n / alphabet.length) + i * 7;
    }
    return out;
  };

  return `RL2-${part(h1)}-${part(h2)}`;
}

export function resolveOwnedWardrobeLabels(state: OnboardingState): string[] {
  const fromCatalog = state.wardrobe.ownedItemIds
    .map((id) => WARDROBE_CATALOG.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => item.labelEn);

  const custom = state.wardrobe.customItems.map((s) => s.trim()).filter(Boolean);
  const uploaded = (state.wardrobe.uploadedPhotos ?? []).map((p) => p.name.trim()).filter(Boolean);
  return [...fromCatalog, ...custom, ...uploaded];
}

/**
 * Builds the clean kotlinx.serialization-ready JSON schema (`redline_profile.json`)
 * for 1-tap Android Room / DataStore import.
 */
export function buildRedlineExportProfile(state: OnboardingState): RedlineExportSchema {
  const targets = calculateNutritionTargets({
    ...state.nutrition,
    weeklyTrainingDays: state.training.weeklyTrainingDays,
  });
  const setupCode = generateSetupCode(state);
  const items = resolveOwnedWardrobeLabels(state);
  const pushUpPlan = computePushUpSetPlan(
    state.training.dailyPushUpsGoal,
    state.training.maxPushUpsInOneSet
  );

  const blockedApps = [
    ...state.focus.blockedApps.map((id) => ({
      id,
      dailyLimitMinutes: state.focus.perAppLimitsMinutes[id] ?? null,
    })),
    ...state.focus.customBlockedApps.map((app) => ({
      id: app.name,
      dailyLimitMinutes: app.dailyLimitMinutes,
    })),
  ];

  return {
    version: '2.0.0',
    setupCode,
    generatedAt: new Date().toISOString(),
    identity: { ...state.identity },
    modules: { ...state.modules },
    focus: {
      currentScreenTimeAvg: state.focus.currentScreenTimeAvg,
      dailyBudgetMinutes: state.focus.dailyBudgetMinutes,
      distractionTriggers: [...state.focus.distractionTriggers],
      blockedApps,
      strictness: state.focus.strictness,
      blockShortsAndReels: state.focus.blockShortsAndReels,
      blockDistractingWebsites: state.focus.blockDistractingWebsites,
      autoZenDuringFocus: state.focus.autoZenDuringFocus,
      syncWithDnd: state.focus.syncWithDnd,
      schedules: state.focus.schedules,
      quietInboxKeywords: [...state.focus.quietInboxKeywords],
      awarenessQuestion: state.focus.awarenessQuestion.trim(),
    },
    nutrition: {
      enabled: state.modules.nutrition,
      mode: state.nutrition.mode,
      simpleFocus: state.nutrition.simpleFocus,
      goal: state.nutrition.goal,
      gender: state.nutrition.gender,
      age: state.nutrition.age,
      heightCm: state.nutrition.heightCm,
      weightKg: state.nutrition.weightKg,
      weeklyTrainingDays: state.training.weeklyTrainingDays,
      mealsPerDay: state.nutrition.mealsPerDay,
      cookingRatioPct: state.nutrition.cookingRatioPct,
      biggestStruggle: state.nutrition.biggestStruggle,
      dietaryPreferences: [...state.nutrition.dietaryPreferences],
      targets,
    },
    training: {
      fitnessLevel: state.training.fitnessLevel,
      dailyPushUpsGoal: state.training.dailyPushUpsGoal,
      maxPushUpsInOneSet: state.training.maxPushUpsInOneSet,
      pushUpsSetPlan: pushUpPlan.label,
      workoutStyle: state.training.workoutStyle,
      weeklyTrainingDays: state.training.weeklyTrainingDays,
      preferredTime: state.training.preferredTime,
      equipment: [...state.training.equipment],
    },
    healthSync: {
      source: state.healthSync.source,
      metrics: [...state.healthSync.metrics],
      dailyStepsGoal: state.healthSync.dailyStepsGoal,
      autoSleepRecoveryAlert: state.healthSync.autoSleepRecoveryAlert,
    },
    wardrobe: {
      enabled: state.modules.wardrobe,
      audienceFilter: state.wardrobe.audienceFilter,
      styleDirection: state.wardrobe.styleDirection,
      colorPalette: state.wardrobe.colorPalette,
      climateSensitivity: state.wardrobe.climateSensitivity,
      city: state.wardrobe.city.trim(),
      weatherAwareEnabled: state.wardrobe.weatherAwareEnabled,
      items,
      uploadedPhotoCount: (state.wardrobe.uploadedPhotos ?? []).length,
    },
    aiConfig: {
      ...state.aiConfig,
    },
  };
}

function pickBalancedOutfit(state: OnboardingState): string[] {
  const ownedCatalog = state.wardrobe.ownedItemIds
    .map((id) => WARDROBE_CATALOG.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const pickByCat = (cat: 'tops' | 'bottoms' | 'footwear' | 'outerwear') => {
    const found = ownedCatalog.find((i) => i.category === cat);
    return found ? found.labelEn : null;
  };

  const chosen = [
    pickByCat('tops'),
    pickByCat('bottoms'),
    pickByCat('footwear'),
    pickByCat('outerwear'),
  ].filter((x): x is string => Boolean(x));

  const customExtras = state.wardrobe.customItems.map((s) => s.trim()).filter(Boolean);
  if (customExtras.length > 0 && chosen.length < 4) {
    chosen.push(customExtras[0]);
  }

  if (chosen.length >= 2) return chosen;

  return ['Black Oversized Tee', 'Black Tailored Trousers', 'White Minimal Sneakers'];
}

const STRUGGLE_NOTES: Record<OnboardingState['nutrition']['biggestStruggle'], string> = {
  late_snacking: 'Kitchen closes alongside Night Redline to eliminate late grazing.',
  low_protein: 'Front-load 35–45g protein at Meal 1 so you never chase macros at night.',
  skipping_meals: 'Anchor consistent meal windows around your daily schedule.',
  portion_control: 'Pre-plate measured carb & protein portions before eating.',
  sugar_cravings: 'Pair high-protein meals with fruit and 3L hydration to flatten cravings.',
};

const PALETTE_LABELS: Record<OnboardingState['wardrobe']['colorPalette'], string> = {
  monochrome_black: 'Monochrome / All Black',
  neutral_denim: 'Neutral & Denim',
  earth_tones: 'Earth Tones',
  expressive: 'Expressive',
};

const CLIMATE_NOTES: Record<OnboardingState['wardrobe']['climateSensitivity'], string> = {
  runs_cold: 'Includes an easy top layer since you tend to run cold.',
  balanced: 'Balanced breathability for mild 22°C conditions.',
  runs_warm: 'Lightweight breathable fabrics prioritized since you run warm.',
};

/**
 * Instant, 100% client-side Unified Personal OS Blueprint generator tailored
 * to all 6 questionnaire steps (Identity, Focus, Fuel, Training, Wardrobe, AI Coach).
 */
export function buildLocalFallbackBlueprint(state: OnboardingState): RedlineDailyBlueprint {
  const targets = calculateNutritionTargets({
    ...state.nutrition,
    weeklyTrainingDays: state.training.weeklyTrainingDays,
  });
  const city = state.wardrobe.city.trim() || 'Tel Aviv';
  const activeSchedules = state.focus.schedules.filter((s) => s.enabled);

  const APP_LABELS: Record<string, string> = {
    instagram: 'Instagram',
    tiktok: 'TikTok',
    youtube: 'YouTube',
    chrome: 'Chrome',
    x: 'X',
    reddit: 'Reddit',
    snapchat: 'Snapchat',
  };

  const blockedWithCaps = [
    ...state.focus.blockedApps.map((id) => {
      const cap = state.focus.perAppLimitsMinutes[id];
      const name = APP_LABELS[id] ?? id.charAt(0).toUpperCase() + id.slice(1);
      return cap ? `${name} (${cap}m)` : name;
    }),
    ...state.focus.customBlockedApps.map((c) => `${c.name} (${c.dailyLimitMinutes}m)`),
  ];

  const blockedSummary =
    blockedWithCaps.length > 0 ? blockedWithCaps.join(', ') : 'distracting apps';

  const scheduleSummary =
    activeSchedules.length > 0
      ? activeSchedules.map((s) => `${s.start}–${s.end}`).join(' · ')
      : 'Flexible all-day guard';

  const pickedOutfit = pickBalancedOutfit(state);
  const perMealKcal = Math.round(targets.dailyCaloriesKcal / state.nutrition.mealsPerDay);
  const perMealProtein = Math.round(targets.dailyProteinG / state.nutrition.mealsPerDay);

  const isSimpleMode = state.nutrition.mode === 'simple';
  const hasVegan = state.nutrition.dietaryPreferences.includes('vegan');
  const hasVeg = state.nutrition.dietaryPreferences.includes('vegetarian');

  const mealExamples = hasVegan
    ? [
        'Seared tofu, tahini, greens & sourdough toast',
        'Quinoa & black lentil bowl with roasted chickpeas',
        'Plant protein shake with oats & almonds',
        'Roasted sweet potato, beans & crisp salad',
        'Edamame, avocado & whole-grain rice bowl',
      ]
    : hasVeg
      ? [
          '3-egg omelet, cottage cheese & fresh greens',
          'Quinoa bowl with halloumi & olive oil dressing',
          'High-protein Greek yogurt, berries & oats',
          'Shakshuka with whole-grain sourdough',
          'Whey protein shake with banana & almonds',
        ]
      : [
          '3 eggs, cottage cheese, greens & whole-grain toast',
          'Grilled chicken breast, basmati rice & crisp salad',
          'Baked salmon, roasted sweet potato & broccoli',
          'High-protein yogurt bowl with berries & almonds',
          'Lean turkey wrap or whey shake + fruit',
        ];

  const mealsList = Array.from({ length: state.nutrition.mealsPerDay }, (_, idx) => {
    const example = mealExamples[idx % mealExamples.length];
    if (isSimpleMode && state.nutrition.simpleFocus === 'structured_meals') {
      return `Meal ${idx + 1}: ${example}`;
    }
    if (isSimpleMode && state.nutrition.simpleFocus === 'protein_focus') {
      return `Meal ${idx + 1} (~${perMealProtein}g protein): ${example}`;
    }
    return `Meal ${idx + 1} (~${perMealKcal} kcal · ${perMealProtein}g P): ${example}`;
  });

  const nutritionTitle =
    isSimpleMode && state.nutrition.simpleFocus === 'structured_meals'
      ? `Structured Rhythm · ${state.nutrition.mealsPerDay} meals · ${targets.waterLiters}L H2O`
      : isSimpleMode && state.nutrition.simpleFocus === 'protein_focus'
        ? `Protein Focus · ${targets.dailyProteinG}g protein · ${targets.waterLiters}L H2O`
        : `${targets.dailyCaloriesKcal.toLocaleString('en-US')} kcal · ${targets.dailyProteinG}g Protein · ${targets.waterLiters}L H2O`;

  const pushUpPlan = computePushUpSetPlan(
    state.training.dailyPushUpsGoal,
    state.training.maxPushUpsInOneSet
  );
  const styleMeta = getWorkoutStyleMeta(state.training.workoutStyle);
  const equipLabel =
    state.training.equipment.length === 0 || state.training.equipment.includes('none')
      ? 'No equipment required'
      : state.training.equipment
          .map((e) => e.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()))
          .join(', ');

  const focusTitle =
    state.aiConfig.tone === 'strict_accountability'
      ? `Zero-Excuse Cap: ${state.focus.dailyBudgetMinutes} min/day`
      : state.aiConfig.tone === 'tactical_direct'
        ? `Hard Ceiling: ${state.focus.dailyBudgetMinutes} min/day`
        : `Balanced Focus Budget: ${state.focus.dailyBudgetMinutes} min/day`;

  const crossSystemInsight =
    state.aiConfig.tone === 'strict_accountability'
      ? `No negotiation: keep screens under ${state.focus.dailyBudgetMinutes}m, knock out ${state.training.dailyPushUpsGoal} push-ups (${pushUpPlan.label}), and lock apps at ${state.identity.bedTime} so late-night habits never derail your ${targets.dailyCaloriesKcal} kcal target.`
      : state.aiConfig.tone === 'calm_coach'
        ? `Your ${state.identity.wakeTime}–${state.identity.bedTime} rhythm connects smoothly: pre-picked ${pickedOutfit[0]} clears morning friction, ${pushUpPlan.label} push-ups trigger your +250 kcal training fuel buffer, and Auto-Zen protects deep work.`
        : `System locked: ${state.focus.dailyBudgetMinutes}m screen cap + ${pushUpPlan.label} push-ups + ${targets.dailyCaloriesKcal} kcal fuel (+250 kcal on training days) + ${pickedOutfit[0]} ready by ${state.identity.wakeTime}.`;

  return {
    simulatedWeather: `${city} · 22°C Clear`,
    focusTitle,
    focusBullets: [
      `Active limits: ${blockedSummary}.`,
      `${state.focus.strictness === 'strict_zero_bypass' ? 'Zero-Bypass Strict Mode armed' : 'Balanced guardrails active'} · Windows: ${scheduleSummary}.`,
      `Quiet Inbox bypass: ${state.focus.quietInboxKeywords.slice(0, 4).join(', ') || 'OTP, Urgent'}.`,
      `Block-screen prompt: "${state.focus.awarenessQuestion || 'Does this move me forward right now?'}"`,
    ],
    nutritionTitle,
    nutritionMeals: [...mealsList.slice(0, 3), STRUGGLE_NOTES[state.nutrition.biggestStruggle]],
    trainingTitle: `${styleMeta.labelEn} · ${state.training.weeklyTrainingDays}×/week (${state.training.preferredTime})`,
    trainingPushUpsPlan: `${state.training.dailyPushUpsGoal} reps/day → ${pushUpPlan.label}`,
    trainingBullets: [
      `Level: ${state.training.fitnessLevel.charAt(0).toUpperCase() + state.training.fitnessLevel.slice(1)} · Gear: ${equipLabel}.`,
      `Auto-sync: Hitting ${state.training.dailyPushUpsGoal} push-ups or completing a session adds +250 kcal & +20g protein in Fuel.`,
      state.healthSync.source === 'none'
        ? 'Watch sync disabled — tracking push-ups & workouts locally on phone.'
        : `Watch sync (${state.healthSync.source === 'health_connect' ? 'Google Health Connect' : 'Google Fit'}): ${state.healthSync.dailyStepsGoal.toLocaleString('en-US')} daily steps goal${state.healthSync.autoSleepRecoveryAlert ? ' · <6.5h sleep recovery guard' : ''}.`,
    ],
    outfitTitle: `${state.wardrobe.styleDirection.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} · ${PALETTE_LABELS[state.wardrobe.colorPalette]}`,
    outfitItems: pickedOutfit,
    outfitNote: `${CLIMATE_NOTES[state.wardrobe.climateSensitivity]} Selected strictly from your owned closet.`,
    crossSystemInsight,
  };
}

/**
 * Instant zero-cost local advisor reply for the interactive sandbox.
 */
export function buildLocalAdvisorReply(state: OnboardingState, question: string): string {
  const targets = calculateNutritionTargets({
    ...state.nutrition,
    weeklyTrainingDays: state.training.weeklyTrainingDays,
  });
  const outfit = pickBalancedOutfit(state);
  const pushUpPlan = computePushUpSetPlan(
    state.training.dailyPushUpsGoal,
    state.training.maxPushUpsInOneSet
  );
  const q = question.toLowerCase();

  const asksReset = q.includes('over') || q.includes('youtube') || q.includes('reset');
  if (asksReset) {
    const toneLead =
      state.aiConfig.tone === 'strict_accountability'
        ? 'Reset immediately — no excuses:'
        : state.aiConfig.tone === 'calm_coach'
          ? 'Clean reset for the rest of today:'
          : 'Tactical reset:';
    return [
      toneLead,
      `• Focus: Activate Auto-Zen for the next 60 minutes to protect your ${state.focus.dailyBudgetMinutes}m cap.`,
      `• Training: Knock out 1 set of ${pushUpPlan.repsPerSet} push-ups right now to break screen inertia.`,
      `• Fuel: Make your next meal clean protein (~${Math.round(targets.dailyProteinG / state.nutrition.mealsPerDay)}g) + 1L water within ${targets.dailyCaloriesKcal} kcal.`,
    ].join('\n');
  }

  return [
    `• Outfit from your closet: ${outfit.slice(0, 3).join(' + ')}${outfit[3] ? ` layered with ${outfit[3]}` : ''}.`,
    `• Push-Up & Workout Plan: ${pushUpPlan.label} (${state.training.dailyPushUpsGoal}/day) + ${getWorkoutStyleMeta(state.training.workoutStyle).labelEn}.`,
    `• Post-Training Fuel: Training Day adds +250 kcal & +20g protein (${targets.dailyCaloriesKcal + 250} kcal / ${targets.dailyProteinG + 20}g total).`,
  ].join('\n');
}

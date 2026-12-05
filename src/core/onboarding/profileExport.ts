import type { LanguageCode } from '../model/types';
import { calculateNutritionTargets } from './nutritionCalc';
import {
  WARDROBE_CATALOG,
  type OnboardingState,
  type RedlineDailyBlueprint,
  type RedlineExportSchema,
} from './types';

/** Deterministic, human-readable Setup Code (RL2-XXXX-XXXX) derived from profile content */
export function generateSetupCode(state: OnboardingState): string {
  const payload = JSON.stringify({
    b: state.focus.dailyBudgetMinutes,
    a: state.focus.blockedApps,
    g: state.nutrition.goal,
    w: state.nutrition.weightKg,
    h: state.nutrition.heightCm,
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
  let h1 = hash >>> 0;
  let h2 = Math.imul(h1 ^ 0x9e3779b9, 2654435761) >>> 0;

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

export function resolveOwnedWardrobeLabels(
  state: OnboardingState,
  language: LanguageCode
): string[] {
  const fromCatalog = state.wardrobe.ownedItemIds
    .map((id) => WARDROBE_CATALOG.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => (language === 'he' ? item.labelHe : item.labelEn));

  const custom = state.wardrobe.customItems.map((s) => s.trim()).filter(Boolean);
  return [...fromCatalog, ...custom];
}

/**
 * Builds the clean kotlinx.serialization-ready JSON schema (`redline_profile.json`)
 * for 1-tap Android Room / DataStore import.
 */
export function buildRedlineExportProfile(
  state: OnboardingState,
  language: LanguageCode = 'he'
): RedlineExportSchema {
  const targets = calculateNutritionTargets(state.nutrition);
  const setupCode = generateSetupCode(state);
  const items = resolveOwnedWardrobeLabels(state, language);

  return {
    version: '2.0.0',
    setupCode,
    generatedAt: new Date().toISOString(),
    focus: {
      dailyBudgetMinutes: state.focus.dailyBudgetMinutes,
      blockedApps: state.focus.blockedApps.map((id) => ({
        id,
        dailyLimitMinutes: state.focus.perAppLimitsMinutes[id] ?? null,
      })),
      blockShortsAndReels: state.focus.blockShortsAndReels,
      blockDistractingWebsites: state.focus.blockDistractingWebsites,
      syncWithDnd: state.focus.syncWithDnd,
      schedules: state.focus.schedules,
      awarenessQuestion: state.focus.awarenessQuestion.trim(),
    },
    nutrition: {
      goal: state.nutrition.goal,
      gender: state.nutrition.gender,
      age: state.nutrition.age,
      heightCm: state.nutrition.heightCm,
      weightKg: state.nutrition.weightKg,
      weeklyTrainingDays: state.nutrition.weeklyTrainingDays,
      mealsPerDay: state.nutrition.mealsPerDay,
      dietaryPreferences: state.nutrition.dietaryPreferences,
      targets,
    },
    wardrobe: {
      styleDirection: state.wardrobe.styleDirection,
      city: state.wardrobe.city.trim(),
      weatherAwareEnabled: state.wardrobe.weatherAwareEnabled,
      items,
    },
    aiConfig: {
      ...state.aiConfig,
    },
  };
}

/**
 * Explicit offline/fallback Blueprint summary used ONLY when Gemini API is unavailable
 * and clearly surfaced with an inline status indicator (never masked as live Gemini output).
 */
export function buildLocalFallbackBlueprint(
  state: OnboardingState,
  language: LanguageCode
): RedlineDailyBlueprint {
  const isHe = language === 'he';
  const targets = calculateNutritionTargets(state.nutrition);
  const items = resolveOwnedWardrobeLabels(state, language);
  const city = state.wardrobe.city.trim() || (isHe ? 'תל אביב' : 'Tel Aviv');
  const blockedList =
    state.focus.blockedApps.length > 0
      ? state.focus.blockedApps.join(', ')
      : isHe
        ? 'אפליקציות מסיחות'
        : 'distracting apps';

  const pickedOutfit =
    items.length >= 3
      ? items.slice(0, 4)
      : isHe
        ? ['טי-שירט אוברסייז שחורה', 'מכנס מחויט שחור', 'סניקרס לבנות מינימליות']
        : ['Black Oversized Tee', 'Black Tailored Pants', 'White Minimal Sneakers'];

  const perMealKcal = Math.round(targets.dailyCaloriesKcal / state.nutrition.mealsPerDay);
  const perMealProtein = Math.round(targets.dailyProteinG / state.nutrition.mealsPerDay);

  if (isHe) {
    return {
      simulatedWeather: `${city} · 21°C בהיר`,
      focusTitle: `תקציב יומי: ${state.focus.dailyBudgetMinutes} דק׳`,
      focusBullets: [
        `גבול קשיח על: ${blockedList}.`,
        state.focus.blockShortsAndReels
          ? 'חסימת Shorts & Reels פעילה לאורך כל היום.'
          : 'מעקב זמן מסך פעיל עם פס התקדמות שקט.',
        `שאלת המודעות במסך החסימה: "${state.focus.awarenessQuestion}"`,
      ],
      nutritionTitle: `${targets.dailyCaloriesKcal} kcal · ${targets.dailyProteinG}g חלבון · ${targets.waterLiters}L מים`,
      nutritionMeals: Array.from({ length: state.nutrition.mealsPerDay }, (_, idx) => {
        return `ארוחה ${idx + 1}: כ-${perMealKcal} קק״ל · ${perMealProtein}g חלבון`;
      }),
      outfitTitle: `כיוון סטייל: ${state.wardrobe.styleDirection.replace('_', ' ')}`,
      outfitItems: pickedOutfit,
      outfitNote: state.wardrobe.weatherAwareEnabled
        ? `מותאם לטמפרטורה נעימה ב${city} מתוך הפריטים שבארון שלך.`
        : 'בחירה נקייה מתוך פריטי הבסיס שסימנת בארון.',
      crossSystemInsight: state.aiConfig.nightRedlineNutritionSync
        ? `בזמן חלון הלילה Redline נועל את ${blockedList} ומוריד טריגרים של נשנוש מאוחר כדי לשמור על יעד ה-${targets.dailyCaloriesKcal} קק״ל.`
        : `שילוב של בוקר מסודר (${pickedOutfit[0]}) עם תקציב של ${state.focus.dailyBudgetMinutes} דק׳ מסך משאיר אנרגיה נקייה לעמידה ביעד החלבון (${targets.dailyProteinG}g).`,
    };
  }

  return {
    simulatedWeather: `${city} · 21°C Clear`,
    focusTitle: `Daily Budget: ${state.focus.dailyBudgetMinutes} min`,
    focusBullets: [
      `Active Redline guardrails on: ${blockedList}.`,
      state.focus.blockShortsAndReels
        ? 'Shorts & Reels blocker armed across all sessions.'
        : 'Quiet 2px screen-time bar tracking active.',
      `Block screen prompt: "${state.focus.awarenessQuestion}"`,
    ],
    nutritionTitle: `${targets.dailyCaloriesKcal} kcal · ${targets.dailyProteinG}g Protein · ${targets.waterLiters}L Water`,
    nutritionMeals: Array.from({ length: state.nutrition.mealsPerDay }, (_, idx) => {
      return `Meal ${idx + 1}: ~${perMealKcal} kcal · ${perMealProtein}g protein`;
    }),
    outfitTitle: `Direction: ${state.wardrobe.styleDirection.replace('_', ' ')}`,
    outfitItems: pickedOutfit,
    outfitNote: state.wardrobe.weatherAwareEnabled
      ? `Matched to mild weather in ${city} using your owned essentials.`
      : 'Clean combination built directly from your selected wardrobe.',
    crossSystemInsight: state.aiConfig.nightRedlineNutritionSync
      ? `When Night Redline locks ${blockedList}, late-night scrolling and snacking cues drop together, protecting your ${targets.dailyCaloriesKcal} kcal target.`
      : `Removing morning decision friction (${pickedOutfit[0]}) while capping screen time at ${state.focus.dailyBudgetMinutes} min keeps energy aligned with your ${targets.dailyProteinG}g protein target.`,
  };
}

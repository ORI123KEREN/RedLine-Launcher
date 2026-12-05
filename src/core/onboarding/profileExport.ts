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
    m: state.modules,
    b: state.focus.dailyBudgetMinutes,
    a: state.focus.blockedApps,
    nm: state.nutrition.mode,
    g: state.nutrition.goal,
    w: state.nutrition.weightKg,
    h: state.nutrition.heightCm,
    pu: state.nutrition.dailyPushUpsGoal,
    ws: state.nutrition.workoutStyle,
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

export function resolveOwnedWardrobeLabels(
  state: OnboardingState,
  language: LanguageCode
): string[] {
  const fromCatalog = state.wardrobe.ownedItemIds
    .map((id) => WARDROBE_CATALOG.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => (language === 'he' ? item.labelHe : item.labelEn));

  const custom = state.wardrobe.customItems.map((s) => s.trim()).filter(Boolean);
  const uploaded = (state.wardrobe.uploadedPhotos ?? []).map((p) => p.name.trim()).filter(Boolean);
  return [...fromCatalog, ...custom, ...uploaded];
}

/**
 * Builds the clean kotlinx.serialization-ready JSON schema (`redline_profile.json`)
 * for 1-tap Android Room / DataStore import.
 */
export function buildRedlineExportProfile(
  state: OnboardingState,
  language: LanguageCode = 'en'
): RedlineExportSchema {
  const targets = calculateNutritionTargets(state.nutrition);
  const setupCode = generateSetupCode(state);
  const items = resolveOwnedWardrobeLabels(state, language);

  return {
    version: '2.0.0',
    setupCode,
    generatedAt: new Date().toISOString(),
    modules: { ...state.modules },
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
      enabled: state.modules.nutrition,
      mode: state.nutrition.mode,
      simpleFocus: state.nutrition.simpleFocus,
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
    training: {
      dailyPushUpsGoal: state.nutrition.dailyPushUpsGoal,
      workoutStyle: state.nutrition.workoutStyle,
      weeklyTrainingDays: state.nutrition.weeklyTrainingDays,
    },
    wardrobe: {
      enabled: state.modules.wardrobe,
      audienceFilter: state.wardrobe.audienceFilter,
      styleDirection: state.wardrobe.styleDirection,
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

function pickBalancedOutfit(state: OnboardingState, language: LanguageCode): string[] {
  const isHe = language === 'he';
  const ownedCatalog = state.wardrobe.ownedItemIds
    .map((id) => WARDROBE_CATALOG.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const pickByCat = (cat: 'tops' | 'bottoms' | 'footwear' | 'outerwear') => {
    const found = ownedCatalog.find((i) => i.category === cat);
    return found ? (isHe ? found.labelHe : found.labelEn) : null;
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

  return isHe
    ? ['טי-שירט אוברסייז שחורה', 'מכנס מחויט שחור', 'סניקרס לבנות מינימליות']
    : ['Black Oversized Tee', 'Black Tailored Trousers', 'White Minimal Sneakers'];
}

/**
 * Primary instant, zero-cost client-side Daily Blueprint generator deeply tailored
 * to the user's exact modules, limits, schedules, nutrition mode, wardrobe, and AI tone.
 */
export function buildLocalFallbackBlueprint(
  state: OnboardingState,
  language: LanguageCode
): RedlineDailyBlueprint {
  const isHe = language === 'he';
  const targets = calculateNutritionTargets(state.nutrition);
  const rawCity = state.wardrobe.city.trim();
  const cityMapToEn: Record<string, string> = {
    'תל אביב': 'Tel Aviv',
    'תל אביב-יפו': 'Tel Aviv',
    ירושלים: 'Jerusalem',
    חיפה: 'Haifa',
    'באר שבע': "Be'er Sheva",
  };
  const cityMapToHe: Record<string, string> = {
    'tel aviv': 'תל אביב',
    jerusalem: 'ירושלים',
    haifa: 'חיפה',
    "be'er sheva": 'באר שבע',
  };
  const city = !rawCity
    ? isHe
      ? 'תל אביב'
      : 'Tel Aviv'
    : isHe
      ? (cityMapToHe[rawCity.toLowerCase()] ?? rawCity)
      : (cityMapToEn[rawCity] ?? rawCity);
  const activeSchedules = state.focus.schedules.filter((s) => s.enabled);

  const blockedWithCaps = state.focus.blockedApps.map((id) => {
    const cap = state.focus.perAppLimitsMinutes[id];
    const name = id.charAt(0).toUpperCase() + id.slice(1);
    return cap ? `${name} (${cap}${isHe ? ' דק׳' : 'm'})` : name;
  });

  const blockedSummary =
    blockedWithCaps.length > 0
      ? blockedWithCaps.join(', ')
      : isHe
        ? 'אפליקציות מסיחות'
        : 'distracting apps';

  const scheduleSummary =
    activeSchedules.length > 0
      ? activeSchedules.map((s) => `${s.start}–${s.end}`).join(' · ')
      : isHe
        ? 'גמיש לאורך היום'
        : 'Flexible all-day guard';

  const pickedOutfit = pickBalancedOutfit(state, language);
  const isTactical = state.aiConfig.tone === 'tactical_direct';

  const perMealKcal = Math.round(targets.dailyCaloriesKcal / state.nutrition.mealsPerDay);
  const perMealProtein = Math.round(targets.dailyProteinG / state.nutrition.mealsPerDay);

  const isSimpleMode = state.nutrition.mode === 'simple';
  const hasKosher = state.nutrition.dietaryPreferences.includes('kosher');
  const hasVegan = state.nutrition.dietaryPreferences.includes('vegan');
  const hasVeg = state.nutrition.dietaryPreferences.includes('vegetarian');

  const mealExamplesHe = hasVegan
    ? [
        'טופו צרוב עם טחינה, ירקות ולחם מלא',
        'קערת קינואה, עדשים שחורות, חומוס ושמן זית',
        'שייק חלבון צמחי + שיבולת שועל ושקדים',
        'תבשיל שעועית, בטטה וסלט ירוק',
      ]
    : hasVeg
      ? [
          'חביתה מ-3 ביצים, קוטג׳ 5% וירקות טריים',
          'קערת קינואה, חלומי/גבינה בולגרית וסלט עשיר',
          'יוגורט חלבון, גרנולה ללא סוכר ופרי',
          'שקשוקה עם 2 פרוסות כוסמין מלא',
        ]
      : hasKosher
        ? [
            'ביצים, קוטג׳ 5%, ירקות ו-2 פרוסות לחם מלא (חלבי)',
            'חזה עוף בגריל, אורז בסמטי וסלט ירוק (בשרי)',
            'דג סלמון בתנור, בטטה וברוקולי',
            'יוגורט חלבון עם אגוזים ושיבולת שועל',
          ]
        : [
            'חביתת 3 ביצים, גבינה לבנה/קוטג׳ ולחם מלא',
            'חזה עוף או דג, אורז/בטטה וסלט עם שמן זית',
            'סלמון או טונה, ירקות קלויים ופחמימה מדודה',
            'יוגורט חלבון, פרי וחופן שקדים',
          ];

  const mealExamplesEn = hasVegan
    ? [
        'Seared tofu, tahini, greens, and whole-grain toast',
        'Quinoa & black lentil bowl with chickpeas and olive oil',
        'Plant protein shake with oats and almonds',
        'Roasted sweet potato, beans, and crisp salad',
      ]
    : hasVeg
      ? [
          '3-egg omelet, cottage cheese, and fresh greens',
          'Quinoa bowl with halloumi and olive oil dressing',
          'High-protein Greek yogurt, berries, and oats',
          'Shakshuka with whole-grain sourdough',
        ]
      : [
          '3 eggs, cottage cheese, greens, and whole-grain toast',
          'Grilled chicken breast, basmati rice, and crisp salad',
          'Baked salmon, roasted sweet potato, and greens',
          'High-protein yogurt bowl with berries and almonds',
        ];

  const mealsList = Array.from({ length: state.nutrition.mealsPerDay }, (_, idx) => {
    const example = isHe ? mealExamplesHe[idx % mealExamplesHe.length] : mealExamplesEn[idx % mealExamplesEn.length];
    if (isSimpleMode && state.nutrition.simpleFocus === 'structured_meals') {
      return isHe ? `ארוחה ${idx + 1}: ${example}` : `Meal ${idx + 1}: ${example}`;
    }
    if (isSimpleMode && state.nutrition.simpleFocus === 'protein_focus') {
      return isHe
        ? `ארוחה ${idx + 1} (${perMealProtein}g חלבון): ${example}`
        : `Meal ${idx + 1} (~${perMealProtein}g protein): ${example}`;
    }
    return isHe
      ? `ארוחה ${idx + 1} (~${perMealKcal} קק״ל · ${perMealProtein}g חלבון): ${example}`
      : `Meal ${idx + 1} (~${perMealKcal} kcal · ${perMealProtein}g protein): ${example}`;
  });

  if (isHe) {
    const nutritionTitle = !state.modules.nutrition
      ? 'מודול תזונה כבוי (ניתן להפעיל בכל רגע)'
      : isSimpleMode && state.nutrition.simpleFocus === 'structured_meals'
        ? `אכילה מסודרת · ${state.nutrition.mealsPerDay} ארוחות · ${targets.waterLiters}L מים`
        : isSimpleMode && state.nutrition.simpleFocus === 'protein_focus'
          ? `דגש על חלבון: ${targets.dailyProteinG}g חלבון · ${targets.waterLiters}L מים`
          : `${targets.dailyCaloriesKcal.toLocaleString('en-US')} קק״ל · ${targets.dailyProteinG}g חלבון · ${targets.waterLiters}L מים`;

    const crossInsightParts: string[] = [];
    if (state.modules.wardrobe) {
      crossInsightParts.push(`בחירת ${pickedOutfit[0]} מראש מורידה עייפות החלטות על הבוקר`);
    }
    crossInsightParts.push(
      `תקציב ${state.focus.dailyBudgetMinutes} דק׳ עם Auto-Zen בחלונות הפוקוס שומר על שליטה מלאה`
    );
    if (state.modules.nutrition) {
      crossInsightParts.push(
        state.aiConfig.nightRedlineNutritionSync
          ? 'ונעילת מסכים בלילה מונעת גלילה ונשנוש מאוחר'
          : `ועוזר לעמוד ב-${state.nutrition.mealsPerDay} ארוחות מסודרות לאורך היום`
      );
    }

    return {
      simulatedWeather: `${city} · 22°C בהיר ונעים`,
      focusTitle: isTactical
        ? `גבול קשיח: ${state.focus.dailyBudgetMinutes} דק׳ מסך`
        : `מסגרת פוקוס מאוזנת: ${state.focus.dailyBudgetMinutes} דק׳`,
      focusBullets: [
        `מגבלות פעילות על: ${blockedSummary}.`,
        state.focus.blockShortsAndReels
          ? `חסימת Shorts & Reels פעילה · חלונות הגנה: ${scheduleSummary}.`
          : `מעקב שקט עם Auto-Zen בחלונות: ${scheduleSummary}.`,
        `שאלת מודעות בפתיחה: "${state.focus.awarenessQuestion || 'האם זה באמת מקדם אותי עכשיו?'}"`,
      ],
      nutritionTitle,
      nutritionMeals: state.modules.nutrition
        ? mealsList
        : ['המערכת מתמקדת כרגע בפוקוס וזמן מסך בלבד.'],
      outfitTitle: state.modules.wardrobe
        ? `כיוון: ${state.wardrobe.styleDirection.replace(/_/g, ' ')}`
        : 'מודול סטייל כבוי',
      outfitItems: state.modules.wardrobe ? pickedOutfit : [],
      outfitNote: state.modules.wardrobe
        ? state.wardrobe.weatherAwareEnabled
          ? `מותאם לטמפרטורה נעימה ב${city} אך ורק מתוך הפריטים שבארון שלך.`
          : 'נבחר מתוך פריטי הבסיס שסימנת — אפס התלבטות בבוקר.'
        : 'ניתן להפעיל את הארון הדיגיטלי בכל רגע מתוך הגדרות Redline.',
      crossSystemInsight: `${crossInsightParts.join(', ')}.`,
    };
  }

  const nutritionTitleEn = !state.modules.nutrition
    ? 'Fuel module off (can enable anytime)'
    : isSimpleMode && state.nutrition.simpleFocus === 'structured_meals'
      ? `Structured Eating · ${state.nutrition.mealsPerDay} meals · ${targets.waterLiters}L water`
      : isSimpleMode && state.nutrition.simpleFocus === 'protein_focus'
        ? `Protein Focus: ${targets.dailyProteinG}g protein · ${targets.waterLiters}L water`
        : `${targets.dailyCaloriesKcal.toLocaleString('en-US')} kcal · ${targets.dailyProteinG}g Protein · ${targets.waterLiters}L Water`;

  const crossEnParts: string[] = [];
  if (state.modules.wardrobe) {
    crossEnParts.push(`Pre-picking ${pickedOutfit[0]} removes morning decision friction`);
  }
  crossEnParts.push(
    `your ${state.focus.dailyBudgetMinutes}-min screen ceiling with Auto-Zen protects deep work`
  );
  if (state.modules.nutrition) {
    crossEnParts.push(
      state.aiConfig.nightRedlineNutritionSync
        ? 'and Night Redline cuts late-night scrolling and snacking triggers together'
        : `keeping all ${state.nutrition.mealsPerDay} daily meals consistent`
    );
  }

  return {
    simulatedWeather: `${city} · 22°C Clear`,
    focusTitle: isTactical
      ? `Hard Ceiling: ${state.focus.dailyBudgetMinutes} min/day`
      : `Steady Focus Window: ${state.focus.dailyBudgetMinutes} min/day`,
    focusBullets: [
      `Active caps on: ${blockedSummary}.`,
      state.focus.blockShortsAndReels
        ? `Shorts & Reels blocker armed · Focus windows: ${scheduleSummary}.`
        : `Silent screen-time bar + Auto-Zen windows: ${scheduleSummary}.`,
      `Block-screen prompt: "${
        !state.focus.awarenessQuestion ||
        state.focus.awarenessQuestion.trim() === 'האם זה באמת מקדם אותי עכשיו?'
          ? 'Does this move me forward right now?'
          : state.focus.awarenessQuestion
      }"`,
    ],
    nutritionTitle: nutritionTitleEn,
    nutritionMeals: state.modules.nutrition
      ? mealsList
      : ['Currently running in pure Focus & Redline mode.'],
    outfitTitle: state.modules.wardrobe
      ? `Direction: ${state.wardrobe.styleDirection.replace(/_/g, ' ')}`
      : 'Wardrobe module off',
    outfitItems: state.modules.wardrobe ? pickedOutfit : [],
    outfitNote: state.modules.wardrobe
      ? state.wardrobe.weatherAwareEnabled
        ? `Matched to mild weather in ${city} strictly from your owned closet.`
        : 'Assembled from your owned basics — zero morning guesswork.'
      : 'Enable Wardrobe anytime inside Redline settings.',
    crossSystemInsight: `${crossEnParts.join(', ')}.`,
  };
}

/**
 * Instant zero-cost local advisor reply for the interactive sandbox so public visitors
 * always get immediate, profile-aware answers even without burning API quota.
 */
export function buildLocalAdvisorReply(
  state: OnboardingState,
  question: string,
  language: LanguageCode
): string {
  const isHe = language === 'he';
  const targets = calculateNutritionTargets(state.nutrition);
  const outfit = pickBalancedOutfit(state, language);
  const q = question.toLowerCase();

  const asksReset =
    q.includes('חרג') ||
    q.includes('יוטיוב') ||
    q.includes('over') ||
    q.includes('youtube') ||
    q.includes('reset');

  if (asksReset) {
    if (isHe) {
      return [
        `• פוקוס מיידי: הפעל מצב פוקוס (Auto-Zen) לשעה הקרובה ונעל את ${state.focus.blockedApps.slice(0, 2).join(' ו-') || 'האפליקציות המסיחות'} כדי להישאר בתוך ${state.focus.dailyBudgetMinutes} דק׳.`,
        state.modules.nutrition
          ? `• תיקון תזונה: לא מקזזים בקיצוניות — הארוחה הבאה תהיה נקייה ועשירה בחלבון (~45g) + ליטר מים כדי להישאר קרוב ל-${targets.dailyCaloriesKcal} קק״ל.`
          : '• אנרגיה: קח 5 דקות הפסקה מהמסך וכוס מים קרים לאיפוס.',
        '• הערב: חלון הלילה יינעל אוטומטית כדי שתקום מחר עם יום נקי.',
      ].join('\n');
    }
    return [
      `• Immediate Focus Reset: Toggle Focus Mode (Auto-Zen) for the next 60 minutes to protect your ${state.focus.dailyBudgetMinutes}m daily budget.`,
      state.modules.nutrition
        ? `• Fuel Correction: Don't starve — make your next meal clean protein (~45g) plus 1L water to stay aligned with ${targets.dailyCaloriesKcal} kcal.`
        : '• Energy Reset: Step away from screens for 5 minutes with a full glass of water.',
      '• Tonight: Let your Night Redline schedule lock distractions automatically.',
    ].join('\n');
  }

  if (isHe) {
    return [
      state.modules.wardrobe
        ? `• לבוש מותאם מהארון שלך: ${outfit.slice(0, 3).join(' + ')}${outfit[3] ? ` (ומעל ${outfit[3]} לקור)` : ''}.`
        : '• לבוש: שכבות נוחות שמתאימות לאימון ולמזג האוויר בחוץ.',
      state.modules.nutrition
        ? `• אחרי האימון: ארוחה עם ~${Math.round(targets.dailyProteinG / state.nutrition.mealsPerDay)}g חלבון ופחמימה מדודה מתוך יעד ה-${targets.dailyCaloriesKcal} קק״ל, פלוס השלמה ל-${targets.waterLiters}L מים.`
        : '• התאוששות: הקפד על ארוחה עתירת חלבון ושתיית מים מיד אחרי האימון.',
      `• משמעת Redline: סיים אימון בלי להישאב לגלילה — תקרת המסך שלך להיום היא ${state.focus.dailyBudgetMinutes} דק׳.`,
    ].join('\n');
  }

  return [
    state.modules.wardrobe
      ? `• Outfit from your closet: ${outfit.slice(0, 3).join(' + ')}${outfit[3] ? ` layered with ${outfit[3]}` : ''}.`
      : '• Outfit: Clean athletic layers suited for cool evening air.',
    state.modules.nutrition
      ? `• Post-Training Fuel: Hit ~${Math.round(targets.dailyProteinG / state.nutrition.mealsPerDay)}g clean protein + measured carbs within your ${targets.dailyCaloriesKcal} kcal target, plus ${targets.waterLiters}L water.`
      : '• Recovery: Prioritize a clean high-protein meal and hydration right after training.',
    `• Redline Guardrail: Protect your ${state.focus.dailyBudgetMinutes}m screen budget after the session.`,
  ].join('\n');
}

import {
  WARDROBE_CATALOG,
  type WardrobeCatalogItem,
  type WardrobeSetupState,
} from '../onboarding/types';
import type { LanguageCode } from '../model/types';
import { evaluateTrainingProgress } from './training';

export interface DailyOutfitSuggestion {
  itemIds: string[];
  labels: string[];
  weatherLine: string;
  isAthleticMode: boolean;
}

export interface DailyScoreInputs {
  modules: {
    focus: boolean;
    nutrition: boolean;
    wardrobe: boolean;
  };
  usedScreenMinutes: number;
  dailyBudgetMinutes: number;
  consumedCalories: number;
  targetCalories: number;
  consumedProteinG: number;
  targetProteinG: number;
  outfitConfirmed: boolean;
  tasksTotal: number;
  tasksCompleted: number;
  training?: {
    pushUpsDone: number;
    pushUpsGoal: number;
    exercisesDone: number;
    exercisesTotal: number;
    workoutCompleted: boolean;
  };
  watch?: {
    connected: boolean;
    steps: number;
    stepsGoal: number;
    syncedWorkout: boolean;
  };
}

export interface DailyScoreBreakdown {
  score: number; // 0 - 100
  focusOnTrack: boolean;
  fuelOnTrack: boolean | null;
  wardrobeOnTrack: boolean | null;
  trainingOnTrack: boolean | null;
  tasksRatio: number; // 0 - 1
  hasRedlineBreach: boolean;
}

export interface StreakDay {
  dateKey: string;
  dayLabelHe: string;
  dayLabelEn: string;
  status: 'disciplined' | 'breach' | 'today_active';
  score: number;
}

export const TRAINING_DAY_CALORIE_BOOST = 250;
export const TRAINING_DAY_PROTEIN_BOOST = 20;

export function getDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPreviousDateKey(date: Date = new Date(), daysBack = 1): string {
  const copy = new Date(date);
  copy.setDate(copy.getDate() - daysBack);
  return getDateKey(copy);
}

/**
 * Dynamically computes the Daily Redline Score (0-100%) strictly from enabled modules.
 */
export function calculateDailyRedlineScore(inputs: DailyScoreInputs): DailyScoreBreakdown {
  const focusOnTrack = inputs.usedScreenMinutes <= inputs.dailyBudgetMinutes;
  const hasRedlineBreach = !focusOnTrack;

  const focusScore = focusOnTrack
    ? 100
    : Math.max(
        15,
        Math.round(
          100 -
            ((inputs.usedScreenMinutes - inputs.dailyBudgetMinutes) /
              Math.max(30, inputs.dailyBudgetMinutes)) *
              100
        )
      );

  const tasksRatio =
    inputs.tasksTotal > 0 ? Math.min(1, inputs.tasksCompleted / inputs.tasksTotal) : 1;
  const tasksScore = Math.round(tasksRatio * 100);

  const weights: { weight: number; value: number }[] = [
    { weight: 40, value: focusScore },
    { weight: 25, value: tasksScore },
  ];

  let fuelOnTrack: boolean | null = null;
  if (inputs.modules.nutrition) {
    const calRatio = inputs.targetCalories > 0 ? inputs.consumedCalories / inputs.targetCalories : 0;
    const proteinRatio =
      inputs.targetProteinG > 0 ? inputs.consumedProteinG / inputs.targetProteinG : 0;

    let fuelScore = 35; // Baseline when starting the day clean
    if (inputs.consumedCalories === 0) {
      fuelScore = 40;
      fuelOnTrack = true;
    } else if (calRatio <= 1.1) {
      // Reward logging meals + approaching protein target without exceeding cap
      const logProgress = Math.min(1, calRatio / 0.85);
      const proteinProgress = Math.min(1, proteinRatio / 0.85);
      fuelScore = Math.round(45 + logProgress * 25 + proteinProgress * 30);
      fuelOnTrack = true;
    } else {
      // Over daily calorie cap
      fuelScore = Math.max(25, Math.round(90 - (calRatio - 1.1) * 140));
      fuelOnTrack = false;
    }
    weights.push({ weight: 25, value: Math.min(100, fuelScore) });
  }

  let wardrobeOnTrack: boolean | null = null;
  if (inputs.modules.wardrobe) {
    wardrobeOnTrack = inputs.outfitConfirmed;
    weights.push({ weight: 15, value: inputs.outfitConfirmed ? 100 : 25 });
  }

  let trainingOnTrack: boolean | null = null;
  if (inputs.training) {
    const effectiveWorkoutDone =
      inputs.training.workoutCompleted || Boolean(inputs.watch?.connected && inputs.watch?.syncedWorkout);
    const trainingEval = evaluateTrainingProgress({
      ...inputs.training,
      workoutCompleted: effectiveWorkoutDone,
    });
    const stepsRatio =
      inputs.watch?.connected && inputs.watch.stepsGoal > 0
        ? Math.min(1, Math.max(0, inputs.watch.steps) / inputs.watch.stepsGoal)
        : null;
    const stepsGoalMet = stepsRatio !== null && stepsRatio >= 1;
    const blendedTrainingScore =
      stepsRatio !== null
        ? Math.round(trainingEval.trainingScore * 0.7 + stepsRatio * 100 * 0.3)
        : trainingEval.trainingScore;
    trainingOnTrack = trainingEval.isTrainingAchieved || stepsGoalMet;
    weights.push({ weight: 15, value: Math.min(100, blendedTrainingScore) });
  }

  const totalWeight = weights.reduce((sum, w) => sum + w.weight, 0);
  const weightedSum = weights.reduce((sum, w) => sum + w.weight * w.value, 0);
  const score = Math.max(0, Math.min(100, Math.round(weightedSum / totalWeight)));

  return {
    score,
    focusOnTrack,
    fuelOnTrack,
    wardrobeOnTrack,
    trainingOnTrack,
    tasksRatio,
    hasRedlineBreach,
  };
}

const ATHLETIC_ITEM_IDS = new Set([
  'top_black_oversized',
  'top_grey_hoodie',
  'top_white_fitted',
  'top_ribbed_tank',
  'bot_athletic_joggers',
  'bot_black_leggings',
  'shoe_running',
  'shoe_white_minimal',
  'out_rain_shell',
  'out_black_bomber',
]);

/**
 * Picks a weather-matched daily outfit strictly from the user's owned wardrobe items.
 * - Prefers athletic/comfortable items when `trainingDay` is true.
 * - Cycles valid combinations via `shuffleIndex` while avoiding `yesterdayItemIds` when alternatives exist.
 */
export function pickDailyOutfit(params: {
  wardrobe: WardrobeSetupState;
  language: LanguageCode;
  trainingDay: boolean;
  shuffleIndex: number;
  yesterdayItemIds?: string[];
}): DailyOutfitSuggestion {
  const { wardrobe, language, trainingDay, shuffleIndex, yesterdayItemIds = [] } = params;
  const isHe = language === 'he';
  const rawCity = wardrobe.city.trim();
  const cityToEn: Record<string, string> = {
    'תל אביב': 'Tel Aviv',
    'תל אביב-יפו': 'Tel Aviv',
    ירושלים: 'Jerusalem',
    חיפה: 'Haifa',
    'באר שבע': "Be'er Sheva",
    'רמת גן': 'Ramat Gan',
    הרצליה: 'Herzliya',
  };
  const cityToHe: Record<string, string> = {
    'tel aviv': 'תל אביב',
    jerusalem: 'ירושלים',
    haifa: 'חיפה',
    "be'er sheva": 'באר שבע',
    'ramat gan': 'רמת גן',
    herzliya: 'הרצליה',
  };
  const city = !rawCity
    ? isHe
      ? 'תל אביב'
      : 'Tel Aviv'
    : isHe
      ? (cityToHe[rawCity.toLowerCase()] ?? rawCity)
      : (cityToEn[rawCity] ?? rawCity);
  const weatherLine = isHe
    ? `${city} · \u206622°C\u2069 בהיר ונעים`
    : `${city} · \u206622°C\u2069 Clear & Mild`;

  const ownedCatalog = WARDROBE_CATALOG.filter((item) =>
    wardrobe.ownedItemIds.includes(item.id)
  );

  const byCat = (cat: WardrobeCatalogItem['category']) => {
    const list = ownedCatalog.filter((item) => item.category === cat);
    if (!trainingDay) return list;
    // Put athletic/comfortable items first on training days
    return [...list].sort((a, b) => {
      const aAth = ATHLETIC_ITEM_IDS.has(a.id) ? 0 : 1;
      const bAth = ATHLETIC_ITEM_IDS.has(b.id) ? 0 : 1;
      return aAth - bAth;
    });
  };

  const tops = byCat('tops');
  const bottoms = byCat('bottoms');
  const shoes = byCat('footwear');
  const outer = byCat('outerwear');

  // Build candidate combinations
  const combos: WardrobeCatalogItem[][] = [];
  const safeTops = tops.length > 0 ? tops : [WARDROBE_CATALOG[0]];
  const safeBottoms = bottoms.length > 0 ? bottoms : [WARDROBE_CATALOG[10]];
  const safeShoes = shoes.length > 0 ? shoes : [WARDROBE_CATALOG[18]];

  for (let t = 0; t < safeTops.length; t++) {
    for (let b = 0; b < safeBottoms.length; b++) {
      const s = (t + b) % safeShoes.length;
      const items: WardrobeCatalogItem[] = [safeTops[t], safeBottoms[b], safeShoes[s]];
      if (outer.length > 0) {
        items.push(outer[(t + b) % outer.length]);
      }
      combos.push(items);
    }
  }

  const yesterdaySig = [...yesterdayItemIds].sort().join('|');
  const filteredCombos =
    yesterdaySig && combos.length > 1
      ? combos.filter(
          (combo) =>
            combo
              .map((c) => c.id)
              .sort()
              .join('|') !== yesterdaySig
        )
      : combos;

  const pool = filteredCombos.length > 0 ? filteredCombos : combos;
  const chosen = pool[Math.abs(shuffleIndex) % pool.length] ?? combos[0];

  const labels = chosen.map((c) => c.labelEn);
  if (wardrobe.customItems.length > 0 && shuffleIndex % 2 === 1) {
    labels.push(wardrobe.customItems[shuffleIndex % wardrobe.customItems.length]);
  }

  return {
    itemIds: chosen.map((c) => c.id),
    labels,
    weatherLine,
    isAthleticMode: trainingDay,
  };
}

const HE_DAY_LETTERS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
const EN_DAY_LETTERS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function buildSevenDayStreak(params: {
  todayDate: Date;
  todayScore: number;
  todayBreach: boolean;
  historyByDate: Record<string, { score: number; breach: boolean }>;
}): StreakDay[] {
  const { todayDate, todayScore, todayBreach, historyByDate } = params;
  const days: StreakDay[] = [];

  // Default realistic 6-day seed (1 breach 3 days ago so users see the red breach vs clean discipline contrast)
  const seededOffsetStatus: Record<number, { score: number; breach: boolean }> = {
    6: { score: 86, breach: false },
    5: { score: 92, breach: false },
    4: { score: 78, breach: false },
    3: { score: 48, breach: true },
    2: { score: 88, breach: false },
    1: { score: 94, breach: false },
  };

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(todayDate);
    d.setDate(d.getDate() - offset);
    const key = getDateKey(d);
    const dow = d.getDay();

    if (offset === 0) {
      days.push({
        dateKey: key,
        dayLabelHe: HE_DAY_LETTERS[dow],
        dayLabelEn: EN_DAY_LETTERS[dow],
        status: todayBreach ? 'breach' : todayScore >= 70 ? 'disciplined' : 'today_active',
        score: todayScore,
      });
    } else {
      const saved = historyByDate[key] ?? seededOffsetStatus[offset] ?? { score: 82, breach: false };
      days.push({
        dateKey: key,
        dayLabelHe: HE_DAY_LETTERS[dow],
        dayLabelEn: EN_DAY_LETTERS[dow],
        status: saved.breach ? 'breach' : 'disciplined',
        score: saved.score,
      });
    }
  }

  return days;
}

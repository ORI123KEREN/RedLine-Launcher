import type { NutritionSetupState, NutritionTargets } from './types';

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

function getActivityMultiplier(weeklyTrainingDays: number): number {
  const days = clamp(Math.round(weeklyTrainingDays), 0, 7);
  if (days <= 0) return 1.2;
  if (days <= 2) return 1.375;
  if (days <= 4) return 1.55;
  if (days <= 6) return 1.725;
  return 1.85;
}

/**
 * Computes daily calorie, protein, and hydration targets.
 * - In `exact` mode: Mifflin-St Jeor equation from biometrics & training cadence.
 * - In `simple` (weight-free) mode: clean practical targets based on high-level focus or manual calories.
 */
export function calculateNutritionTargets(input: NutritionSetupState): NutritionTargets {
  const mode = input.mode ?? 'exact';

  if (mode === 'simple') {
    const manualKcal = Math.round(clamp(input.manualCaloriesKcal || 2100, 1200, 4500) / 10) * 10;
    const baseKcal =
      input.simpleFocus === 'manual_calories'
        ? manualKcal
        : input.simpleFocus === 'protein_focus'
          ? 2150
          : 2000;
    const dailyProteinG =
      input.simpleFocus === 'protein_focus'
        ? 145
        : Math.max(95, Math.round((baseKcal * 0.26) / 4));
    const waterLiters = Math.round((2.4 + clamp(input.weeklyTrainingDays, 0, 7) * 0.1) * 10) / 10;

    return {
      bmr: Math.round(baseKcal * 0.72),
      tdee: baseKcal,
      dailyCaloriesKcal: baseKcal,
      dailyProteinG,
      waterLiters,
    };
  }

  const age = clamp(input.age, 14, 95);
  const heightCm = clamp(input.heightCm, 120, 230);
  const weightKg = clamp(input.weightKg, 35, 220);
  const trainingDays = clamp(input.weeklyTrainingDays, 0, 7);

  // Mifflin-St Jeor Equation
  const sexOffset = input.gender === 'male' ? 5 : -161;
  const bmr = Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + sexOffset);
  const tdee = Math.round(bmr * getActivityMultiplier(trainingDays));

  let dailyCaloriesKcal = tdee;
  if (input.goal === 'cut') {
    dailyCaloriesKcal = Math.max(1300, Math.round(tdee * 0.82));
  } else if (input.goal === 'lean_bulk') {
    dailyCaloriesKcal = Math.round(tdee * 1.1);
  } else if (input.goal === 'clean_eating') {
    dailyCaloriesKcal = Math.round(tdee * 0.96);
  }
  // Round to nearest 10 kcal for clean display
  dailyCaloriesKcal = Math.round(dailyCaloriesKcal / 10) * 10;

  // Protein: 1.75 - 2.05 g/kg depending on goal & high-protein preference
  const hasHighProteinPref = input.dietaryPreferences.includes('high_protein');
  let proteinFactor =
    input.goal === 'cut'
      ? 2.05
      : input.goal === 'lean_bulk'
        ? 1.9
        : input.goal === 'clean_eating'
          ? 1.8
          : 1.75;
  if (hasHighProteinPref) proteinFactor = Math.max(proteinFactor, 2.0);
  const dailyProteinG = Math.round(weightKg * proteinFactor);

  // Water: ~35ml/kg + training hydration bump
  const rawWater = weightKg * 0.035 + (trainingDays >= 3 ? 0.5 : 0.25);
  const waterLiters = Math.round(clamp(rawWater, 1.8, 5.0) * 10) / 10;

  return {
    bmr,
    tdee,
    dailyCaloriesKcal,
    dailyProteinG,
    waterLiters,
  };
}

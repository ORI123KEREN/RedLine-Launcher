import type { NutritionSetupState, NutritionTargets } from './types';

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

function getActivityMultiplier(weeklyTrainingDays: number): number {
  const days = clamp(Math.round(weeklyTrainingDays), 0, 7);
  if (days === 0) return 1.2;
  if (days <= 2) return 1.375;
  if (days <= 4) return 1.55;
  if (days <= 6) return 1.725;
  return 1.9;
}

/**
 * Pure Mifflin-St Jeor calculation for Daily Calories (kcal), Protein (g), and Water (L).
 */
export function calculateNutritionTargets(input: NutritionSetupState): NutritionTargets {
  const age = clamp(input.age, 14, 95);
  const heightCm = clamp(input.heightCm, 120, 230);
  const weightKg = clamp(input.weightKg, 35, 220);
  const trainingDays = clamp(Math.round(input.weeklyTrainingDays), 0, 7);

  const bmrRaw =
    input.gender === 'male'
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

  const bmr = Math.round(bmrRaw);
  const tdee = Math.round(bmrRaw * getActivityMultiplier(trainingDays));

  let goalDelta = 0;
  let proteinPerKg = 1.8;

  if (input.goal === 'cut') {
    goalDelta = -450;
    proteinPerKg = 2.1;
  } else if (input.goal === 'lean_bulk') {
    goalDelta = 275;
    proteinPerKg = 2.0;
  }

  const minSafeCalories = input.gender === 'male' ? 1500 : 1250;
  const dailyCaloriesKcal = Math.max(
    minSafeCalories,
    Math.round((tdee + goalDelta) / 10) * 10
  );

  const dailyProteinG = Math.round(weightKg * proteinPerKg);

  const baseWater = weightKg * 0.035;
  const trainingBonus = trainingDays >= 4 ? 0.5 : trainingDays >= 2 ? 0.3 : 0.15;
  const waterLiters = Math.round((baseWater + trainingBonus) * 10) / 10;

  return {
    bmr,
    tdee,
    dailyCaloriesKcal,
    dailyProteinG,
    waterLiters,
  };
}

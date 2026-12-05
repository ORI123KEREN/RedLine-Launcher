import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateNutritionTargets } from './nutritionCalc';

test('calculates Mifflin-St Jeor BMR, TDEE, Cut/Maintain/Bulk calories, protein, and water accurately', () => {
  const maleMaintain = calculateNutritionTargets({
    goal: 'maintain',
    gender: 'male',
    age: 26,
    heightCm: 178,
    weightKg: 78,
    weeklyTrainingDays: 4,
    dietaryPreferences: [],
    mealsPerDay: 3,
  });

  // Male BMR = 10*78 + 6.25*178 - 5*26 + 5 = 780 + 1112.5 - 130 + 5 = 1767.5 -> 1768
  assert.equal(maleMaintain.bmr, 1768);
  // TDEE = 1767.5 * 1.55 = 2739.6 -> 2740
  assert.equal(maleMaintain.tdee, 2740);
  assert.equal(maleMaintain.dailyCaloriesKcal, 2740);
  assert.equal(maleMaintain.dailyProteinG, Math.round(78 * 1.8));
  assert.ok(maleMaintain.waterLiters >= 3.0 && maleMaintain.waterLiters <= 3.5);

  const maleCut = calculateNutritionTargets({
    goal: 'cut',
    gender: 'male',
    age: 26,
    heightCm: 178,
    weightKg: 78,
    weeklyTrainingDays: 4,
    dietaryPreferences: [],
    mealsPerDay: 3,
  });
  assert.equal(maleCut.dailyCaloriesKcal, 2290);
  assert.equal(maleCut.dailyProteinG, Math.round(78 * 2.1));

  const femaleBulk = calculateNutritionTargets({
    goal: 'lean_bulk',
    gender: 'female',
    age: 25,
    heightCm: 165,
    weightKg: 58,
    weeklyTrainingDays: 3,
    dietaryPreferences: [],
    mealsPerDay: 3,
  });
  // Female BMR = 580 + 1031.25 - 125 - 161 = 1325.25 -> 1325
  assert.equal(femaleBulk.bmr, 1325);
  assert.ok(femaleBulk.dailyCaloriesKcal > femaleBulk.tdee);
});

test('clamps extreme inputs safely without NaN', () => {
  const safe = calculateNutritionTargets({
    goal: 'cut',
    gender: 'female',
    age: 5,
    heightCm: 50,
    weightKg: 20,
    weeklyTrainingDays: -2,
    dietaryPreferences: [],
    mealsPerDay: 2,
  });
  assert.ok(Number.isFinite(safe.dailyCaloriesKcal));
  assert.ok(safe.dailyCaloriesKcal >= 1250);
});

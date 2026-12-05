import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateNutritionTargets } from './nutritionCalc';
import type { NutritionSetupState } from './types';

test('calculates Mifflin-St Jeor BMR, TDEE, Cut/Maintain/Bulk/Clean Eating calories, protein, and water accurately', () => {
  const base: NutritionSetupState = {
    mode: 'exact',
    simpleFocus: 'protein_focus',
    manualCaloriesKcal: 2100,
    goal: 'maintain',
    gender: 'male',
    age: 26,
    heightCm: 178,
    weightKg: 78,
    weeklyTrainingDays: 4,
    dietaryPreferences: ['high_protein'],
    mealsPerDay: 3,
    cookingRatioPct: 70,
    biggestStruggle: 'late_snacking',
  };

  const maintain = calculateNutritionTargets(base);
  const cut = calculateNutritionTargets({ ...base, goal: 'cut' });
  const bulk = calculateNutritionTargets({ ...base, goal: 'lean_bulk' });
  const clean = calculateNutritionTargets({ ...base, goal: 'clean_eating' });

  assert.equal(maintain.bmr, 1768);
  assert.equal(maintain.tdee, 2740);
  assert.ok(cut.dailyCaloriesKcal < maintain.dailyCaloriesKcal);
  assert.ok(bulk.dailyCaloriesKcal > maintain.dailyCaloriesKcal);
  assert.ok(clean.dailyCaloriesKcal <= maintain.dailyCaloriesKcal);
  assert.ok(cut.dailyProteinG >= 156);
  assert.ok(maintain.waterLiters >= 2.5 && maintain.waterLiters <= 4.0);
});

test('supports weight-free Simple Mode (structured meals, protein focus, and manual calorie target)', () => {
  const simpleBase: NutritionSetupState = {
    mode: 'simple',
    simpleFocus: 'manual_calories',
    manualCaloriesKcal: 2350,
    goal: 'maintain',
    gender: 'female',
    age: 30,
    heightCm: 165,
    weightKg: 60,
    weeklyTrainingDays: 3,
    dietaryPreferences: [],
    mealsPerDay: 3,
    cookingRatioPct: 50,
    biggestStruggle: 'low_protein',
  };

  const manual = calculateNutritionTargets(simpleBase);
  assert.equal(manual.dailyCaloriesKcal, 2350);
  assert.ok(manual.dailyProteinG >= 120);

  const proteinFocus = calculateNutritionTargets({
    ...simpleBase,
    simpleFocus: 'protein_focus',
  });
  assert.equal(proteinFocus.dailyProteinG, 145);
});

test('clamps extreme inputs safely without NaN', () => {
  const res = calculateNutritionTargets({
    mode: 'exact',
    simpleFocus: 'structured_meals',
    manualCaloriesKcal: 2000,
    goal: 'cut',
    gender: 'female',
    age: Number.NaN,
    heightCm: 0,
    weightKg: -10,
    weeklyTrainingDays: 99,
    dietaryPreferences: [],
    mealsPerDay: 2,
    cookingRatioPct: 100,
    biggestStruggle: 'skipping_meals',
  });

  assert.ok(Number.isFinite(res.dailyCaloriesKcal) && res.dailyCaloriesKcal >= 1300);
  assert.ok(Number.isFinite(res.dailyProteinG) && res.dailyProteinG > 0);
  assert.ok(Number.isFinite(res.waterLiters) && res.waterLiters >= 1.8);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSevenDayStreak,
  calculateDailyRedlineScore,
  pickDailyOutfit,
} from './dailyScore';
import type { WardrobeSetupState } from '../onboarding/types';

const TEST_WARDROBE: WardrobeSetupState = {
  audienceFilter: 'unisex',
  styleDirection: 'minimal_dark',
  colorPalette: 'monochrome_black',
  climateSensitivity: 'balanced',
  ownedItemIds: [
    'top_black_oversized',
    'top_white_fitted',
    'top_grey_hoodie',
    'bot_black_tailored',
    'bot_dark_jeans',
    'bot_athletic_joggers',
    'shoe_white_minimal',
    'shoe_running',
    'out_black_bomber',
  ],
  customItems: [],
  uploadedPhotos: [],
  city: 'Tel Aviv',
  weatherAwareEnabled: true,
};

test('calculates Daily Redline Score strictly from enabled modules', () => {
  const allOnPerfect = calculateDailyRedlineScore({
    modules: { focus: true, nutrition: true, wardrobe: true },
    usedScreenMinutes: 60,
    dailyBudgetMinutes: 150,
    consumedCalories: 2000,
    targetCalories: 2150,
    consumedProteinG: 150,
    targetProteinG: 155,
    outfitConfirmed: true,
    tasksTotal: 3,
    tasksCompleted: 3,
  });
  assert.equal(allOnPerfect.score, 100);
  assert.equal(allOnPerfect.hasRedlineBreach, false);
  assert.equal(allOnPerfect.fuelOnTrack, true);
  assert.equal(allOnPerfect.wardrobeOnTrack, true);

  const focusOnly = calculateDailyRedlineScore({
    modules: { focus: true, nutrition: false, wardrobe: false },
    usedScreenMinutes: 40,
    dailyBudgetMinutes: 120,
    consumedCalories: 0,
    targetCalories: 2000,
    consumedProteinG: 0,
    targetProteinG: 140,
    outfitConfirmed: false,
    tasksTotal: 2,
    tasksCompleted: 2,
  });
  assert.equal(focusOnly.score, 100);
  assert.equal(focusOnly.fuelOnTrack, null);
  assert.equal(focusOnly.wardrobeOnTrack, null);

  const breached = calculateDailyRedlineScore({
    modules: { focus: true, nutrition: false, wardrobe: false },
    usedScreenMinutes: 210,
    dailyBudgetMinutes: 120,
    consumedCalories: 0,
    targetCalories: 2000,
    consumedProteinG: 0,
    targetProteinG: 140,
    outfitConfirmed: false,
    tasksTotal: 3,
    tasksCompleted: 0,
  });
  assert.equal(breached.hasRedlineBreach, true);
  assert.ok(breached.score < 50);
});

test('pickDailyOutfit prefers athletic items on training days and avoids yesterday exact outfit', () => {
  const trainingOutfit = pickDailyOutfit({
    wardrobe: TEST_WARDROBE,
    language: 'he',
    trainingDay: true,
    shuffleIndex: 0,
  });
  assert.equal(trainingOutfit.isAthleticMode, true);
  assert.ok(trainingOutfit.itemIds.includes('bot_athletic_joggers'));

  const nextDayOutfit = pickDailyOutfit({
    wardrobe: TEST_WARDROBE,
    language: 'he',
    trainingDay: false,
    shuffleIndex: 0,
    yesterdayItemIds: trainingOutfit.itemIds,
  });
  assert.notEqual(
    [...nextDayOutfit.itemIds].sort().join('|'),
    [...trainingOutfit.itemIds].sort().join('|')
  );
});

test('buildSevenDayStreak returns 7 ordered days with breach status reflected for today', () => {
  const streak = buildSevenDayStreak({
    todayDate: new Date('2026-12-05T10:00:00'),
    todayScore: 85,
    todayBreach: false,
    historyByDate: {},
  });
  assert.equal(streak.length, 7);
  assert.equal(streak[6].dateKey, '2026-12-05');
  assert.equal(streak[6].status, 'disciplined');
});

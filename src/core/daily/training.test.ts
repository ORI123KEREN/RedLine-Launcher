import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORKOUT_STYLES,
  evaluateTrainingProgress,
  getDefaultWorkoutChecklist,
} from './training';
import { calculateDailyRedlineScore } from './dailyScore';
import { buildRedlineExportProfile } from '../onboarding/profileExport';
import { INITIAL_ONBOARDING_STATE } from '../onboarding/onboardingStore';

test('provides distinct pre-populated workout checklists for every workout style', () => {
  for (const style of WORKOUT_STYLES) {
    const items = getDefaultWorkoutChecklist(style.id);
    assert.ok(items.length >= 4, `Expected >=4 exercises for ${style.id}`);
    assert.ok(items.every((ex) => ex.titleEn.length > 0 && ex.titleHe.length > 0 && !ex.done));
  }
});

test('evaluateTrainingProgress detects push-ups goal hit and workout completion accurately', () => {
  const start = evaluateTrainingProgress({
    pushUpsDone: 0,
    pushUpsGoal: 100,
    exercisesDone: 0,
    exercisesTotal: 4,
    workoutCompleted: false,
  });
  assert.equal(start.pushUpsPct, 0);
  assert.equal(start.pushUpsGoalMet, false);
  assert.equal(start.isTrainingAchieved, false);
  assert.equal(start.trainingScore, 25);

  const pushUpsHit = evaluateTrainingProgress({
    pushUpsDone: 100,
    pushUpsGoal: 100,
    exercisesDone: 0,
    exercisesTotal: 4,
    workoutCompleted: false,
  });
  assert.equal(pushUpsHit.pushUpsPct, 100);
  assert.equal(pushUpsHit.pushUpsGoalMet, true);
  assert.equal(pushUpsHit.isTrainingAchieved, true);
  assert.ok(pushUpsHit.trainingScore >= 80);

  const fullDone = evaluateTrainingProgress({
    pushUpsDone: 100,
    pushUpsGoal: 100,
    exercisesDone: 4,
    exercisesTotal: 4,
    workoutCompleted: true,
  });
  assert.equal(fullDone.trainingScore, 100);
});

test('completing training lifts Daily Redline Score', () => {
  const base = calculateDailyRedlineScore({
    modules: { focus: true, nutrition: true, wardrobe: true },
    usedScreenMinutes: 50,
    dailyBudgetMinutes: 150,
    consumedCalories: 1200,
    targetCalories: 2200,
    consumedProteinG: 95,
    targetProteinG: 160,
    outfitConfirmed: false,
    tasksTotal: 3,
    tasksCompleted: 1,
    training: {
      pushUpsDone: 0,
      pushUpsGoal: 50,
      exercisesDone: 0,
      exercisesTotal: 4,
      workoutCompleted: false,
    },
  });

  const trained = calculateDailyRedlineScore({
    modules: { focus: true, nutrition: true, wardrobe: true },
    usedScreenMinutes: 50,
    dailyBudgetMinutes: 150,
    consumedCalories: 1200,
    targetCalories: 2450,
    consumedProteinG: 95,
    targetProteinG: 180,
    outfitConfirmed: false,
    tasksTotal: 3,
    tasksCompleted: 1,
    training: {
      pushUpsDone: 50,
      pushUpsGoal: 50,
      exercisesDone: 4,
      exercisesTotal: 4,
      workoutCompleted: true,
    },
  });

  assert.equal(base.trainingOnTrack, false);
  assert.equal(trained.trainingOnTrack, true);
  assert.ok(trained.score > base.score);
});

test('buildRedlineExportProfile includes training goal and workout style', () => {
  const exported = buildRedlineExportProfile(
    {
      ...INITIAL_ONBOARDING_STATE,
      nutrition: {
        ...INITIAL_ONBOARDING_STATE.nutrition,
        dailyPushUpsGoal: 100,
        workoutStyle: 'gym_ppl',
      },
    },
    'en'
  );
  assert.equal(exported.training.dailyPushUpsGoal, 100);
  assert.equal(exported.training.workoutStyle, 'gym_ppl');
  assert.equal(exported.training.weeklyTrainingDays, INITIAL_ONBOARDING_STATE.nutrition.weeklyTrainingDays);
});

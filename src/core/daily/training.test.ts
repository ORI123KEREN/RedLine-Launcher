import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORKOUT_STYLES,
  computePushUpSetPlan,
  evaluateTrainingProgress,
  getDefaultWorkoutChecklist,
} from './training';
import { calculateDailyRedlineScore } from './dailyScore';
import { buildRedlineExportProfile } from '../onboarding/profileExport';
import { INITIAL_ONBOARDING_STATE } from '../onboarding/onboardingStore';

test('provides distinct pre-populated workout checklists for all 5 workout splits', () => {
  assert.equal(WORKOUT_STYLES.length, 5);
  for (const style of WORKOUT_STYLES) {
    const items = getDefaultWorkoutChecklist(style.id);
    assert.ok(items.length >= 4, `Expected >=4 exercises for ${style.id}`);
    assert.ok(items.every((ex) => ex.titleEn.length > 0 && ex.detailEn.length > 0 && !ex.done));
  }
});

test('computePushUpSetPlan splits daily push-up goal realistically based on single-set max', () => {
  const plan100 = computePushUpSetPlan(100, '20_40');
  assert.equal(plan100.sets, 5);
  assert.equal(plan100.repsPerSet, 20);
  assert.equal(plan100.label, '5 × 20 reps');

  const planBeginner = computePushUpSetPlan(20, 'under_10');
  assert.equal(planBeginner.sets, 4);
  assert.equal(planBeginner.repsPerSet, 5);
  assert.equal(planBeginner.label, '4 × 5 reps');

  const planAdvanced = computePushUpSetPlan(150, '40_plus');
  assert.equal(planAdvanced.sets, 5);
  assert.equal(planAdvanced.repsPerSet, 30);
  assert.equal(planAdvanced.label, '5 × 30 reps');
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

test('buildRedlineExportProfile includes identity, training goal, push-up set plan, and workout split', () => {
  const exported = buildRedlineExportProfile({
    ...INITIAL_ONBOARDING_STATE,
    identity: {
      ...INITIAL_ONBOARDING_STATE.identity,
      preferredAppLanguage: 'he',
      unitSystem: 'imperial',
      clockFormat: '12h',
    },
    training: {
      ...INITIAL_ONBOARDING_STATE.training,
      dailyPushUpsGoal: 100,
      maxPushUpsInOneSet: '20_40',
      workoutStyle: 'gym_ppl',
      weeklyTrainingDays: 5,
    },
  });
  assert.equal(exported.identity.preferredAppLanguage, 'he');
  assert.equal(exported.identity.unitSystem, 'imperial');
  assert.equal(exported.identity.clockFormat, '12h');
  assert.equal(exported.training.dailyPushUpsGoal, 100);
  assert.equal(exported.training.pushUpsSetPlan, '5 × 20 reps');
  assert.equal(exported.training.workoutStyle, 'gym_ppl');
  assert.equal(exported.training.weeklyTrainingDays, 5);
});

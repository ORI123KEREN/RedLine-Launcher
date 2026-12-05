import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateWatchCoordination,
  getWatchScenarioSnapshot,
  shiftTimeEarlier,
} from './healthSync';
import { calculateDailyRedlineScore } from './dailyScore';
import type { HealthSyncSetupState } from '../onboarding/types';

const DEFAULT_HEALTH_SYNC: HealthSyncSetupState = {
  source: 'health_connect',
  metrics: ['steps', 'active_calories', 'workouts', 'sleep', 'heart_rate'],
  dailyStepsGoal: 8000,
  autoSleepRecoveryAlert: true,
};

test('shiftTimeEarlier shifts HH:MM backward cleanly including across midnight', () => {
  assert.equal(shiftTimeEarlier('22:30', 45), '21:45');
  assert.equal(shiftTimeEarlier('23:00', 45), '22:15');
  assert.equal(shiftTimeEarlier('00:15', 45), '23:30');
  assert.equal(shiftTimeEarlier('00:00', 30), '23:30');
});

test('evaluateWatchCoordination detects watch workout and auto-boosts Fuel targets', () => {
  const snapshot = getWatchScenarioSnapshot('workout');
  const result = evaluateWatchCoordination({
    healthSync: DEFAULT_HEALTH_SYNC,
    snapshot,
    currentNightLockTime: '22:30',
  });

  assert.equal(result.isConnected, true);
  assert.equal(result.stepsGoalMet, true);
  assert.equal(result.stepsPct, 100);
  assert.equal(result.autoWorkoutDetected, true);
  assert.equal(result.fuelBoostActive, true);
  assert.ok(result.fuelBonusKcal >= 250 && result.fuelBonusKcal <= 600);
  assert.equal(result.fuelBonusProteinG, 20);
  assert.equal(result.sleepRecoveryNeeded, false);
});

test('evaluateWatchCoordination triggers sleep recovery when sleep < 6.5h and recommends 45m earlier Night Redline', () => {
  const snapshot = getWatchScenarioSnapshot('low_sleep');
  const result = evaluateWatchCoordination({
    healthSync: DEFAULT_HEALTH_SYNC,
    snapshot,
    currentNightLockTime: '22:30',
  });

  assert.equal(result.isConnected, true);
  assert.equal(result.sleepRecoveryNeeded, true);
  assert.equal(result.recommendedNightLockTime, '21:45');
  assert.equal(result.autoWorkoutDetected, false);
  assert.equal(result.fuelBoostActive, false);
});

test('evaluateWatchCoordination disables watch boosts and alerts when source is none', () => {
  const snapshot = getWatchScenarioSnapshot('low_sleep');
  const result = evaluateWatchCoordination({
    healthSync: {
      ...DEFAULT_HEALTH_SYNC,
      source: 'none',
    },
    snapshot,
    currentNightLockTime: '22:30',
  });

  assert.equal(result.isConnected, false);
  assert.equal(result.stepsPct, 0);
  assert.equal(result.stepsGoalMet, false);
  assert.equal(result.autoWorkoutDetected, false);
  assert.equal(result.fuelBoostActive, false);
  assert.equal(result.fuelBonusKcal, 0);
  assert.equal(result.sleepRecoveryNeeded, false);
});

test('calculateDailyRedlineScore blends watch steps and synced watch workouts into daily score', () => {
  const baseInputs = {
    modules: { focus: true, nutrition: true, wardrobe: true },
    usedScreenMinutes: 60,
    dailyBudgetMinutes: 150,
    consumedCalories: 1900,
    targetCalories: 2200,
    consumedProteinG: 145,
    targetProteinG: 160,
    outfitConfirmed: true,
    tasksTotal: 3,
    tasksCompleted: 2,
    training: {
      pushUpsDone: 20,
      pushUpsGoal: 100,
      exercisesDone: 0,
      exercisesTotal: 4,
      workoutCompleted: false,
    },
  };

  const withoutWatch = calculateDailyRedlineScore(baseInputs);
  const withWatchWorkout = calculateDailyRedlineScore({
    ...baseInputs,
    watch: {
      connected: true,
      steps: 11240,
      stepsGoal: 8000,
      syncedWorkout: true,
    },
  });

  assert.equal(withoutWatch.trainingOnTrack, false);
  assert.equal(withWatchWorkout.trainingOnTrack, true);
  assert.ok(withWatchWorkout.score > withoutWatch.score);
});

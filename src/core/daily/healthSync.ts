import type { HealthSyncSetupState } from '../onboarding/types';

export interface WatchHealthSnapshot {
  steps: number;
  activeBurnedKcal: number;
  sleepHours: number;
  restingHrBpm: number;
  syncedWorkoutTitle: string | null;
  lastSyncedLabel: string;
}

export type WatchPreviewScenarioId = 'balanced' | 'workout' | 'low_sleep';

export interface WatchPreviewScenario {
  id: WatchPreviewScenarioId;
  label: string;
  snapshot: WatchHealthSnapshot;
}

export const WATCH_PREVIEW_SCENARIOS: WatchPreviewScenario[] = [
  {
    id: 'balanced',
    label: 'Balanced',
    snapshot: {
      steps: 8420,
      activeBurnedKcal: 310,
      sleepHours: 7.4,
      restingHrBpm: 59,
      syncedWorkoutTitle: null,
      lastSyncedLabel: 'Just now',
    },
  },
  {
    id: 'workout',
    label: 'Watch Workout',
    snapshot: {
      steps: 11240,
      activeBurnedKcal: 540,
      sleepHours: 7.1,
      restingHrBpm: 57,
      syncedWorkoutTitle: 'Outdoor Run · 32m',
      lastSyncedLabel: 'Just now',
    },
  },
  {
    id: 'low_sleep',
    label: 'Low Sleep (5.4h)',
    snapshot: {
      steps: 5180,
      activeBurnedKcal: 185,
      sleepHours: 5.4,
      restingHrBpm: 67,
      syncedWorkoutTitle: null,
      lastSyncedLabel: 'Just now',
    },
  },
];

export const STEPS_GOAL_PRESETS = [6000, 8000, 10000, 12000] as const;

export function getWatchScenarioSnapshot(id: WatchPreviewScenarioId): WatchHealthSnapshot {
  const found = WATCH_PREVIEW_SCENARIOS.find((s) => s.id === id) ?? WATCH_PREVIEW_SCENARIOS[0];
  return { ...found.snapshot };
}

/**
 * Shifts an HH:MM schedule string earlier by `minutesEarlier` (wraps cleanly across midnight).
 */
export function shiftTimeEarlier(hhmm: string, minutesEarlier: number): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const totalMins = (((h * 60 + m - Math.round(minutesEarlier)) % 1440) + 1440) % 1440;
  const nextH = String(Math.floor(totalMins / 60)).padStart(2, '0');
  const nextM = String(totalMins % 60).padStart(2, '0');
  return `${nextH}:${nextM}`;
}

export interface WatchCoordinationResult {
  isConnected: boolean;
  stepsPct: number;
  stepsGoalMet: boolean;
  autoWorkoutDetected: boolean;
  fuelBoostActive: boolean;
  fuelBonusKcal: number;
  fuelBonusProteinG: number;
  sleepRecoveryNeeded: boolean;
  recommendedNightLockTime: string;
}

/**
 * Pure web mirror of Android's RedlineUnifiedCoordinator:
 * - Watch active burn (>= 300 kcal) or synced workout auto-boosts Fuel targets.
 * - Sleep < 6.5h surfaces a 1-tap Night Redline recovery shift (45 min earlier).
 * - Steps progress feeds directly into Training / Daily Redline Score.
 */
export function evaluateWatchCoordination(params: {
  healthSync: HealthSyncSetupState;
  snapshot: WatchHealthSnapshot;
  currentNightLockTime: string;
}): WatchCoordinationResult {
  const { healthSync, snapshot, currentNightLockTime } = params;
  const isConnected = healthSync.source !== 'none';

  const safeGoal = Math.max(1000, healthSync.dailyStepsGoal || 8000);
  const stepsPct = isConnected
    ? Math.min(100, Math.round((Math.max(0, snapshot.steps) / safeGoal) * 100))
    : 0;
  const stepsGoalMet = isConnected && snapshot.steps >= safeGoal;

  const autoWorkoutDetected =
    isConnected &&
    healthSync.metrics.includes('workouts') &&
    Boolean(snapshot.syncedWorkoutTitle);

  const highActiveBurn =
    isConnected &&
    healthSync.metrics.includes('active_calories') &&
    snapshot.activeBurnedKcal >= 350;

  const fuelBoostActive = autoWorkoutDetected || highActiveBurn;
  const fuelBonusKcal = fuelBoostActive
    ? Math.min(600, Math.max(250, Math.round(snapshot.activeBurnedKcal * 0.6)))
    : 0;
  const fuelBonusProteinG = fuelBoostActive ? 20 : 0;

  const sleepRecoveryNeeded =
    isConnected &&
    healthSync.autoSleepRecoveryAlert &&
    healthSync.metrics.includes('sleep') &&
    snapshot.sleepHours > 0 &&
    snapshot.sleepHours < 6.5;

  const recommendedNightLockTime = shiftTimeEarlier(currentNightLockTime, 45);

  return {
    isConnected,
    stepsPct,
    stepsGoalMet,
    autoWorkoutDetected,
    fuelBoostActive,
    fuelBonusKcal,
    fuelBonusProteinG,
    sleepRecoveryNeeded,
    recommendedNightLockTime,
  };
}

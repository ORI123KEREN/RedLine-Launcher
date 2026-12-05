import type { MaxPushUpsBracket, WorkoutStyleId } from '../onboarding/types';

export interface WorkoutExerciseItem {
  id: string;
  titleEn: string;
  detailEn: string;
  done: boolean;
  isCustom?: boolean;
}

export interface WorkoutStyleMeta {
  id: WorkoutStyleId;
  labelEn: string;
  descEn: string;
}

export const PUSH_UP_GOAL_PRESETS = [20, 50, 100, 150] as const;

export const WORKOUT_STYLES: WorkoutStyleMeta[] = [
  {
    id: 'bodyweight_home',
    labelEn: 'Bodyweight Home',
    descEn: 'Push-ups, pull-ups, squats & plank — zero gear',
  },
  {
    id: 'gym_ppl',
    labelEn: 'Gym Push / Pull / Legs',
    descEn: 'Compound lifts & focused hypertrophy split',
  },
  {
    id: 'upper_lower',
    labelEn: 'Upper / Lower',
    descEn: '4-day strength split alternating upper & lower',
  },
  {
    id: 'full_body',
    labelEn: 'Full Body',
    descEn: 'Balanced push, pull, legs & core in one session',
  },
  {
    id: 'running_hybrid',
    labelEn: 'Running & Hybrid',
    descEn: 'Zone-2 mileage paired with functional strength & core',
  },
];

export function getWorkoutStyleMeta(style: WorkoutStyleId): WorkoutStyleMeta {
  return WORKOUT_STYLES.find((s) => s.id === style) ?? WORKOUT_STYLES[0];
}

export interface PushUpSetPlan {
  sets: number;
  repsPerSet: number;
  remainder: number;
  label: string;
}

/**
 * Splits the user's daily push-up goal into realistic working sets
 * based on their max single-set bracket (~60-70% of max per set so form stays crisp).
 */
export function computePushUpSetPlan(
  dailyGoal: number,
  maxBracket: MaxPushUpsBracket
): PushUpSetPlan {
  const goal = Math.max(5, Math.round(dailyGoal || 50));
  const targetRepCap: Record<MaxPushUpsBracket, number> = {
    under_10: 6,
    '10_20': 12,
    '20_40': 20,
    '40_plus': 30,
  };
  const cap = targetRepCap[maxBracket] ?? 15;
  const sets = Math.max(1, Math.ceil(goal / cap));
  const repsPerSet = Math.floor(goal / sets);
  const remainder = goal - repsPerSet * sets;

  const label =
    remainder === 0
      ? `${sets} × ${repsPerSet} reps`
      : `${sets - 1} × ${repsPerSet} + ${repsPerSet + remainder} reps`;

  return { sets, repsPerSet, remainder, label };
}

export function getDefaultWorkoutChecklist(style: WorkoutStyleId): WorkoutExerciseItem[] {
  switch (style) {
    case 'gym_ppl':
      return [
        {
          id: 'ppl_1',
          titleEn: 'Incline DB / Bench Press',
          detailEn: '4 × 8–10 reps',
          done: false,
        },
        {
          id: 'ppl_2',
          titleEn: 'Weighted Pull-Ups / Lat Pulldown',
          detailEn: '4 × 10 reps',
          done: false,
        },
        {
          id: 'ppl_3',
          titleEn: 'Barbell Squat / Leg Press',
          detailEn: '4 × 8 reps',
          done: false,
        },
        {
          id: 'ppl_4',
          titleEn: 'Seated Cable Row & Lateral Raises',
          detailEn: '3 × 12 reps',
          done: false,
        },
      ];
    case 'upper_lower':
      return [
        {
          id: 'ul_1',
          titleEn: 'Overhead Press or Incline Press',
          detailEn: '4 × 8 reps',
          done: false,
        },
        {
          id: 'ul_2',
          titleEn: 'Chest-Supported Row / Pull-Ups',
          detailEn: '4 × 10 reps',
          done: false,
        },
        {
          id: 'ul_3',
          titleEn: 'Back Squat or Romanian Deadlift',
          detailEn: '4 × 8 reps',
          done: false,
        },
        {
          id: 'ul_4',
          titleEn: 'Hanging Knee Raises / Core Finisher',
          detailEn: '3 × 15 reps',
          done: false,
        },
      ];
    case 'full_body':
      return [
        {
          id: 'fb_1',
          titleEn: 'Push-Ups or Bench Press',
          detailEn: '4 × 12 reps',
          done: false,
        },
        {
          id: 'fb_2',
          titleEn: 'Pull-Ups or Dumbbell Rows',
          detailEn: '4 × 10 reps',
          done: false,
        },
        {
          id: 'fb_3',
          titleEn: 'Goblet Squats / Romanian Deadlift',
          detailEn: '4 × 10 reps',
          done: false,
        },
        {
          id: 'fb_4',
          titleEn: 'Forearm Plank Hold',
          detailEn: '3 × 60s',
          done: false,
        },
      ];
    case 'running_hybrid':
      return [
        {
          id: 'rh_1',
          titleEn: 'Zone-2 Steady Run',
          detailEn: '30 min conversational pace',
          done: false,
        },
        {
          id: 'rh_2',
          titleEn: 'Push-Up Burnout Sets',
          detailEn: '3 × 15 reps',
          done: false,
        },
        {
          id: 'rh_3',
          titleEn: 'Walking Lunges / Split Squats',
          detailEn: '3 × 12 / leg',
          done: false,
        },
        {
          id: 'rh_4',
          titleEn: 'Forearm Plank & Dead Bugs',
          detailEn: '3 × 45s',
          done: false,
        },
      ];
    case 'bodyweight_home':
    default:
      return [
        {
          id: 'bw_1',
          titleEn: 'Push-Ups',
          detailEn: '4 × 15–20 reps',
          done: false,
        },
        {
          id: 'bw_2',
          titleEn: 'Pull-Ups / Inverted Rows',
          detailEn: '4 × 8–12 reps',
          done: false,
        },
        {
          id: 'bw_3',
          titleEn: 'Bodyweight Squats',
          detailEn: '4 × 20 reps',
          done: false,
        },
        {
          id: 'bw_4',
          titleEn: 'Plank Hold',
          detailEn: '3 × 60s',
          done: false,
        },
      ];
  }
}

export interface TrainingProgressSummary {
  pushUpsPct: number;
  pushUpsGoalMet: boolean;
  exercisesDone: number;
  exercisesTotal: number;
  isTrainingAchieved: boolean;
  trainingScore: number; // 0 - 100
}

export function evaluateTrainingProgress(params: {
  pushUpsDone: number;
  pushUpsGoal: number;
  exercisesDone: number;
  exercisesTotal: number;
  workoutCompleted: boolean;
}): TrainingProgressSummary {
  const safeGoal = Math.max(1, params.pushUpsGoal);
  const safePushUps = Math.max(0, params.pushUpsDone);
  const pushUpsRatio = Math.min(1, safePushUps / safeGoal);
  const pushUpsPct = Math.round(pushUpsRatio * 100);
  const pushUpsGoalMet = safePushUps >= safeGoal;

  const exercisesTotal = Math.max(0, params.exercisesTotal);
  const exercisesDone = Math.min(exercisesTotal, Math.max(0, params.exercisesDone));
  const exerciseRatio = exercisesTotal > 0 ? exercisesDone / exercisesTotal : 0;

  const allExercisesDone = exercisesTotal > 0 && exercisesDone >= exercisesTotal;
  const isTrainingAchieved = params.workoutCompleted || pushUpsGoalMet || allExercisesDone;

  let trainingScore = 25;
  if (params.workoutCompleted && pushUpsGoalMet) {
    trainingScore = 100;
  } else if (params.workoutCompleted || allExercisesDone) {
    trainingScore = Math.round(85 + pushUpsRatio * 15);
  } else if (pushUpsGoalMet) {
    trainingScore = Math.round(80 + exerciseRatio * 20);
  } else {
    trainingScore = Math.round(25 + pushUpsRatio * 40 + exerciseRatio * 35);
  }

  return {
    pushUpsPct,
    pushUpsGoalMet,
    exercisesDone,
    exercisesTotal,
    isTrainingAchieved,
    trainingScore: Math.min(100, Math.max(0, trainingScore)),
  };
}

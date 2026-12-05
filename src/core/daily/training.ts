import type { WorkoutStyleId } from '../onboarding/types';

export interface WorkoutExerciseItem {
  id: string;
  titleEn: string;
  titleHe: string;
  detailEn: string;
  detailHe: string;
  done: boolean;
  isCustom?: boolean;
}

export interface WorkoutStyleMeta {
  id: WorkoutStyleId;
  labelEn: string;
  labelHe: string;
  descEn: string;
  descHe: string;
}

export const PUSH_UP_GOAL_PRESETS = [20, 50, 100] as const;

export const WORKOUT_STYLES: WorkoutStyleMeta[] = [
  {
    id: 'bodyweight_home',
    labelEn: 'Bodyweight Home',
    labelHe: 'משקל גוף בבית',
    descEn: 'Push-ups, pull-ups, squats & plank — zero gear',
    descHe: 'שכיבות סמיכה, מתח, סקוואטים ופלאנק — בלי ציוד',
  },
  {
    id: 'gym_ppl',
    labelEn: 'Gym Push / Pull / Legs',
    labelHe: 'חדר כושר PPL',
    descEn: 'Compound lifts & hypertrophy split sets',
    descHe: 'תרגילים מורכבים וחלוקת דחיפה / משיכה / רגליים',
  },
  {
    id: 'full_body',
    labelEn: 'Full Body',
    labelHe: 'גוף מלא (Full Body)',
    descEn: 'Balanced push, pull, legs & core in one session',
    descHe: 'אימון מאוזן לכל הגוף — דחיפה, משיכה, רגליים וליבה',
  },
  {
    id: 'cardio_core',
    labelEn: 'Cardio & Core',
    labelHe: 'אירובי וליבה',
    descEn: 'Zone-2 endurance run/ride + core stability',
    descHe: 'אירובי קצב קבוע + חיזוק ליבה ושריפת קלוריות',
  },
];

export function getWorkoutStyleMeta(style: WorkoutStyleId): WorkoutStyleMeta {
  return WORKOUT_STYLES.find((s) => s.id === style) ?? WORKOUT_STYLES[0];
}

export function getDefaultWorkoutChecklist(style: WorkoutStyleId): WorkoutExerciseItem[] {
  switch (style) {
    case 'gym_ppl':
      return [
        {
          id: 'ppl_1',
          titleEn: 'Incline DB / Bench Press',
          titleHe: 'לחיצת חזה / שיפוע עליון',
          detailEn: '4 × 8–10 reps',
          detailHe: '4 × 8–10 חזרות',
          done: false,
        },
        {
          id: 'ppl_2',
          titleEn: 'Weighted Pull-Ups / Lat Pulldown',
          titleHe: 'מתח / משיכת פולי עליון',
          detailEn: '4 × 10 reps',
          detailHe: '4 × 10 חזרות',
          done: false,
        },
        {
          id: 'ppl_3',
          titleEn: 'Barbell Squat / Leg Press',
          titleHe: 'סקוואט / לחיצת רגליים',
          detailEn: '4 × 8 reps',
          detailHe: '4 × 8 חזרות',
          done: false,
        },
        {
          id: 'ppl_4',
          titleEn: 'Seated Cable Row & Lateral Raises',
          titleHe: 'חתירה בכבל והרחקות כתפיים',
          detailEn: '3 × 12 reps',
          detailHe: '3 × 12 חזרות',
          done: false,
        },
      ];
    case 'full_body':
      return [
        {
          id: 'fb_1',
          titleEn: 'Push-Ups or Bench Press',
          titleHe: 'שכיבות סמיכה או לחיצת חזה',
          detailEn: '4 × 12 reps',
          detailHe: '4 × 12 חזרות',
          done: false,
        },
        {
          id: 'fb_2',
          titleEn: 'Pull-Ups or Dumbbell Rows',
          titleHe: 'מתח או חתירה במשקולות',
          detailEn: '4 × 10 reps',
          detailHe: '4 × 10 חזרות',
          done: false,
        },
        {
          id: 'fb_3',
          titleEn: 'Goblet Squats / Romanian Deadlift',
          titleHe: 'סקוואט / דדליפט רומני',
          detailEn: '4 × 10 reps',
          detailHe: '4 × 10 חזרות',
          done: false,
        },
        {
          id: 'fb_4',
          titleEn: 'Plank or Hanging Knee Raises',
          titleHe: 'פלאנק או הרמות ברכיים בתלייה',
          detailEn: '3 × 45s',
          detailHe: '3 × 45 שנ׳',
          done: false,
        },
      ];
    case 'cardio_core':
      return [
        {
          id: 'cc_1',
          titleEn: 'Zone-2 Run / Cycling',
          titleHe: 'ריצה או אופניים בקצב קבוע',
          detailEn: '25 min steady',
          detailHe: '25 דק׳ רצוף',
          done: false,
        },
        {
          id: 'cc_2',
          titleEn: 'Push-Up Burnout Sets',
          titleHe: 'סטי שכיבות סמיכה',
          detailEn: '3 × 15 reps',
          detailHe: '3 × 15 חזרות',
          done: false,
        },
        {
          id: 'cc_3',
          titleEn: 'Forearm Plank Hold',
          titleHe: 'פלאנק סטטי',
          detailEn: '3 × 60s',
          detailHe: '3 × 60 שנ׳',
          done: false,
        },
        {
          id: 'cc_4',
          titleEn: 'Dead Bugs & Mountain Climbers',
          titleHe: 'דד-באג ומטפסי הרים',
          detailEn: '3 × 20 reps',
          detailHe: '3 × 20 חזרות',
          done: false,
        },
      ];
    case 'bodyweight_home':
    default:
      return [
        {
          id: 'bw_1',
          titleEn: 'Push-Ups',
          titleHe: 'שכיבות סמיכה',
          detailEn: '4 × 15–20 reps',
          detailHe: '4 × 15–20 חזרות',
          done: false,
        },
        {
          id: 'bw_2',
          titleEn: 'Pull-Ups / Inverted Rows',
          titleHe: 'מתח / חתירה אוסטרלית',
          detailEn: '4 × 8–12 reps',
          detailHe: '4 × 8–12 חזרות',
          done: false,
        },
        {
          id: 'bw_3',
          titleEn: 'Bodyweight Squats',
          titleHe: 'סקוואטים משקל גוף',
          detailEn: '4 × 20 reps',
          detailHe: '4 × 20 חזרות',
          done: false,
        },
        {
          id: 'bw_4',
          titleEn: 'Plank Hold',
          titleHe: 'פלאנק ליבה',
          detailEn: '3 × 60s',
          detailHe: '3 × 60 שנ׳',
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

  // Score gives a clean 25 baseline at 0 activity, scales with push-ups & checklist,
  // and hits 100 when workout is completed or both push-up goal & exercises are met.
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

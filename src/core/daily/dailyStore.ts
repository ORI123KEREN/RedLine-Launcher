import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LanguageCode, ShadeTaskItem } from '../model/types';
import type { WorkoutStyleId } from '../onboarding/types';
import {
  DEFAULT_MEAL_PRESETS,
  parseMealInput,
  type MealPresetItem,
} from './mealParser';
import { getDateKey, getPreviousDateKey } from './dailyScore';
import {
  getDefaultWorkoutChecklist,
  type WorkoutExerciseItem,
} from './training';

const DAILY_STORAGE_KEY = 'redline_daily_os_v1';

export interface LoggedMealEntry {
  id: string;
  title: string;
  kcal: number;
  proteinG: number;
  timestampIso: string;
  confidence: 'exact' | 'estimated' | 'fallback' | 'preset';
}

export interface DailyDayRecord {
  dateKey: string;
  trainingDay: boolean;
  outfitShuffleIndex: number;
  confirmedOutfitItemIds: string[] | null;
  confirmedOutfitLabels: string[] | null;
  meals: LoggedMealEntry[];
  tasks: ShadeTaskItem[];
  usedScreenMinutes: number;
  pushUpsDone: number;
  pushUpsHistory: number[];
  workoutStyleKey: WorkoutStyleId;
  workoutExercises: WorkoutExerciseItem[];
  workoutCompleted: boolean;
}

export interface DailyPersistedStore {
  byDate: Record<string, DailyDayRecord>;
  streakHistory: Record<string, { score: number; breach: boolean }>;
  customPresets: MealPresetItem[];
}

export const INITIAL_DAILY_TASKS: ShadeTaskItem[] = [
  {
    id: 'task_1',
    titleHe: 'לסיים 60 דק׳ עבודה עמוקה בלי טלפון',
    titleEn: 'Complete 60m deep-work block phone-free',
    done: false,
  },
  {
    id: 'task_2',
    titleHe: 'אימון כוח + מנת חלבון ושתייה',
    titleEn: 'Strength workout + protein & hydration',
    done: false,
  },
  {
    id: 'task_3',
    titleHe: 'הכנת לבוש ומסך נקי לפני 22:30',
    titleEn: 'Prep tomorrow outfit & Night Redline at 22:30',
    done: false,
  },
];

function createEmptyDay(
  dateKey: string,
  workoutStyle: WorkoutStyleId = 'bodyweight_home'
): DailyDayRecord {
  return {
    dateKey,
    trainingDay: false,
    outfitShuffleIndex: 0,
    confirmedOutfitItemIds: null,
    confirmedOutfitLabels: null,
    meals: [],
    tasks: INITIAL_DAILY_TASKS.map((t) => ({ ...t })),
    usedScreenMinutes: 46,
    pushUpsDone: 0,
    pushUpsHistory: [],
    workoutStyleKey: workoutStyle,
    workoutExercises: getDefaultWorkoutChecklist(workoutStyle),
    workoutCompleted: false,
  };
}

function normalizeDayRecord(
  raw: Partial<DailyDayRecord> | undefined,
  dateKey: string,
  fallbackStyle: WorkoutStyleId
): DailyDayRecord {
  const base = createEmptyDay(dateKey, fallbackStyle);
  if (!raw) return base;
  const resolvedStyle: WorkoutStyleId = raw.workoutStyleKey ?? fallbackStyle;
  return {
    ...base,
    ...raw,
    dateKey,
    meals: Array.isArray(raw.meals) ? raw.meals : base.meals,
    tasks: Array.isArray(raw.tasks) ? raw.tasks : base.tasks,
    pushUpsDone: typeof raw.pushUpsDone === 'number' && raw.pushUpsDone >= 0 ? raw.pushUpsDone : 0,
    pushUpsHistory: Array.isArray(raw.pushUpsHistory) ? raw.pushUpsHistory : [],
    workoutStyleKey: resolvedStyle,
    workoutExercises:
      Array.isArray(raw.workoutExercises) && raw.workoutExercises.length > 0
        ? raw.workoutExercises
        : getDefaultWorkoutChecklist(resolvedStyle),
    workoutCompleted: Boolean(raw.workoutCompleted),
  };
}

function loadDailyStore(defaultWorkoutStyle: WorkoutStyleId): DailyPersistedStore {
  const todayKey = getDateKey();
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DailyPersistedStore>;
      const rawByDate =
        parsed.byDate && typeof parsed.byDate === 'object' ? parsed.byDate : {};
      const byDate: Record<string, DailyDayRecord> = {};
      for (const [k, v] of Object.entries(rawByDate)) {
        byDate[k] = normalizeDayRecord(v, k, defaultWorkoutStyle);
      }
      if (!byDate[todayKey]) {
        byDate[todayKey] = createEmptyDay(todayKey, defaultWorkoutStyle);
      }
      return {
        byDate,
        streakHistory:
          parsed.streakHistory && typeof parsed.streakHistory === 'object'
            ? parsed.streakHistory
            : {},
        customPresets: Array.isArray(parsed.customPresets) ? parsed.customPresets : [],
      };
    }
  } catch {
    // Fallback cleanly if storage is unavailable
  }

  return {
    byDate: {
      [todayKey]: createEmptyDay(todayKey, defaultWorkoutStyle),
    },
    streakHistory: {},
    customPresets: [],
  };
}

export interface DailyStoreTrainingConfig {
  workoutStyle: WorkoutStyleId;
  pushUpsGoal: number;
}

export function useDailyRedlineStore(
  trainingConfig: DailyStoreTrainingConfig = {
    workoutStyle: 'bodyweight_home',
    pushUpsGoal: 50,
  }
) {
  const { workoutStyle, pushUpsGoal } = trainingConfig;
  const [store, setStore] = useState<DailyPersistedStore>(() =>
    loadDailyStore(workoutStyle)
  );
  const todayKey = getDateKey();
  const yesterdayKey = getPreviousDateKey(new Date(), 1);

  useEffect(() => {
    try {
      window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota errors
    }
  }, [store]);

  // If the user switches Workout Style in Setup and hasn't modified today's checklist yet,
  // automatically refresh today's pre-populated checklist to match the newly chosen style.
  useEffect(() => {
    setStore((prev) => {
      const current = prev.byDate[todayKey];
      if (!current) return prev;
      if (current.workoutStyleKey === workoutStyle) return prev;
      const untouched =
        !current.workoutCompleted &&
        current.workoutExercises.every((ex) => !ex.done && !ex.isCustom);
      if (!untouched) return prev;
      return {
        ...prev,
        byDate: {
          ...prev.byDate,
          [todayKey]: {
            ...current,
            workoutStyleKey: workoutStyle,
            workoutExercises: getDefaultWorkoutChecklist(workoutStyle),
          },
        },
      };
    });
  }, [todayKey, workoutStyle]);

  const today = useMemo<DailyDayRecord>(() => {
    return normalizeDayRecord(store.byDate[todayKey], todayKey, workoutStyle);
  }, [store.byDate, todayKey, workoutStyle]);

  const yesterdayOutfitItemIds = useMemo<string[]>(() => {
    return store.byDate[yesterdayKey]?.confirmedOutfitItemIds ?? [];
  }, [store.byDate, yesterdayKey]);

  const allMealPresets = useMemo<MealPresetItem[]>(() => {
    return [...DEFAULT_MEAL_PRESETS, ...store.customPresets];
  }, [store.customPresets]);

  const updateToday = useCallback(
    (updater: (prev: DailyDayRecord) => DailyDayRecord) => {
      const key = getDateKey();
      setStore((prev) => {
        const current = normalizeDayRecord(prev.byDate[key], key, workoutStyle);
        return {
          ...prev,
          byDate: {
            ...prev.byDate,
            [key]: updater(current),
          },
        };
      });
    },
    [workoutStyle]
  );

  const toggleTrainingDay = useCallback(() => {
    updateToday((d) => ({ ...d, trainingDay: !d.trainingDay }));
  }, [updateToday]);

  const addPushUps = useCallback(
    (amount: number) => {
      const cleanAmount = Math.round(amount);
      if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) return;
      updateToday((d) => {
        const nextTotal = d.pushUpsDone + cleanAmount;
        const hitGoal = nextTotal >= Math.max(1, pushUpsGoal);
        return {
          ...d,
          pushUpsDone: nextTotal,
          pushUpsHistory: [...d.pushUpsHistory, cleanAmount].slice(-40),
          trainingDay: hitGoal ? true : d.trainingDay,
        };
      });
    },
    [pushUpsGoal, updateToday]
  );

  const undoPushUps = useCallback(() => {
    updateToday((d) => {
      if (d.pushUpsHistory.length === 0) return d;
      const last = d.pushUpsHistory[d.pushUpsHistory.length - 1];
      return {
        ...d,
        pushUpsDone: Math.max(0, d.pushUpsDone - last),
        pushUpsHistory: d.pushUpsHistory.slice(0, -1),
      };
    });
  }, [updateToday]);

  const toggleWorkoutExercise = useCallback(
    (exerciseId: string) => {
      updateToday((d) => {
        const nextExercises = d.workoutExercises.map((ex) =>
          ex.id === exerciseId ? { ...ex, done: !ex.done } : ex
        );
        const allDone =
          nextExercises.length > 0 && nextExercises.every((ex) => ex.done);
        return {
          ...d,
          workoutExercises: nextExercises,
          workoutCompleted: allDone ? true : d.workoutCompleted && allDone,
          trainingDay: allDone ? true : d.trainingDay,
        };
      });
    },
    [updateToday]
  );

  const addCustomExercise = useCallback(
    (title: string) => {
      const cleaned = title.trim();
      if (!cleaned) return;
      const nextItem: WorkoutExerciseItem = {
        id: `ex_custom_${Date.now()}`,
        titleEn: cleaned,
        titleHe: cleaned,
        detailEn: 'Custom exercise',
        detailHe: 'תרגיל מותאם',
        done: false,
        isCustom: true,
      };
      updateToday((d) => ({
        ...d,
        workoutExercises: [...d.workoutExercises, nextItem],
      }));
    },
    [updateToday]
  );

  const deleteWorkoutExercise = useCallback(
    (exerciseId: string) => {
      updateToday((d) => ({
        ...d,
        workoutExercises: d.workoutExercises.filter((ex) => ex.id !== exerciseId),
      }));
    },
    [updateToday]
  );

  const toggleCompleteWorkout = useCallback(() => {
    updateToday((d) => {
      const nextCompleted = !d.workoutCompleted;
      return {
        ...d,
        workoutCompleted: nextCompleted,
        workoutExercises: nextCompleted
          ? d.workoutExercises.map((ex) => ({ ...ex, done: true }))
          : d.workoutExercises,
        trainingDay: nextCompleted ? true : d.trainingDay,
      };
    });
  }, [updateToday]);

  const shuffleOutfit = useCallback(() => {
    updateToday((d) => ({
      ...d,
      outfitShuffleIndex: d.outfitShuffleIndex + 1,
      confirmedOutfitItemIds: null,
      confirmedOutfitLabels: null,
    }));
  }, [updateToday]);

  const confirmOutfit = useCallback(
    (itemIds: string[], labels: string[]) => {
      updateToday((d) => ({
        ...d,
        confirmedOutfitItemIds: itemIds,
        confirmedOutfitLabels: labels,
      }));
    },
    [updateToday]
  );

  const logMealFromText = useCallback(
    (rawText: string, language: LanguageCode): LoggedMealEntry | null => {
      const parsed = parseMealInput(rawText, language);
      if (!parsed.title) return null;
      const entry: LoggedMealEntry = {
        id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: parsed.title,
        kcal: parsed.kcal,
        proteinG: parsed.proteinG,
        timestampIso: new Date().toISOString(),
        confidence: parsed.confidence,
      };
      updateToday((d) => ({ ...d, meals: [entry, ...d.meals] }));
      return entry;
    },
    [updateToday]
  );

  const logMealPreset = useCallback(
    (preset: MealPresetItem, language: LanguageCode): LoggedMealEntry => {
      const entry: LoggedMealEntry = {
        id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: language === 'he' ? preset.labelHe : preset.labelEn,
        kcal: preset.kcal,
        proteinG: preset.proteinG,
        timestampIso: new Date().toISOString(),
        confidence: 'preset',
      };
      updateToday((d) => ({ ...d, meals: [entry, ...d.meals] }));
      return entry;
    },
    [updateToday]
  );

  const deleteMeal = useCallback(
    (mealId: string) => {
      updateToday((d) => ({
        ...d,
        meals: d.meals.filter((m) => m.id !== mealId),
      }));
    },
    [updateToday]
  );

  const saveMealAsPreset = useCallback((meal: LoggedMealEntry) => {
    setStore((prev) => {
      const exists = prev.customPresets.some(
        (p) => p.labelHe.toLowerCase() === meal.title.toLowerCase()
      );
      if (exists) return prev;
      const nextPreset: MealPresetItem = {
        id: `custom_${Date.now()}`,
        labelHe: meal.title,
        labelEn: meal.title,
        kcal: meal.kcal,
        proteinG: meal.proteinG,
        isCustom: true,
      };
      return {
        ...prev,
        customPresets: [nextPreset, ...prev.customPresets].slice(0, 6),
      };
    });
  }, []);

  const addTask = useCallback(
    (title: string) => {
      const cleaned = title.trim();
      if (!cleaned) return;
      const nextTask: ShadeTaskItem = {
        id: `task_${Date.now()}`,
        titleHe: cleaned,
        titleEn: cleaned,
        done: false,
      };
      updateToday((d) => ({ ...d, tasks: [nextTask, ...d.tasks] }));
    },
    [updateToday]
  );

  const toggleTaskDone = useCallback(
    (taskId: string) => {
      updateToday((d) => ({
        ...d,
        tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
      }));
    },
    [updateToday]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      updateToday((d) => ({
        ...d,
        tasks: d.tasks.filter((t) => t.id !== taskId),
      }));
    },
    [updateToday]
  );

  const resetToday = useCallback(() => {
    const key = getDateKey();
    setStore((prev) => ({
      ...prev,
      byDate: {
        ...prev.byDate,
        [key]: createEmptyDay(key, workoutStyle),
      },
    }));
  }, [workoutStyle]);

  return {
    todayKey,
    today,
    yesterdayOutfitItemIds,
    streakHistory: store.streakHistory,
    allMealPresets,
    toggleTrainingDay,
    addPushUps,
    undoPushUps,
    toggleWorkoutExercise,
    addCustomExercise,
    deleteWorkoutExercise,
    toggleCompleteWorkout,
    shuffleOutfit,
    confirmOutfit,
    logMealFromText,
    logMealPreset,
    deleteMeal,
    saveMealAsPreset,
    addTask,
    toggleTaskDone,
    deleteTask,
    resetToday,
  };
}

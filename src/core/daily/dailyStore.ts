import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LanguageCode, ShadeTaskItem } from '../model/types';
import {
  DEFAULT_MEAL_PRESETS,
  parseMealInput,
  type MealPresetItem,
} from './mealParser';
import { getDateKey, getPreviousDateKey } from './dailyScore';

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
  morningBriefingDismissed: boolean;
  trainingDay: boolean;
  outfitShuffleIndex: number;
  confirmedOutfitItemIds: string[] | null;
  confirmedOutfitLabels: string[] | null;
  meals: LoggedMealEntry[];
  tasks: ShadeTaskItem[];
  usedScreenMinutes: number;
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

function createEmptyDay(dateKey: string): DailyDayRecord {
  return {
    dateKey,
    morningBriefingDismissed: false,
    trainingDay: false,
    outfitShuffleIndex: 0,
    confirmedOutfitItemIds: null,
    confirmedOutfitLabels: null,
    meals: [],
    tasks: INITIAL_DAILY_TASKS.map((t) => ({ ...t })),
    usedScreenMinutes: 46,
  };
}

function loadDailyStore(): DailyPersistedStore {
  const todayKey = getDateKey();
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DailyPersistedStore>;
      const byDate =
        parsed.byDate && typeof parsed.byDate === 'object' ? { ...parsed.byDate } : {};
      if (!byDate[todayKey]) {
        byDate[todayKey] = createEmptyDay(todayKey);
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
      [todayKey]: createEmptyDay(todayKey),
    },
    streakHistory: {},
    customPresets: [],
  };
}

export function useDailyRedlineStore() {
  const [store, setStore] = useState<DailyPersistedStore>(loadDailyStore);
  const todayKey = getDateKey();
  const yesterdayKey = getPreviousDateKey(new Date(), 1);

  useEffect(() => {
    try {
      window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota errors
    }
  }, [store]);

  const today = useMemo<DailyDayRecord>(() => {
    return store.byDate[todayKey] ?? createEmptyDay(todayKey);
  }, [store.byDate, todayKey]);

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
        const current = prev.byDate[key] ?? createEmptyDay(key);
        return {
          ...prev,
          byDate: {
            ...prev.byDate,
            [key]: updater(current),
          },
        };
      });
    },
    []
  );

  const dismissMorningBriefing = useCallback(() => {
    updateToday((d) => ({ ...d, morningBriefingDismissed: true }));
  }, [updateToday]);

  const reopenMorningBriefing = useCallback(() => {
    updateToday((d) => ({ ...d, morningBriefingDismissed: false }));
  }, [updateToday]);

  const toggleTrainingDay = useCallback(() => {
    updateToday((d) => ({ ...d, trainingDay: !d.trainingDay }));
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
        [key]: createEmptyDay(key),
      },
    }));
  }, []);

  return {
    todayKey,
    today,
    yesterdayOutfitItemIds,
    streakHistory: store.streakHistory,
    allMealPresets,
    dismissMorningBriefing,
    reopenMorningBriefing,
    toggleTrainingDay,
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

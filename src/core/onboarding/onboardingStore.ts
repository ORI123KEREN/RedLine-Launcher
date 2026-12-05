import { useCallback, useEffect, useState } from 'react';
import type {
  AiConfigState,
  DistractingAppId,
  FocusSetupState,
  HealthSyncSetupState,
  IdentitySetupState,
  NutritionSetupState,
  OnboardingState,
  OnboardingStepId,
  TrainingSetupState,
  UploadedWardrobePhoto,
  WardrobeSetupState,
} from './types';

const ONBOARDING_STORAGE_KEY = 'redline_os_onboarding_state_v4';

export const SIX_STEP_ORDER: Exclude<OnboardingStepId, 'landing'>[] = [
  'identity',
  'focus',
  'fuel',
  'training',
  'wardrobe',
  'blueprint',
];

function addHoursToTime(hhmm: string, hoursToAdd: number): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const totalMins = (((h * 60 + m + Math.round(hoursToAdd * 60)) % 1440) + 1440) % 1440;
  const nextH = String(Math.floor(totalMins / 60)).padStart(2, '0');
  const nextM = String(totalMins % 60).padStart(2, '0');
  return `${nextH}:${nextM}`;
}

export const INITIAL_ONBOARDING_STATE: OnboardingState = {
  step: 'landing',
  identity: {
    preferredAppLanguage: 'en',
    unitSystem: 'metric',
    clockFormat: '24h',
    wakeTime: '07:00',
    bedTime: '22:30',
    lifestyleRole: 'tech_office',
    visualTheme: 'dark_charcoal',
  },
  modules: {
    focus: true,
    nutrition: true,
    wardrobe: true,
  },
  focus: {
    currentScreenTimeAvg: '4_5h',
    dailyBudgetMinutes: 150,
    distractionTriggers: ['short_form_video', 'late_doomscroll'],
    blockedApps: ['instagram', 'tiktok', 'youtube'],
    perAppLimitsMinutes: {
      instagram: 25,
      tiktok: 20,
      youtube: 40,
    },
    customBlockedApps: [],
    strictness: 'balanced',
    blockShortsAndReels: true,
    blockDistractingWebsites: true,
    autoZenDuringFocus: true,
    syncWithDnd: true,
    schedules: [
      { id: 'morning', enabled: true, start: '07:00', end: '09:30' },
      { id: 'work', enabled: true, start: '10:00', end: '17:00' },
      { id: 'night', enabled: true, start: '22:30', end: '07:00' },
    ],
    quietInboxKeywords: ['OTP', 'Urgent', 'Delivery', 'Mom'],
    awarenessQuestion: 'Does this move me forward right now?',
  },
  nutrition: {
    mode: 'exact',
    simpleFocus: 'protein_focus',
    manualCaloriesKcal: 2100,
    goal: 'cut',
    gender: 'male',
    age: 26,
    heightCm: 178,
    weightKg: 78,
    weeklyTrainingDays: 4,
    dietaryPreferences: ['high_protein'],
    mealsPerDay: 3,
    cookingRatioPct: 70,
    biggestStruggle: 'late_snacking',
  },
  training: {
    fitnessLevel: 'intermediate',
    dailyPushUpsGoal: 100,
    maxPushUpsInOneSet: '20_40',
    workoutStyle: 'bodyweight_home',
    weeklyTrainingDays: 4,
    preferredTime: 'evening',
    equipment: ['pullup_bar', 'dumbbells'],
  },
  healthSync: {
    source: 'health_connect',
    metrics: ['steps', 'active_calories', 'workouts', 'sleep', 'heart_rate'],
    dailyStepsGoal: 8000,
    autoSleepRecoveryAlert: true,
  },
  wardrobe: {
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
  },
  aiConfig: {
    tone: 'tactical_direct',
    trainingFuelStyleSync: true,
    nightRedlineNutritionSync: true,
  },
};

const VALID_STEPS: OnboardingStepId[] = ['landing', ...SIX_STEP_ORDER];

function loadOnboardingState(): OnboardingState {
  try {
    const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) return INITIAL_ONBOARDING_STATE;
    const parsed = JSON.parse(raw) as Partial<OnboardingState>;
    const validStep =
      typeof parsed.step === 'string' && VALID_STEPS.includes(parsed.step as OnboardingStepId)
        ? (parsed.step as OnboardingStepId)
        : 'landing';

    return {
      step: validStep,
      identity: { ...INITIAL_ONBOARDING_STATE.identity, ...(parsed.identity ?? {}) },
      modules: {
        focus: true,
        nutrition: parsed.modules?.nutrition ?? true,
        wardrobe: parsed.modules?.wardrobe ?? true,
      },
      focus: {
        ...INITIAL_ONBOARDING_STATE.focus,
        ...(parsed.focus ?? {}),
        customBlockedApps: Array.isArray(parsed.focus?.customBlockedApps)
          ? parsed.focus.customBlockedApps
          : [],
        quietInboxKeywords: Array.isArray(parsed.focus?.quietInboxKeywords)
          ? parsed.focus.quietInboxKeywords
          : INITIAL_ONBOARDING_STATE.focus.quietInboxKeywords,
      },
      nutrition: { ...INITIAL_ONBOARDING_STATE.nutrition, ...(parsed.nutrition ?? {}) },
      training: {
        ...INITIAL_ONBOARDING_STATE.training,
        ...(parsed.training ?? {}),
        equipment: Array.isArray(parsed.training?.equipment)
          ? parsed.training.equipment
          : INITIAL_ONBOARDING_STATE.training.equipment,
      },
      healthSync: {
        ...INITIAL_ONBOARDING_STATE.healthSync,
        ...(parsed.healthSync ?? {}),
        metrics: Array.isArray(parsed.healthSync?.metrics)
          ? parsed.healthSync.metrics
          : INITIAL_ONBOARDING_STATE.healthSync.metrics,
      },
      wardrobe: {
        ...INITIAL_ONBOARDING_STATE.wardrobe,
        ...(parsed.wardrobe ?? {}),
        uploadedPhotos: Array.isArray(parsed.wardrobe?.uploadedPhotos)
          ? parsed.wardrobe.uploadedPhotos
          : [],
      },
      aiConfig: { ...INITIAL_ONBOARDING_STATE.aiConfig, ...(parsed.aiConfig ?? {}) },
    };
  } catch {
    return INITIAL_ONBOARDING_STATE;
  }
}

export function useOnboardingStore() {
  const [state, setState] = useState<OnboardingState>(loadOnboardingState);

  useEffect(() => {
    try {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setStep = useCallback((step: OnboardingStepId) => {
    setState((prev) => ({ ...prev, step }));
  }, []);

  const toggleModule = useCallback((moduleKey: 'nutrition' | 'wardrobe') => {
    setState((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        focus: true,
        [moduleKey]: !prev.modules[moduleKey],
      },
    }));
  }, []);

  const updateIdentity = useCallback((patch: Partial<IdentitySetupState>) => {
    setState((prev) => {
      const nextIdentity = { ...prev.identity, ...patch };
      let nextSchedules = prev.focus.schedules;

      // Auto-suggest Morning & Night Redline schedules when wake-up or bedtime changes
      if (patch.wakeTime !== undefined || patch.bedTime !== undefined) {
        const wake = nextIdentity.wakeTime;
        const bed = nextIdentity.bedTime;
        const morningEnd = addHoursToTime(wake, 2.5);
        nextSchedules = prev.focus.schedules.map((win) => {
          if (win.id === 'morning') {
            return { ...win, start: wake, end: morningEnd };
          }
          if (win.id === 'night') {
            return { ...win, start: bed, end: wake };
          }
          return win;
        });
      }

      return {
        ...prev,
        identity: nextIdentity,
        focus: {
          ...prev.focus,
          schedules: nextSchedules,
        },
      };
    });
  }, []);

  const updateFocus = useCallback((patch: Partial<FocusSetupState>) => {
    setState((prev) => ({ ...prev, focus: { ...prev.focus, ...patch } }));
  }, []);

  const toggleBlockedApp = useCallback((id: DistractingAppId, defaultLimit: number) => {
    setState((prev) => {
      const exists = prev.focus.blockedApps.includes(id);
      const nextBlocked = exists
        ? prev.focus.blockedApps.filter((x) => x !== id)
        : [...prev.focus.blockedApps, id];
      const nextLimits = { ...prev.focus.perAppLimitsMinutes };
      if (!exists && nextLimits[id] === undefined) {
        nextLimits[id] = defaultLimit;
      }
      return {
        ...prev,
        focus: {
          ...prev.focus,
          blockedApps: nextBlocked,
          perAppLimitsMinutes: nextLimits,
        },
      };
    });
  }, []);

  const updateNutrition = useCallback((patch: Partial<NutritionSetupState>) => {
    setState((prev) => ({
      ...prev,
      nutrition: { ...prev.nutrition, ...patch },
      training:
        patch.weeklyTrainingDays !== undefined
          ? { ...prev.training, weeklyTrainingDays: patch.weeklyTrainingDays }
          : prev.training,
    }));
  }, []);

  const updateTraining = useCallback((patch: Partial<TrainingSetupState>) => {
    setState((prev) => ({
      ...prev,
      training: { ...prev.training, ...patch },
      nutrition:
        patch.weeklyTrainingDays !== undefined
          ? { ...prev.nutrition, weeklyTrainingDays: patch.weeklyTrainingDays }
          : prev.nutrition,
    }));
  }, []);

  const updateHealthSync = useCallback((patch: Partial<HealthSyncSetupState>) => {
    setState((prev) => ({
      ...prev,
      healthSync: { ...prev.healthSync, ...patch },
    }));
  }, []);

  const updateWardrobe = useCallback((patch: Partial<WardrobeSetupState>) => {
    setState((prev) => ({ ...prev, wardrobe: { ...prev.wardrobe, ...patch } }));
  }, []);

  const addUploadedPhoto = useCallback((photo: UploadedWardrobePhoto) => {
    setState((prev) => ({
      ...prev,
      wardrobe: {
        ...prev.wardrobe,
        uploadedPhotos: [...prev.wardrobe.uploadedPhotos.slice(-5), photo],
      },
    }));
  }, []);

  const removeUploadedPhoto = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      wardrobe: {
        ...prev.wardrobe,
        uploadedPhotos: prev.wardrobe.uploadedPhotos.filter((p) => p.id !== id),
      },
    }));
  }, []);

  const updateAiConfig = useCallback((patch: Partial<AiConfigState>) => {
    setState((prev) => ({ ...prev, aiConfig: { ...prev.aiConfig, ...patch } }));
  }, []);

  const resetOnboarding = useCallback(() => {
    setState(INITIAL_ONBOARDING_STATE);
  }, []);

  return {
    state,
    setStep,
    toggleModule,
    updateIdentity,
    updateFocus,
    toggleBlockedApp,
    updateNutrition,
    updateTraining,
    updateHealthSync,
    updateWardrobe,
    addUploadedPhoto,
    removeUploadedPhoto,
    updateAiConfig,
    resetOnboarding,
  };
}

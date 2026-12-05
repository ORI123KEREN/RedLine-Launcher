import { useCallback, useEffect, useState } from 'react';
import type {
  AiConfigState,
  DistractingAppId,
  EnabledModulesState,
  FocusSetupState,
  NutritionSetupState,
  OnboardingState,
  OnboardingStepId,
  UploadedWardrobePhoto,
  WardrobeSetupState,
} from './types';

const ONBOARDING_STORAGE_KEY = 'redline_os_onboarding_state_v3';

export function getActiveOnboardingSteps(modules: EnabledModulesState): OnboardingStepId[] {
  const steps: OnboardingStepId[] = ['modules', 'focus'];
  if (modules.nutrition) steps.push('fuel');
  if (modules.wardrobe) steps.push('wardrobe');
  steps.push('ai', 'blueprint');
  return steps;
}

export const INITIAL_ONBOARDING_STATE: OnboardingState = {
  step: 'landing',
  modules: {
    focus: true,
    nutrition: true,
    wardrobe: true,
  },
  focus: {
    dailyBudgetMinutes: 150,
    blockedApps: ['instagram', 'tiktok', 'youtube'],
    perAppLimitsMinutes: {
      instagram: 25,
      tiktok: 20,
      youtube: 40,
    },
    blockShortsAndReels: true,
    blockDistractingWebsites: true,
    syncWithDnd: true,
    schedules: [
      { id: 'morning', enabled: true, start: '07:00', end: '09:30' },
      { id: 'work', enabled: true, start: '10:00', end: '17:00' },
      { id: 'night', enabled: true, start: '22:30', end: '07:00' },
    ],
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
    dailyPushUpsGoal: 50,
    workoutStyle: 'bodyweight_home',
    dietaryPreferences: ['high_protein'],
    mealsPerDay: 3,
  },
  wardrobe: {
    audienceFilter: 'unisex',
    styleDirection: 'minimal_dark',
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

const VALID_STEPS: OnboardingStepId[] = [
  'landing',
  'modules',
  'focus',
  'fuel',
  'wardrobe',
  'ai',
  'blueprint',
];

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
      modules: {
        focus: true,
        nutrition: parsed.modules?.nutrition ?? INITIAL_ONBOARDING_STATE.modules.nutrition,
        wardrobe: parsed.modules?.wardrobe ?? INITIAL_ONBOARDING_STATE.modules.wardrobe,
      },
      focus: { ...INITIAL_ONBOARDING_STATE.focus, ...(parsed.focus ?? {}) },
      nutrition: { ...INITIAL_ONBOARDING_STATE.nutrition, ...(parsed.nutrition ?? {}) },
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
      // Avoid storing very large base64 images beyond quota by keeping uploadedPhotos light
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
    setState((prev) => ({ ...prev, nutrition: { ...prev.nutrition, ...patch } }));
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
    updateFocus,
    toggleBlockedApp,
    updateNutrition,
    updateWardrobe,
    addUploadedPhoto,
    removeUploadedPhoto,
    updateAiConfig,
    resetOnboarding,
  };
}

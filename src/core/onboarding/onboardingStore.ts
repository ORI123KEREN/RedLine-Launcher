import { useCallback, useEffect, useState } from 'react';
import type {
  AiConfigState,
  DistractingAppId,
  FocusSetupState,
  NutritionSetupState,
  OnboardingState,
  OnboardingStep,
  WardrobeSetupState,
} from './types';

const ONBOARDING_STORAGE_KEY = 'redline_os_onboarding_state_v1';

export const INITIAL_ONBOARDING_STATE: OnboardingState = {
  step: 0,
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
    awarenessQuestion: 'האם זה באמת מקדם אותי עכשיו?',
  },
  nutrition: {
    goal: 'cut',
    gender: 'male',
    age: 26,
    heightCm: 178,
    weightKg: 78,
    weeklyTrainingDays: 4,
    dietaryPreferences: ['high_protein'],
    mealsPerDay: 3,
  },
  wardrobe: {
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
    city: 'תל אביב',
    weatherAwareEnabled: true,
  },
  aiConfig: {
    tone: 'tactical_direct',
    morningSync: true,
    trainingFuelStyleSync: true,
    nightRedlineNutritionSync: true,
  },
};

function loadOnboardingState(): OnboardingState {
  try {
    const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) return INITIAL_ONBOARDING_STATE;
    const parsed = JSON.parse(raw) as Partial<OnboardingState>;
    return {
      step:
        typeof parsed.step === 'number' && parsed.step >= 0 && parsed.step <= 5
          ? (parsed.step as OnboardingStep)
          : 0,
      focus: { ...INITIAL_ONBOARDING_STATE.focus, ...(parsed.focus ?? {}) },
      nutrition: { ...INITIAL_ONBOARDING_STATE.nutrition, ...(parsed.nutrition ?? {}) },
      wardrobe: { ...INITIAL_ONBOARDING_STATE.wardrobe, ...(parsed.wardrobe ?? {}) },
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
      // Ignore storage errors
    }
  }, [state]);

  const setStep = useCallback((step: OnboardingStep) => {
    setState((prev) => ({ ...prev, step }));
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

  const updateAiConfig = useCallback((patch: Partial<AiConfigState>) => {
    setState((prev) => ({ ...prev, aiConfig: { ...prev.aiConfig, ...patch } }));
  }, []);

  const resetOnboarding = useCallback(() => {
    setState(INITIAL_ONBOARDING_STATE);
  }, []);

  return {
    state,
    setStep,
    updateFocus,
    toggleBlockedApp,
    updateNutrition,
    updateWardrobe,
    updateAiConfig,
    resetOnboarding,
  };
}

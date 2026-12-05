import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Download,
  Flame,
  Maximize2,
  Minimize2,
  Music,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import { useRedlineStore } from './core/data/store';
import {
  getWallpaperBackground,
  resolveThemeTokens,
} from './core/designsystem/theme';
import { STRINGS } from './core/i18n/strings';
import {
  makeAppKey,
  type ContactItem,
  type LauncherScreen,
  type MediaTrackPreview,
  type QuietInboxItem,
  type ResolvedApp,
  type SettingsSection,
} from './core/model/types';
import { useOnboardingStore } from './core/onboarding/onboardingStore';
import { calculateNutritionTargets } from './core/onboarding/nutritionCalc';
import { buildRedlineExportProfile } from './core/onboarding/profileExport';
import {
  APK_DOWNLOAD_FILENAME,
  APK_DOWNLOAD_URL,
  APP_VERSION_LABEL,
} from './core/onboarding/types';
import {
  TRAINING_DAY_CALORIE_BOOST,
  TRAINING_DAY_PROTEIN_BOOST,
  buildSevenDayStreak,
  calculateDailyRedlineScore,
  pickDailyOutfit,
} from './core/daily/dailyScore';
import { useDailyRedlineStore } from './core/daily/dailyStore';
import { computePushUpSetPlan } from './core/daily/training';
import {
  evaluateWatchCoordination,
  getWatchScenarioSnapshot,
  type WatchHealthSnapshot,
  type WatchPreviewScenarioId,
} from './core/daily/healthSync';
import { LauncherPhoneFrame } from './feature/launcher/LauncherPhoneFrame';
import { OnboardingExperience } from './feature/onboarding/OnboardingExperience';
import { RedlineDailyHub } from './feature/hub/RedlineDailyHub';
import { WorkbenchPanel } from './components/WorkbenchPanel';

type AppViewMode = 'onboarding' | 'launcher';

const DEMO_TRACKS: MediaTrackPreview[] = [
  { title: 'Deep Focus Session', artist: 'Redline Ambient · Spotify' },
  { title: 'Night Drive (Minimal)', artist: 'Monochrome FM · Spotify' },
  { title: 'Clean Tempo 118', artist: 'Instrumental Lab · Spotify' },
];

const INITIAL_QUIET_INBOX: QuietInboxItem[] = [
  {
    id: 'q_1',
    appName: 'Instagram',
    previewHe: '3 התראות חדשות הושתקו אוטומטית',
    previewEn: '3 new notifications silenced automatically',
    timeAgo: '4m',
  },
  {
    id: 'q_2',
    appName: 'TikTok',
    previewHe: 'עדכון יוצר הועבר לתיבה השקטה',
    previewEn: 'Creator update routed to Quiet Inbox',
    timeAgo: '18m',
  },
  {
    id: 'q_3',
    appName: 'News',
    previewHe: '2 מבזקים מאוחדים',
    previewEn: '2 grouped news alerts',
    timeAgo: '32m',
  },
];

export default function App() {
  const {
    state,
    resolvedApps,
    appsByKey,
    favorites,
    recentApps,
    contacts,
    updateSettings,
    applyOnboardingProfile,
    recordAppLaunch,
    toggleFavorite,
    reorderFavorite,
    renameApp,
    setDailyLimit,
    assignAppToFolder,
    uninstallApp,
    createFolder,
    deleteFolder,
    resetAllData,
  } = useRedlineStore();

  const onboarding = useOnboardingStore();
  const daily = useDailyRedlineStore({
    workoutStyle: onboarding.state.training.workoutStyle,
    pushUpsGoal: onboarding.state.training.dailyPushUpsGoal,
  });

  const { settings, folders } = state;
  const strings = STRINGS.en;

  // Hide Dev Workbench completely for public visitors unless ?dev=1 is explicitly set
  const isDevMode = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('dev') === '1';
  }, []);

  const [viewMode, setViewMode] = useState<AppViewMode>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'launcher') return 'launcher';
    }
    return 'onboarding';
  });

  const [now, setNow] = useState<Date>(() => new Date());
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );
  const [screen, setScreen] = useState<LauncherScreen>('home');
  const [settingsReturnScreen, setSettingsReturnScreen] = useState<'home' | 'drawer'>('home');
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [longPressOpen, setLongPressOpen] = useState(false);
  const [shadeOpen, setShadeOpen] = useState(false);
  const [actionAppKey, setActionAppKey] = useState<string | null>(null);
  const [activeAppLaunch, setActiveAppLaunch] = useState<{
    appKey: string;
    initialContact?: ContactItem;
    initialSearchQuery?: string;
  } | null>(null);
  const [readNotificationKeys, setReadNotificationKeys] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [focusPhoneOnly, setFocusPhoneOnly] = useState(false);

  // Stage 3 Preview State (Auto Media Player, Quiet Inbox & Watch Health Connect Preview)
  const [mediaVisible, setMediaVisible] = useState(true);
  const [mediaPlaying, setMediaPlaying] = useState(true);
  const [trackIndex, setTrackIndex] = useState(0);
  const [quietInbox, setQuietInbox] = useState<QuietInboxItem[]>(INITIAL_QUIET_INBOX);
  const [watchScenario, setWatchScenario] = useState<WatchPreviewScenarioId>('balanced');
  const [watchSnapshot, setWatchSnapshot] = useState<WatchHealthSnapshot>(() =>
    getWatchScenarioSnapshot('balanced')
  );
  const [nightScheduleTightened, setNightScheduleTightened] = useState(false);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  // Live 1-second clock ticker (pauses when tab is hidden)
  useEffect(() => {
    let intervalId: number | null = null;
    const startTicker = () => {
      setNow(new Date());
      intervalId = window.setInterval(() => setNow(new Date()), 1000);
    };
    const stopTicker = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') startTicker();
      else stopTicker();
    };

    startTicker();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      stopTicker();
      document.removeEventListener('visibilitychange', handleVisibility);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const tokens = useMemo(
    () =>
      resolveThemeTokens(
        settings.themeMode,
        systemPrefersDark,
        settings.batterySaverEnabled,
        settings.accentColor
      ),
    [
      settings.themeMode,
      systemPrefersDark,
      settings.batterySaverEnabled,
      settings.accentColor,
    ]
  );

  // Lock web UI to English LTR and sync dark class
  useEffect(() => {
    const html = document.documentElement;
    html.lang = 'en';
    html.dir = 'ltr';
    if (viewMode !== 'launcher' || tokens.isDark) html.classList.add('dark');
    else html.classList.remove('dark');
  }, [tokens.isDark, viewMode]);

  const handleGoHome = useCallback(() => {
    setActiveAppLaunch(null);
    setShadeOpen(false);
    setLongPressOpen(false);
    setActionAppKey(null);
    setSearchQuery('');
    setScreen('home');
  }, []);

  const handleSystemBack = useCallback(() => {
    if (actionAppKey) {
      setActionAppKey(null);
      return;
    }
    if (shadeOpen) {
      setShadeOpen(false);
      return;
    }
    if (longPressOpen) {
      setLongPressOpen(false);
      return;
    }
    if (activeAppLaunch) {
      setActiveAppLaunch(null);
      return;
    }
    if (screen === 'settings') {
      if (settingsSection !== 'overview') {
        setSettingsSection('overview');
      } else {
        setScreen(settingsReturnScreen);
      }
      return;
    }
    if (screen === 'drawer') {
      if (searchQuery.trim().length > 0) {
        setSearchQuery('');
      } else {
        setScreen('home');
      }
      return;
    }
    showToast(strings.backOnHomeFeedback);
  }, [
    actionAppKey,
    shadeOpen,
    longPressOpen,
    activeAppLaunch,
    screen,
    settingsSection,
    settingsReturnScreen,
    searchQuery,
    showToast,
    strings.backOnHomeFeedback,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        viewMode === 'launcher' &&
        e.key === 'Escape' &&
        document.activeElement?.tagName !== 'INPUT'
      ) {
        e.preventDefault();
        handleSystemBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSystemBack, viewMode]);

  const handleLaunchApp = useCallback(
    (app: ResolvedApp) => {
      recordAppLaunch(app.appKey);
      setReadNotificationKeys((prev) => ({ ...prev, [app.appKey]: true }));
      setLongPressOpen(false);
      setActionAppKey(null);
      setActiveAppLaunch({ appKey: app.appKey });
    },
    [recordAppLaunch]
  );

  const handleCallContact = useCallback(
    (contact: ContactItem) => {
      const dialerKey = makeAppKey('com.google.android.dialer', 0);
      recordAppLaunch(dialerKey);
      setActiveAppLaunch({ appKey: dialerKey, initialContact: contact });
    },
    [recordAppLaunch]
  );

  const handleWebSearch = useCallback(
    (q: string) => {
      const chromeKey = makeAppKey('com.android.chrome', 0);
      recordAppLaunch(chromeKey);
      setActiveAppLaunch({ appKey: chromeKey, initialSearchQuery: q });
    },
    [recordAppLaunch]
  );

  const handleClockTap = useCallback(() => {
    const clockKey = makeAppKey('com.google.android.deskclock', 0);
    recordAppLaunch(clockKey);
    setActiveAppLaunch({ appKey: clockKey });
  }, [recordAppLaunch]);

  const handleDateTap = useCallback(() => {
    const calendarKey = makeAppKey('com.google.android.calendar', 0);
    recordAppLaunch(calendarKey);
    setActiveAppLaunch({ appKey: calendarKey });
  }, [recordAppLaunch]);

  const openSettings = useCallback(
    (targetSection: SettingsSection = 'overview', from: 'home' | 'drawer' = 'home') => {
      setActiveAppLaunch(null);
      setSettingsReturnScreen(from);
      setSettingsSection(targetSection);
      setScreen('settings');
    },
    []
  );

  const handleToggleFocusMode = useCallback(() => {
    updateSettings({ focusModeActive: !settings.focusModeActive });
  }, [settings.focusModeActive, updateSettings]);

  const handleToggleMediaVisible = useCallback(() => {
    setMediaVisible((prev) => {
      const next = !prev;
      if (next) setMediaPlaying(true);
      return next;
    });
  }, []);

  const handleStopMedia = useCallback(() => {
    setMediaPlaying(false);
    setMediaVisible(false);
  }, []);

  const handleClearQuietInbox = useCallback(() => {
    setQuietInbox([]);
  }, []);

  const handleToggleModuleSynced = useCallback(
    (mod: 'nutrition' | 'wardrobe') => {
      onboarding.toggleModule(mod);
      updateSettings({
        activeModules: {
          ...settings.activeModules,
          focus: true,
          [mod]: !settings.activeModules[mod],
        },
      });
    },
    [onboarding, settings.activeModules, updateSettings]
  );

  const handleExportProfileJson = useCallback(() => {
    const profile = buildRedlineExportProfile(onboarding.state);
    const payload = {
      ...profile,
      launcherSettings: {
        dailyBudgetMinutes: settings.dailyBudgetMinutes,
        nightLockTime: settings.nightLockTime,
        quietInboxKeywords: settings.quietInboxKeywords,
        activeModules: settings.activeModules,
        advancedSettings: settings.advancedSettings,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'redline_profile.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Profile backup exported');
  }, [onboarding.state, settings, showToast]);

  const handleImportProfileJson = useCallback(
    (rawJson: string): boolean => {
      try {
        const parsed = JSON.parse(rawJson) as Record<string, unknown>;
        if (!parsed || typeof parsed !== 'object') return false;
        const focus = parsed.focus as { dailyBudgetMinutes?: number } | undefined;
        const modules = parsed.modules as { nutrition?: boolean; wardrobe?: boolean } | undefined;
        const healthSyncImported = parsed.healthSync as
          | Partial<typeof onboarding.state.healthSync>
          | undefined;
        const ls = parsed.launcherSettings as Partial<typeof settings> | undefined;

        if (healthSyncImported && typeof healthSyncImported === 'object') {
          onboarding.updateHealthSync(healthSyncImported);
        }

        updateSettings({
          ...(typeof focus?.dailyBudgetMinutes === 'number'
            ? { dailyBudgetMinutes: focus.dailyBudgetMinutes }
            : {}),
          ...(typeof ls?.dailyBudgetMinutes === 'number'
            ? { dailyBudgetMinutes: ls.dailyBudgetMinutes }
            : {}),
          ...(typeof ls?.nightLockTime === 'string' ? { nightLockTime: ls.nightLockTime } : {}),
          ...(Array.isArray(ls?.quietInboxKeywords)
            ? { quietInboxKeywords: ls.quietInboxKeywords as string[] }
            : {}),
          ...(modules
            ? {
                activeModules: {
                  focus: true,
                  nutrition: Boolean(modules.nutrition),
                  wardrobe: Boolean(modules.wardrobe),
                },
              }
            : {}),
          ...(ls?.advancedSettings
            ? {
                advancedSettings: {
                  ...settings.advancedSettings,
                  ...ls.advancedSettings,
                },
              }
            : {}),
        });
        showToast('Profile backup imported');
        return true;
      } catch {
        return false;
      }
    },
    [settings.advancedSettings, showToast, updateSettings]
  );

  const handleOpenRedlineHubInPhone = useCallback(() => {
    setShadeOpen(false);
    setLongPressOpen(false);
    setActionAppKey(null);
    setScreen('home');
    setActiveAppLaunch({ appKey: makeAppKey('com.redline.hub', 0) });
  }, []);

  const handleApplyOnboarding = useCallback(() => {
    applyOnboardingProfile(onboarding.state);
  }, [applyOnboardingProfile, onboarding.state]);

  const handleApplyAndOpenLauncher = useCallback(() => {
    applyOnboardingProfile(onboarding.state);
    handleGoHome();
    setViewMode('launcher');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Personal profile applied (${onboarding.state.focus.dailyBudgetMinutes}m cap)`);
  }, [applyOnboardingProfile, onboarding.state, handleGoHome, showToast]);

  const displayFavorites = useMemo(
    () =>
      favorites.map((app) =>
        readNotificationKeys[app.appKey] ? { ...app, hasNotificationDot: false } : app
      ),
    [favorites, readNotificationKeys]
  );

  const leftShortcut = settings.leftCornerShortcutKey
    ? appsByKey.get(settings.leftCornerShortcutKey) ?? null
    : null;
  const rightShortcut = settings.rightCornerShortcutKey
    ? appsByKey.get(settings.rightCornerShortcutKey) ?? null
    : null;
  const actionApp = actionAppKey ? appsByKey.get(actionAppKey) ?? null : null;
  const activeApp = activeAppLaunch ? appsByKey.get(activeAppLaunch.appKey) ?? null : null;

  const wallpaperCss = getWallpaperBackground(settings.wallpaperId, tokens.isDark);
  const dimOverlayColor = tokens.isAmoled
    ? '#000000'
    : tokens.isDark
      ? `rgba(13, 14, 18, ${settings.wallpaperDimAlpha})`
      : `rgba(250, 250, 250, ${settings.wallpaperDimAlpha})`;

  // Daily Hub computed targets, outfit, Daily Redline Score & 7-Day Streak
  const nutritionTargets = useMemo(
    () =>
      calculateNutritionTargets({
        ...onboarding.state.nutrition,
        weeklyTrainingDays: onboarding.state.training.weeklyTrainingDays,
      }),
    [onboarding.state.nutrition, onboarding.state.training.weeklyTrainingDays]
  );

  const pushUpSetPlan = useMemo(
    () =>
      computePushUpSetPlan(
        onboarding.state.training.dailyPushUpsGoal,
        onboarding.state.training.maxPushUpsInOneSet
      ),
    [
      onboarding.state.training.dailyPushUpsGoal,
      onboarding.state.training.maxPushUpsInOneSet,
    ]
  );

  const watchCoordination = useMemo(
    () =>
      evaluateWatchCoordination({
        healthSync: onboarding.state.healthSync,
        snapshot: watchSnapshot,
        currentNightLockTime: settings.nightLockTime,
      }),
    [onboarding.state.healthSync, watchSnapshot, settings.nightLockTime]
  );

  const handleSelectWatchScenario = useCallback((id: WatchPreviewScenarioId) => {
    setWatchScenario(id);
    setWatchSnapshot(getWatchScenarioSnapshot(id));
    setNightScheduleTightened(false);
  }, []);

  const handleSyncWatchNow = useCallback(() => {
    const t = new Date();
    const label = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
    setWatchSnapshot((prev) => ({
      ...prev,
      steps: prev.steps + 140,
      lastSyncedLabel: label,
    }));
    showToast('Health Connect synced');
  }, [showToast]);

  const handleEnableHealthConnect = useCallback(() => {
    onboarding.updateHealthSync({ source: 'health_connect' });
    showToast('Health Connect preview enabled');
  }, [onboarding, showToast]);

  const handleTightenNightSchedule = useCallback(
    (targetTime: string) => {
      updateSettings({ nightLockTime: targetTime });
      setNightScheduleTightened(true);
      showToast(`Night Redline tightened to ${targetTime}`);
    },
    [showToast, updateSettings]
  );

  const effectiveModules = useMemo(
    () => ({
      focus: true,
      nutrition: settings.activeModules.nutrition,
      wardrobe: settings.activeModules.wardrobe,
    }),
    [settings.activeModules]
  );

  const effectiveTrainingDay = daily.today.trainingDay || watchCoordination.fuelBoostActive;

  const dailyOutfit = useMemo(
    () =>
      pickDailyOutfit({
        wardrobe: onboarding.state.wardrobe,
        language: 'en',
        trainingDay: effectiveTrainingDay,
        shuffleIndex: daily.today.outfitShuffleIndex,
        yesterdayItemIds: daily.yesterdayOutfitItemIds,
      }),
    [
      onboarding.state.wardrobe,
      effectiveTrainingDay,
      daily.today.outfitShuffleIndex,
      daily.yesterdayOutfitItemIds,
    ]
  );

  const consumedCalories = useMemo(
    () => daily.today.meals.reduce((sum, m) => sum + m.kcal, 0),
    [daily.today.meals]
  );
  const consumedProteinG = useMemo(
    () => daily.today.meals.reduce((sum, m) => sum + m.proteinG, 0),
    [daily.today.meals]
  );
  const todayTargetCalories =
    nutritionTargets.dailyCaloriesKcal +
    Math.max(
      daily.today.trainingDay ? TRAINING_DAY_CALORIE_BOOST : 0,
      watchCoordination.fuelBonusKcal
    );
  const todayTargetProteinG =
    nutritionTargets.dailyProteinG +
    Math.max(
      daily.today.trainingDay ? TRAINING_DAY_PROTEIN_BOOST : 0,
      watchCoordination.fuelBonusProteinG
    );

  const scoreBreakdown = useMemo(
    () =>
      calculateDailyRedlineScore({
        modules: effectiveModules,
        usedScreenMinutes: daily.today.usedScreenMinutes,
        dailyBudgetMinutes: settings.dailyBudgetMinutes,
        consumedCalories,
        targetCalories: todayTargetCalories,
        consumedProteinG,
        targetProteinG: todayTargetProteinG,
        outfitConfirmed: Boolean(daily.today.confirmedOutfitItemIds),
        tasksTotal: daily.today.tasks.length,
        tasksCompleted: daily.today.tasks.filter((t) => t.done).length,
        training: {
          pushUpsDone: daily.today.pushUpsDone,
          pushUpsGoal: onboarding.state.training.dailyPushUpsGoal,
          exercisesDone: daily.today.workoutExercises.filter((ex) => ex.done).length,
          exercisesTotal: daily.today.workoutExercises.length,
          workoutCompleted: daily.today.workoutCompleted,
        },
        watch: {
          connected: watchCoordination.isConnected,
          steps: watchSnapshot.steps,
          stepsGoal: onboarding.state.healthSync.dailyStepsGoal,
          syncedWorkout: watchCoordination.autoWorkoutDetected,
        },
      }),
    [
      effectiveModules,
      daily.today.usedScreenMinutes,
      daily.today.confirmedOutfitItemIds,
      daily.today.tasks,
      daily.today.pushUpsDone,
      daily.today.workoutExercises,
      daily.today.workoutCompleted,
      onboarding.state.training.dailyPushUpsGoal,
      onboarding.state.healthSync.dailyStepsGoal,
      watchCoordination.isConnected,
      watchCoordination.autoWorkoutDetected,
      watchSnapshot.steps,
      settings.dailyBudgetMinutes,
      consumedCalories,
      todayTargetCalories,
      consumedProteinG,
      todayTargetProteinG,
    ]
  );

  const streakDays = useMemo(
    () =>
      buildSevenDayStreak({
        todayDate: now,
        todayScore: scoreBreakdown.score,
        todayBreach: scoreBreakdown.hasRedlineBreach,
        historyByDate: daily.streakHistory,
      }),
    [now, scoreBreakdown.score, scoreBreakdown.hasRedlineBreach, daily.streakHistory]
  );

  const renderDailyHub = (compact: boolean) => (
    <RedlineDailyHub
      compact={compact}
      modules={effectiveModules}
      trainingDay={daily.today.trainingDay}
      workoutStyle={onboarding.state.training.workoutStyle}
      pushUpsDone={daily.today.pushUpsDone}
      pushUpsGoal={onboarding.state.training.dailyPushUpsGoal}
      pushUpSetPlanLabel={pushUpSetPlan.label}
      canUndoPushUps={daily.today.pushUpsHistory.length > 0}
      workoutExercises={daily.today.workoutExercises}
      workoutCompleted={daily.today.workoutCompleted}
      dailyBudgetMinutes={settings.dailyBudgetMinutes}
      usedScreenMinutes={daily.today.usedScreenMinutes}
      nightLockTime={settings.nightLockTime}
      baseCalories={nutritionTargets.dailyCaloriesKcal}
      baseProteinG={nutritionTargets.dailyProteinG}
      meals={daily.today.meals}
      mealPresets={daily.allMealPresets}
      outfit={dailyOutfit}
      outfitConfirmed={Boolean(daily.today.confirmedOutfitItemIds)}
      tasks={daily.today.tasks}
      scoreBreakdown={scoreBreakdown}
      streakDays={streakDays}
      healthSync={onboarding.state.healthSync}
      watchSnapshot={watchSnapshot}
      watchCoordination={watchCoordination}
      watchScenario={watchScenario}
      nightScheduleTightened={nightScheduleTightened}
      onSelectWatchScenario={handleSelectWatchScenario}
      onSyncWatchNow={handleSyncWatchNow}
      onEnableHealthConnect={handleEnableHealthConnect}
      onTightenNightSchedule={handleTightenNightSchedule}
      onToggleTrainingDay={daily.toggleTrainingDay}
      onAddPushUps={daily.addPushUps}
      onUndoPushUps={daily.undoPushUps}
      onToggleWorkoutExercise={daily.toggleWorkoutExercise}
      onAddCustomExercise={daily.addCustomExercise}
      onDeleteWorkoutExercise={daily.deleteWorkoutExercise}
      onToggleCompleteWorkout={daily.toggleCompleteWorkout}
      onLogMealText={(txt) => daily.logMealFromText(txt, 'en')}
      onLogMealPreset={(preset) => daily.logMealPreset(preset, 'en')}
      onDeleteMeal={daily.deleteMeal}
      onSaveMealPreset={daily.saveMealAsPreset}
      onConfirmOutfit={() => daily.confirmOutfit(dailyOutfit.itemIds, dailyOutfit.labels)}
      onShuffleOutfit={daily.shuffleOutfit}
      onAddTask={daily.addTask}
      onToggleTaskDone={daily.toggleTaskDone}
      onDeleteTask={daily.deleteTask}
    />
  );

  const renderPhoneFrame = (compact: boolean) => (
    <LauncherPhoneFrame
      compact={compact}
      now={now}
      screen={screen}
      settingsSection={settingsSection}
      settingsReturnScreen={settingsReturnScreen}
      searchQuery={searchQuery}
      settings={settings}
      tokens={tokens}
      strings={strings}
      wallpaperCss={wallpaperCss}
      dimOverlayColor={dimOverlayColor}
      resolvedApps={resolvedApps}
      displayFavorites={displayFavorites}
      favorites={favorites}
      recentApps={recentApps}
      folders={folders}
      contacts={contacts}
      leftShortcut={leftShortcut}
      rightShortcut={rightShortcut}
      actionApp={actionApp}
      activeApp={activeApp}
      activeAppInitialContact={activeAppLaunch?.initialContact}
      activeAppInitialSearchQuery={activeAppLaunch?.initialSearchQuery}
      longPressOpen={longPressOpen}
      shadeOpen={shadeOpen}
      toastMsg={toastMsg}
      mediaVisible={mediaVisible}
      mediaPlaying={mediaPlaying}
      currentTrack={DEMO_TRACKS[trackIndex]}
      tasks={daily.today.tasks}
      quietInbox={quietInbox}
      redlineHubContent={renderDailyHub(true)}
      onToggleMediaPlay={() => setMediaPlaying((v) => !v)}
      onNextTrack={() => setTrackIndex((i) => (i + 1) % DEMO_TRACKS.length)}
      onStopMedia={handleStopMedia}
      onToggleMediaVisible={handleToggleMediaVisible}
      onToggleFocusMode={handleToggleFocusMode}
      onToggleTaskDone={daily.toggleTaskDone}
      onClearQuietInbox={handleClearQuietInbox}
      onToggleModule={handleToggleModuleSynced}
      onExportProfileJson={handleExportProfileJson}
      onImportProfileJson={handleImportProfileJson}
      onSetScreen={setScreen}
      onSetSettingsSection={setSettingsSection}
      onSetSearchQuery={setSearchQuery}
      onSetLongPressOpen={setLongPressOpen}
      onSetShadeOpen={setShadeOpen}
      onSetActionAppKey={setActionAppKey}
      onCloseActiveApp={() => setActiveAppLaunch(null)}
      onGoHome={handleGoHome}
      onLaunchApp={handleLaunchApp}
      onCallContact={handleCallContact}
      onWebSearch={handleWebSearch}
      onClockTap={handleClockTap}
      onDateTap={handleDateTap}
      onOpenSettings={openSettings}
      onUpdateSettings={updateSettings}
      onToggleFavorite={toggleFavorite}
      onReorderFavorite={reorderFavorite}
      onRenameApp={renameApp}
      onSetDailyLimit={setDailyLimit}
      onAssignFolder={assignAppToFolder}
      onUninstallApp={uninstallApp}
      onCreateFolder={createFolder}
      onDeleteFolder={deleteFolder}
    />
  );

  return (
    <div
      className="flex min-h-[100dvh] w-full flex-col transition-colors duration-200"
      style={{
        backgroundColor:
          viewMode !== 'launcher'
            ? '#0D0E12'
            : tokens.isAmoled
              ? '#000000'
              : tokens.isDark
                ? '#08090C'
                : '#ECEEF2',
        color: viewMode !== 'launcher' ? '#F3F4F6' : tokens.textPrimary,
      }}
    >
      {/* Clean 3-Zone Top Header */}
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0D0E12]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[57px] w-full max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-5 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setViewMode('onboarding');
              onboarding.setStep('landing');
            }}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap text-start"
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E53935]"
              aria-hidden="true"
            />
            <span className="font-mono-clock text-[13px] font-bold tracking-tight text-[#F3F4F6] sm:text-[14px]">
              REDLINE 2.0
            </span>
          </button>

          {/* Zone 2: Minimal View Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="flex shrink-0 items-center gap-0.5 rounded-xl border border-white/8 bg-[#15171E] p-1 sm:gap-1"
          >
            <button
              type="button"
              onClick={() => setViewMode('onboarding')}
              data-testid="nav-onboarding-tab"
              className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors sm:px-3.5 sm:text-[12px] ${
                viewMode === 'onboarding'
                  ? 'bg-[#1C1F27] text-[#F3F4F6]'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              Setup
            </button>
            <button
              type="button"
              onClick={() => setViewMode('launcher')}
              data-testid="nav-launcher-tab"
              className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors sm:px-3.5 sm:text-[12px] ${
                viewMode === 'launcher'
                  ? 'bg-[#1C1F27] text-[#F3F4F6]'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              Launcher
            </button>
          </nav>

          {/* Zone 3: Direct Android APK Action */}
          <a
            href={APK_DOWNLOAD_URL}
            download={APK_DOWNLOAD_FILENAME}
            data-testid="header-apk-link"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-[#15171E] px-2.5 text-[11px] font-medium text-[#F3F4F6] transition-colors hover:border-[#E53935]/60 sm:px-3 sm:text-[12px]"
          >
            <Download size={13} className="shrink-0 text-[#E53935]" aria-hidden="true" />
            <span>Android APK</span>
          </a>
        </div>
      </header>

      {/* Main Content Area */}
      {viewMode === 'onboarding' ? (
        <main className="flex flex-1 flex-col">
          <OnboardingExperience
            state={onboarding.state}
            phonePreview={renderPhoneFrame(true)}
            onSetStep={onboarding.setStep}
            onUpdateIdentity={onboarding.updateIdentity}
            onUpdateFocus={onboarding.updateFocus}
            onToggleBlockedApp={onboarding.toggleBlockedApp}
            onUpdateNutrition={onboarding.updateNutrition}
            onUpdateTraining={onboarding.updateTraining}
            onUpdateHealthSync={onboarding.updateHealthSync}
            onUpdateWardrobe={onboarding.updateWardrobe}
            onAddWardrobePhoto={onboarding.addUploadedPhoto}
            onRemoveWardrobePhoto={onboarding.removeUploadedPhoto}
            onUpdateAiConfig={onboarding.updateAiConfig}
            onResetOnboarding={onboarding.resetOnboarding}
            onApplyProfileToLauncher={handleApplyOnboarding}
            onApplyAndOpenLauncher={handleApplyAndOpenLauncher}
            onOpenFullLauncher={() => setViewMode('launcher')}
          />
        </main>
      ) : (
        <main className="relative flex flex-1 items-center justify-center px-0 py-0 lg:px-8 lg:py-6">
          {/* Dev-only Focus Toggle (hidden for public visitors unless ?dev=1) */}
          {isDevMode && (
            <button
              type="button"
              onClick={() => setFocusPhoneOnly((v) => !v)}
              className="fixed end-5 bottom-5 z-30 hidden min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-[12px] font-medium transition-colors lg:flex"
              style={{
                backgroundColor: tokens.surfaceBg,
                border: `1px solid ${tokens.borderSubtle}`,
                color: tokens.textSecondary,
              }}
            >
              {focusPhoneOnly ? (
                <>
                  <Minimize2 size={14} aria-hidden="true" />
                  <span>{strings.showInspector}</span>
                </>
              ) : (
                <>
                  <Maximize2 size={14} aria-hidden="true" />
                  <span>{strings.focusPhoneView}</span>
                </>
              )}
            </button>
          )}

          <div className="flex w-full items-center justify-center gap-10 lg:max-w-[1160px] lg:items-start">
            <div className="w-full lg:sticky lg:top-[81px] lg:w-auto lg:shrink-0">
              {renderPhoneFrame(false)}
            </div>

            {isDevMode ? (
              !focusPhoneOnly && (
                <WorkbenchPanel
                  settings={settings}
                  tokens={tokens}
                  strings={strings}
                  favorites={favorites}
                  apps={resolvedApps}
                  folders={folders}
                  onUpdateSettings={updateSettings}
                  onQuickSearch={(q) => {
                    setActiveAppLaunch(null);
                    setShadeOpen(false);
                    setLongPressOpen(false);
                    setActionAppKey(null);
                    setScreen('drawer');
                    setSearchQuery(q);
                  }}
                  onTriggerSwipeUp={() => {
                    setActiveAppLaunch(null);
                    setShadeOpen(false);
                    setLongPressOpen(false);
                    if (settings.swipeUpAction !== 'none') {
                      setScreen('drawer');
                    }
                  }}
                  onTriggerSwipeDown={() => {
                    if (settings.swipeDownAction === 'notification_shade') {
                      setShadeOpen(true);
                    }
                  }}
                  onTriggerLongPress={() => {
                    setActiveAppLaunch(null);
                    setScreen('home');
                    setLongPressOpen(true);
                  }}
                  onTriggerBack={handleSystemBack}
                  onResetAll={() => {
                    resetAllData();
                    daily.resetToday();
                    setActiveAppLaunch(null);
                    setReadNotificationKeys({});
                    setQuietInbox(INITIAL_QUIET_INBOX);
                    setMediaVisible(true);
                    setMediaPlaying(true);
                    setScreen('home');
                    setSearchQuery('');
                    setShadeOpen(false);
                    setLongPressOpen(false);
                    setActionAppKey(null);
                  }}
                />
              )
            ) : (
              /* Clean Public Consumer Showcase Companion (Desktop only, zero developer clutter) */
              <aside
                data-testid="public-launcher-companion"
                className="hidden w-full max-w-[380px] flex-col gap-5 pt-2 lg:flex"
              >
                <div>
                  <div className="text-[11px] font-semibold tracking-wider text-[#E53935]">
                    REDLINE 2.0 · LIVE PREVIEW
                  </div>
                  <h2 className="mt-1.5 text-[24px] font-bold tracking-tight text-[#F3F4F6]">
                    {settings.profileAppliedFromSetup
                      ? 'Your Configured Launcher Is Live'
                      : 'Try Redline 2.0 Live'}
                  </h2>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#9CA3AF]">
                    Active daily budget: {settings.dailyBudgetMinutes} min. Test Auto-Zen Focus
                    Mode, automatic media controls, shade tasks, and Quiet Inbox.
                  </p>
                </div>

                {/* Consumer Quick Interactive Triggers */}
                <div className="flex flex-col gap-2.5 rounded-2xl border border-white/8 bg-[#15171E] p-4">
                  <button
                    type="button"
                    data-testid="companion-toggle-focus"
                    onClick={handleToggleFocusMode}
                    className={`flex min-h-[46px] items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-start text-[13px] font-medium transition-colors ${
                      settings.focusModeActive
                        ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                        : 'border-white/8 bg-[#0D0E12]/70 text-[#F3F4F6] hover:border-white/15'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Shield size={15} className="text-[#E53935]" aria-hidden="true" />
                      <span>Focus Mode (Auto-Zen)</span>
                    </span>
                    <span className="font-mono-clock text-[11px] text-[#9CA3AF]">
                      {settings.focusModeActive ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="companion-open-hub"
                    onClick={handleOpenRedlineHubInPhone}
                    className="flex min-h-[46px] items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0D0E12]/70 px-3.5 py-2.5 text-start text-[13px] font-medium text-[#F3F4F6] transition-colors hover:border-white/15"
                  >
                    <span className="flex items-center gap-2.5">
                      <Flame size={15} className="text-[#E53935]" aria-hidden="true" />
                      <span>Open Redline Hub</span>
                    </span>
                    <span className="font-mono-clock text-[11px] text-[#9CA3AF]">
                      {scoreBreakdown.score}%
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="companion-open-shade"
                    onClick={() => {
                      setActiveAppLaunch(null);
                      setShadeOpen(true);
                    }}
                    className="flex min-h-[46px] items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0D0E12]/70 px-3.5 py-2.5 text-start text-[13px] font-medium text-[#F3F4F6] transition-colors hover:border-white/15"
                  >
                    <span className="flex items-center gap-2.5">
                      <Bell size={15} className="text-[#9CA3AF]" aria-hidden="true" />
                      <span>Open Shade (Tasks & Quiet Inbox)</span>
                    </span>
                    <span className="font-mono-clock text-[11px] text-[#9CA3AF]">
                      {daily.today.tasks.filter((t) => !t.done).length}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="companion-toggle-media"
                    onClick={handleToggleMediaVisible}
                    className="flex min-h-[46px] items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0D0E12]/70 px-3.5 py-2.5 text-start text-[13px] font-medium text-[#F3F4F6] transition-colors hover:border-white/15"
                  >
                    <span className="flex items-center gap-2.5">
                      <Music size={15} className="text-[#9CA3AF]" aria-hidden="true" />
                      <span>
                        {mediaVisible ? 'Hide Media Player (Stop)' : 'Show Auto Media Player'}
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="companion-open-settings"
                    onClick={() => openSettings('overview', 'home')}
                    className="flex min-h-[46px] items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0D0E12]/70 px-3.5 py-2.5 text-start text-[13px] font-medium text-[#9CA3AF] transition-colors hover:text-[#F3F4F6]"
                  >
                    <span className="flex items-center gap-2.5">
                      <SlidersHorizontal size={15} aria-hidden="true" />
                      <span>Redline Settings (Basic / Pro)</span>
                    </span>
                  </button>
                </div>

                {/* Direct Android APK CTA */}
                <a
                  href={APK_DOWNLOAD_URL}
                  download={APK_DOWNLOAD_FILENAME}
                  className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-[#E53935] px-5 text-[14px] font-semibold text-white transition-opacity hover:opacity-95"
                >
                  <Download size={16} aria-hidden="true" />
                  <span>Download for Android 12+ ({APP_VERSION_LABEL})</span>
                </a>
              </aside>
            )}
          </div>
        </main>
      )}
    </div>
  );
}

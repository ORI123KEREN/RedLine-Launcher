import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Globe, Maximize2, Minimize2 } from 'lucide-react';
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
  type ResolvedApp,
  type SettingsSection,
} from './core/model/types';
import { useOnboardingStore } from './core/onboarding/onboardingStore';
import { LauncherPhoneFrame } from './feature/launcher/LauncherPhoneFrame';
import { OnboardingExperience } from './feature/onboarding/OnboardingExperience';
import { WorkbenchPanel } from './components/WorkbenchPanel';

type AppViewMode = 'onboarding' | 'launcher';

export default function App() {
  const {
    state,
    resolvedApps,
    appsByKey,
    favorites,
    recentApps,
    contacts,
    updateSettings,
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

  const { settings, folders } = state;
  const strings = STRINGS[settings.language];
  const isHe = settings.language === 'he';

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

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2200);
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

  // Sync <html dir="..." lang="..." class="dark">
  useEffect(() => {
    const html = document.documentElement;
    html.lang = settings.language;
    html.dir = settings.language === 'he' ? 'rtl' : 'ltr';
    if (viewMode === 'onboarding' || tokens.isDark) html.classList.add('dark');
    else html.classList.remove('dark');
  }, [settings.language, tokens.isDark, viewMode]);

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
          viewMode === 'onboarding'
            ? '#0D0E12'
            : tokens.isAmoled
              ? '#000000'
              : tokens.isDark
                ? '#08090C'
                : '#ECEEF2',
        color: viewMode === 'onboarding' ? '#F3F4F6' : tokens.textPrimary,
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
              onboarding.setStep(0);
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
            aria-label={isHe ? 'ניווט ראשי' : 'Primary Navigation'}
            className="flex shrink-0 items-center gap-0.5 rounded-xl border border-white/8 bg-[#15171E] p-1 sm:gap-1"
          >
            <button
              type="button"
              onClick={() => setViewMode('onboarding')}
              data-testid="nav-onboarding-tab"
              className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors sm:px-3 sm:text-[12px] ${
                viewMode === 'onboarding'
                  ? 'bg-[#1C1F27] text-[#F3F4F6]'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              {isHe ? 'התאמה אישית' : 'Personal Setup'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('launcher')}
              data-testid="nav-launcher-tab"
              className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors sm:px-3 sm:text-[12px] ${
                viewMode === 'launcher'
                  ? 'bg-[#1C1F27] text-[#F3F4F6]'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              {isHe ? 'לאנצ׳ר' : 'Launcher'}
            </button>
          </nav>

          {/* Zone 3: Compact Language Toggle */}
          <button
            type="button"
            onClick={() =>
              updateSettings({ language: settings.language === 'he' ? 'en' : 'he' })
            }
            data-testid="language-toggle-btn"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-[#15171E] px-2.5 text-[11px] font-medium text-[#F3F4F6] transition-colors hover:border-white/20 sm:px-3 sm:text-[12px]"
          >
            <Globe size={13} className="shrink-0 text-[#9CA3AF]" aria-hidden="true" />
            <span>{isHe ? 'EN' : 'עברית'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      {viewMode === 'onboarding' ? (
        <main className="flex flex-1 flex-col">
          <OnboardingExperience
            language={settings.language}
            state={onboarding.state}
            phonePreview={renderPhoneFrame(true)}
            onSetStep={onboarding.setStep}
            onUpdateFocus={onboarding.updateFocus}
            onToggleBlockedApp={onboarding.toggleBlockedApp}
            onUpdateNutrition={onboarding.updateNutrition}
            onUpdateWardrobe={onboarding.updateWardrobe}
            onUpdateAiConfig={onboarding.updateAiConfig}
            onResetOnboarding={onboarding.resetOnboarding}
            onOpenFullLauncher={() => setViewMode('launcher')}
          />
        </main>
      ) : (
        <main className="relative flex flex-1 items-center justify-center px-0 py-0 lg:px-8 lg:py-6">
          {/* Desktop Focus Toggle */}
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

          <div className="flex w-full items-center justify-center gap-12 lg:max-w-[1160px] lg:items-start">
            <div className="w-full lg:sticky lg:top-[81px] lg:w-auto lg:shrink-0">
              {renderPhoneFrame(false)}
            </div>

            {!focusPhoneOnly && (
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
                  setActiveAppLaunch(null);
                  setReadNotificationKeys({});
                  setScreen('home');
                  setSearchQuery('');
                  setShadeOpen(false);
                  setLongPressOpen(false);
                  setActionAppKey(null);
                }}
              />
            )}
          </div>
        </main>
      )}
    </div>
  );
}

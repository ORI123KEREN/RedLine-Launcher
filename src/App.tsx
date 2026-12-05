import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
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
import { HomeScreen } from './feature/home/HomeScreen';
import { HomeLongPressSheet } from './feature/home/HomeLongPressSheet';
import { NotificationShade } from './feature/home/NotificationShade';
import { AppDrawerScreen } from './feature/drawer/AppDrawerScreen';
import { AppActionSheet } from './feature/drawer/AppActionSheet';
import { RedlineSettingsScreen } from './feature/settings/RedlineSettingsScreen';
import { ActiveAppScreen } from './feature/apps/ActiveAppScreen';
import { WorkbenchPanel } from './components/WorkbenchPanel';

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

  const { settings, folders } = state;
  const strings = STRINGS[settings.language];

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

  // Live 1-second clock ticker (pauses when tab is hidden, mirroring ON_RESUME battery discipline)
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

  // Observe system color scheme changes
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
    if (tokens.isDark) html.classList.add('dark');
    else html.classList.remove('dark');
  }, [settings.language, tokens.isDark]);

  // Edge-to-Edge System Back Handler (never exits or flickers on Home!)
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
    // Already on Home Screen: absorb cleanly with no exit or flicker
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

  // Support physical Escape key as system Back
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        handleSystemBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSystemBack]);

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

  return (
    <div
      className="flex min-h-[100dvh] w-full items-center justify-center transition-colors duration-200"
      style={{
        backgroundColor: tokens.isAmoled
          ? '#000000'
          : tokens.isDark
            ? '#08090C'
            : '#ECEEF2',
        color: tokens.textPrimary,
      }}
    >
      {/* Desktop Focus Toggle (top-end corner on lg+ screens only) */}
      <button
        type="button"
        onClick={() => setFocusPhoneOnly((v) => !v)}
        className="fixed end-5 top-5 z-30 hidden lg:flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-[12px] font-medium transition-colors"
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

      <main className="flex w-full items-center justify-center gap-12 lg:max-w-[1160px] lg:px-8 lg:py-6">
        {/* ================= PRIMARY STAGE: REDLINE 2.0 LAUNCHER VIEWPORT ================= */}
        <div
          data-testid="launcher-viewport"
          data-amoled={tokens.isAmoled ? 'true' : 'false'}
          data-screen={screen}
          className="relative h-[100dvh] w-full overflow-hidden lg:h-[820px] lg:w-[392px] lg:shrink-0 lg:rounded-[40px] lg:shadow-2xl"
          style={{
            background: tokens.isAmoled ? '#000000' : wallpaperCss,
            border: tokens.isDark
              ? '1px solid rgba(255,255,255,0.10)'
              : '1px solid rgba(17,19,24,0.12)',
          }}
        >
          {/* Configurable Wallpaper Dim Overlay (0%–95%, overridden to pure #000000 in AMOLED Battery Saver) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-colors duration-200"
            style={{ backgroundColor: dimOverlayColor }}
          />

          {/* Active Launcher Screen */}
          <div className="relative z-10 flex h-full w-full flex-col">
            {activeApp ? (
              <ActiveAppScreen
                app={activeApp}
                now={now}
                language={settings.language}
                batterySaverEnabled={settings.batterySaverEnabled}
                showStatusBar={settings.showStatusBar}
                tokens={tokens}
                strings={strings}
                initialContact={activeAppLaunch?.initialContact}
                initialSearchQuery={activeAppLaunch?.initialSearchQuery}
                onBack={() => setActiveAppLaunch(null)}
                onGoHome={() => {
                  setActiveAppLaunch(null);
                  setSearchQuery('');
                  setScreen('home');
                }}
                onOpenNotificationShade={() => setShadeOpen(true)}
              />
            ) : (
              <>
                {screen === 'home' && (
                  <HomeScreen
                    now={now}
                    settings={settings}
                    tokens={tokens}
                    strings={strings}
                    favorites={displayFavorites}
                    leftShortcut={leftShortcut}
                    rightShortcut={rightShortcut}
                    onOpenDrawer={() => setScreen('drawer')}
                    onOpenNotificationShade={() => setShadeOpen(true)}
                    onOpenLongPressMenu={() => setLongPressOpen(true)}
                    onLaunchApp={handleLaunchApp}
                    onOpenAppActionSheet={(app) => setActionAppKey(app.appKey)}
                    onClockTap={handleClockTap}
                    onDateTap={handleDateTap}
                  />
                )}

                {screen === 'drawer' && (
                  <AppDrawerScreen
                    query={searchQuery}
                    onQueryChange={setSearchQuery}
                    settings={settings}
                    tokens={tokens}
                    strings={strings}
                    apps={resolvedApps}
                    recentApps={recentApps}
                    folders={folders}
                    contacts={contacts}
                    onClose={() => {
                      setSearchQuery('');
                      setScreen('home');
                    }}
                    onLaunchApp={handleLaunchApp}
                    onOpenAppActionSheet={(app) => setActionAppKey(app.appKey)}
                    onOpenSettings={() => openSettings('overview', 'drawer')}
                    onCallContact={handleCallContact}
                    onWebSearch={handleWebSearch}
                    onGrantContactsPermission={() =>
                      updateSettings({ contactsPermissionGranted: true })
                    }
                  />
                )}

                {screen === 'settings' && (
                  <RedlineSettingsScreen
                    section={settingsSection}
                    onSectionChange={setSettingsSection}
                    settings={settings}
                    tokens={tokens}
                    strings={strings}
                    apps={resolvedApps}
                    favorites={favorites}
                    folders={folders}
                    onUpdateSettings={updateSettings}
                    onToggleFavorite={toggleFavorite}
                    onReorderFavorite={reorderFavorite}
                    onCreateFolder={createFolder}
                    onDeleteFolder={deleteFolder}
                    onClose={() => setScreen(settingsReturnScreen)}
                  />
                )}
              </>
            )}

            {/* Interactive Edge-to-Edge Gesture Navigation Pill (tap returns to Home) */}
            <div className="pointer-events-none absolute bottom-1 inset-x-0 z-20 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setActiveAppLaunch(null);
                  setShadeOpen(false);
                  setLongPressOpen(false);
                  setActionAppKey(null);
                  setSearchQuery('');
                  setScreen('home');
                }}
                aria-label={settings.language === 'he' ? 'מסך הבית' : 'Home'}
                className="pointer-events-auto flex h-4 w-32 items-center justify-center rounded-full"
              >
                <span
                  className="h-1 w-24 rounded-full opacity-30 transition-opacity hover:opacity-60"
                  style={{ backgroundColor: tokens.textPrimary }}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Home Empty-Space Long-Press Bottom Sheet */}
          <HomeLongPressSheet
            open={longPressOpen}
            zenMode={settings.zenMode}
            tokens={tokens}
            strings={strings}
            onClose={() => setLongPressOpen(false)}
            onToggleZenMode={() => updateSettings({ zenMode: !settings.zenMode })}
            onEditFavorites={() => openSettings('favorites', 'home')}
            onOpenAppearance={() => openSettings('appearance', 'home')}
            onOpenSettings={() => openSettings('overview', 'home')}
          />

          {/* Swipe-Down Notification Shade Overlay */}
          <NotificationShade
            open={shadeOpen}
            now={now}
            batterySaverEnabled={settings.batterySaverEnabled}
            tokens={tokens}
            strings={strings}
            onToggleBatterySaver={() =>
              updateSettings({ batterySaverEnabled: !settings.batterySaverEnabled })
            }
            onClose={() => setShadeOpen(false)}
          />

          {/* App Long-Press Action Sheet */}
          <AppActionSheet
            app={actionApp}
            folders={folders}
            favoritesCount={favorites.length}
            tokens={tokens}
            strings={strings}
            onClose={() => setActionAppKey(null)}
            onToggleFavorite={toggleFavorite}
            onRenameApp={renameApp}
            onSetDailyLimit={setDailyLimit}
            onAssignFolder={assignAppToFolder}
            onUninstall={uninstallApp}
          />

          {/* Minimal Transient Action Feedback Toast */}
          {toastMsg && (
            <div
              role="status"
              aria-live="polite"
              data-testid="launcher-toast"
              className="pointer-events-none absolute inset-x-6 top-12 z-50 flex justify-center"
            >
              <div
                className="rounded-2xl px-4 py-2 text-center text-[13px] font-medium shadow-lg"
                style={{
                  backgroundColor: tokens.surfaceElevated,
                  border: `1px solid ${tokens.borderSubtle}`,
                  color: tokens.textPrimary,
                }}
              >
                {toastMsg}
              </div>
            </div>
          )}
        </div>

        {/* ================= DESKTOP COMPANION INSPECTOR (lg+ only) ================= */}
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
      </main>
    </div>
  );
}

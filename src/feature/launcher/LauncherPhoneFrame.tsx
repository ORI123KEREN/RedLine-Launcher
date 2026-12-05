import type { ReactNode } from 'react';
import type {
  ContactItem,
  FolderEntity,
  LauncherScreen,
  LauncherSettings,
  MediaTrackPreview,
  QuietInboxItem,
  ResolvedApp,
  SettingsSection,
  ShadeTaskItem,
} from '../../core/model/types';
import type { RedlineStrings } from '../../core/i18n/strings';
import type { ResolvedThemeTokens } from '../../core/designsystem/theme';
import { HomeScreen } from '../home/HomeScreen';
import { HomeLongPressSheet } from '../home/HomeLongPressSheet';
import { NotificationShade } from '../home/NotificationShade';
import { AppDrawerScreen } from '../drawer/AppDrawerScreen';
import { AppActionSheet } from '../drawer/AppActionSheet';
import { RedlineSettingsScreen } from '../settings/RedlineSettingsScreen';
import { ActiveAppScreen } from '../apps/ActiveAppScreen';

interface LauncherPhoneFrameProps {
  compact?: boolean;
  now: Date;
  screen: LauncherScreen;
  settingsSection: SettingsSection;
  settingsReturnScreen: 'home' | 'drawer';
  searchQuery: string;
  settings: LauncherSettings;
  tokens: ResolvedThemeTokens;
  strings: RedlineStrings;
  wallpaperCss: string;
  dimOverlayColor: string;
  resolvedApps: ResolvedApp[];
  displayFavorites: ResolvedApp[];
  favorites: ResolvedApp[];
  recentApps: ResolvedApp[];
  folders: FolderEntity[];
  contacts: ContactItem[];
  leftShortcut: ResolvedApp | null;
  rightShortcut: ResolvedApp | null;
  actionApp: ResolvedApp | null;
  activeApp: ResolvedApp | null;
  activeAppInitialContact?: ContactItem;
  activeAppInitialSearchQuery?: string;
  longPressOpen: boolean;
  shadeOpen: boolean;
  toastMsg: string | null;
  // Stage 3 Interactive Preview Props
  mediaVisible: boolean;
  mediaPlaying: boolean;
  currentTrack: MediaTrackPreview;
  tasks: ShadeTaskItem[];
  quietInbox: QuietInboxItem[];
  dailyScore?: number;
  morningBriefingDismissed?: boolean;
  redlineHubContent?: ReactNode;
  onToggleMediaPlay: () => void;
  onNextTrack: () => void;
  onStopMedia: () => void;
  onToggleMediaVisible: () => void;
  onToggleFocusMode: () => void;
  onToggleTaskDone: (taskId: string) => void;
  onClearQuietInbox: () => void;
  onOpenMorningBriefing?: () => void;
  onToggleModule?: (mod: 'nutrition' | 'wardrobe') => void;
  onExportProfileJson?: () => void;
  onImportProfileJson?: (rawJson: string) => boolean;
  // Standard Launcher Callbacks
  onSetScreen: (screen: LauncherScreen) => void;
  onSetSettingsSection: (section: SettingsSection) => void;
  onSetSearchQuery: (q: string) => void;
  onSetLongPressOpen: (open: boolean) => void;
  onSetShadeOpen: (open: boolean) => void;
  onSetActionAppKey: (key: string | null) => void;
  onCloseActiveApp: () => void;
  onGoHome: () => void;
  onLaunchApp: (app: ResolvedApp) => void;
  onCallContact: (contact: ContactItem) => void;
  onWebSearch: (query: string) => void;
  onClockTap: () => void;
  onDateTap: () => void;
  onOpenSettings: (targetSection?: SettingsSection, from?: 'home' | 'drawer') => void;
  onUpdateSettings: (patch: Partial<LauncherSettings>) => void;
  onToggleFavorite: (appKey: string) => boolean;
  onReorderFavorite: (appKey: string, direction: 'up' | 'down') => void;
  onRenameApp: (appKey: string, label: string | null) => void;
  onSetDailyLimit: (appKey: string, minutes: number | null) => void;
  onAssignFolder: (appKey: string, folderId: string | null) => void;
  onUninstallApp: (appKey: string) => void;
  onCreateFolder: (name: string) => void;
  onDeleteFolder: (folderId: string) => void;
}

export function LauncherPhoneFrame({
  compact = false,
  now,
  screen,
  settingsSection,
  settingsReturnScreen,
  searchQuery,
  settings,
  tokens,
  strings,
  wallpaperCss,
  dimOverlayColor,
  resolvedApps,
  displayFavorites,
  favorites,
  recentApps,
  folders,
  contacts,
  leftShortcut,
  rightShortcut,
  actionApp,
  activeApp,
  activeAppInitialContact,
  activeAppInitialSearchQuery,
  longPressOpen,
  shadeOpen,
  toastMsg,
  mediaVisible,
  mediaPlaying,
  currentTrack,
  tasks,
  quietInbox,
  dailyScore,
  morningBriefingDismissed,
  redlineHubContent,
  onToggleMediaPlay,
  onNextTrack,
  onStopMedia,
  onToggleMediaVisible,
  onToggleFocusMode,
  onToggleTaskDone,
  onClearQuietInbox,
  onOpenMorningBriefing,
  onToggleModule,
  onExportProfileJson,
  onImportProfileJson,
  onSetScreen,
  onSetSettingsSection,
  onSetSearchQuery,
  onSetLongPressOpen,
  onSetShadeOpen,
  onSetActionAppKey,
  onCloseActiveApp,
  onGoHome,
  onLaunchApp,
  onCallContact,
  onWebSearch,
  onClockTap,
  onDateTap,
  onOpenSettings,
  onUpdateSettings,
  onToggleFavorite,
  onReorderFavorite,
  onRenameApp,
  onSetDailyLimit,
  onAssignFolder,
  onUninstallApp,
  onCreateFolder,
  onDeleteFolder,
}: LauncherPhoneFrameProps) {
  return (
    <div
      data-testid="launcher-viewport"
      data-amoled={tokens.isAmoled ? 'true' : 'false'}
      data-screen={screen}
      className={
        compact
          ? 'relative mx-auto h-[680px] w-full max-w-[356px] overflow-hidden rounded-[36px] shadow-2xl'
          : 'relative h-[calc(100dvh-57px)] w-full overflow-hidden lg:h-[min(780px,calc(100dvh-104px))] lg:w-[392px] lg:shrink-0 lg:rounded-[40px] lg:shadow-2xl'
      }
      style={{
        background: tokens.isAmoled ? '#000000' : wallpaperCss,
        border: tokens.isDark
          ? '1px solid rgba(255,255,255,0.10)'
          : '1px solid rgba(17,19,24,0.12)',
      }}
    >
      {/* Configurable Wallpaper Dim Overlay */}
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
            initialContact={activeAppInitialContact}
            initialSearchQuery={activeAppInitialSearchQuery}
            redlineHubContent={redlineHubContent}
            onBack={onCloseActiveApp}
            onGoHome={onGoHome}
            onOpenNotificationShade={() => onSetShadeOpen(true)}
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
                mediaVisible={mediaVisible}
                mediaPlaying={mediaPlaying}
                currentTrack={currentTrack}
                onToggleMediaPlay={onToggleMediaPlay}
                onNextTrack={onNextTrack}
                onStopMedia={onStopMedia}
                onToggleFocusMode={onToggleFocusMode}
                onOpenDrawer={() => onSetScreen('drawer')}
                onOpenNotificationShade={() => onSetShadeOpen(true)}
                onOpenLongPressMenu={() => onSetLongPressOpen(true)}
                onLaunchApp={onLaunchApp}
                onOpenAppActionSheet={(app) => onSetActionAppKey(app.appKey)}
                onClockTap={onClockTap}
                onDateTap={onDateTap}
              />
            )}

            {screen === 'drawer' && (
              <AppDrawerScreen
                query={searchQuery}
                onQueryChange={onSetSearchQuery}
                settings={settings}
                tokens={tokens}
                strings={strings}
                apps={resolvedApps}
                recentApps={recentApps}
                folders={folders}
                contacts={contacts}
                onClose={() => {
                  onSetSearchQuery('');
                  onSetScreen('home');
                }}
                onLaunchApp={onLaunchApp}
                onOpenAppActionSheet={(app) => onSetActionAppKey(app.appKey)}
                onOpenSettings={() => onOpenSettings('overview', 'drawer')}
                onCallContact={onCallContact}
                onWebSearch={onWebSearch}
                onGrantContactsPermission={() =>
                  onUpdateSettings({ contactsPermissionGranted: true })
                }
              />
            )}

            {screen === 'settings' && (
              <RedlineSettingsScreen
                section={settingsSection}
                onSectionChange={onSetSettingsSection}
                settings={settings}
                tokens={tokens}
                strings={strings}
                apps={resolvedApps}
                favorites={favorites}
                folders={folders}
                onUpdateSettings={onUpdateSettings}
                onToggleFavorite={onToggleFavorite}
                onReorderFavorite={onReorderFavorite}
                onCreateFolder={onCreateFolder}
                onDeleteFolder={onDeleteFolder}
                onToggleModule={onToggleModule}
                onExportProfileJson={onExportProfileJson}
                onImportProfileJson={onImportProfileJson}
                onClose={() => onSetScreen(settingsReturnScreen)}
              />
            )}
          </>
        )}

        {/* Interactive Edge-to-Edge Gesture Navigation Pill */}
        <div className="pointer-events-none absolute inset-x-0 bottom-1 z-20 flex justify-center">
          <button
            type="button"
            onClick={onGoHome}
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
        onClose={() => onSetLongPressOpen(false)}
        onToggleZenMode={() => onUpdateSettings({ zenMode: !settings.zenMode })}
        onEditFavorites={() => onOpenSettings('favorites', 'home')}
        onOpenAppearance={() => onOpenSettings('appearance', 'home')}
        onOpenSettings={() => onOpenSettings('overview', 'home')}
      />

      {/* Swipe-Down Notification Shade Overlay (Stage 3: Auto-Zen Focus, Media Toggle, Daily Tasks, Smart Filter) */}
      <NotificationShade
        open={shadeOpen}
        now={now}
        language={settings.language}
        batterySaverEnabled={settings.batterySaverEnabled}
        focusModeActive={settings.focusModeActive}
        mediaVisible={mediaVisible}
        tasks={tasks}
        quietInbox={quietInbox}
        dailyScore={dailyScore}
        morningBriefingDismissed={morningBriefingDismissed}
        tokens={tokens}
        strings={strings}
        onToggleBatterySaver={() =>
          onUpdateSettings({ batterySaverEnabled: !settings.batterySaverEnabled })
        }
        onToggleFocusMode={onToggleFocusMode}
        onToggleMediaVisible={onToggleMediaVisible}
        onToggleTaskDone={onToggleTaskDone}
        onClearQuietInbox={onClearQuietInbox}
        onOpenMorningBriefing={onOpenMorningBriefing}
        onClose={() => onSetShadeOpen(false)}
      />

      {/* App Long-Press Action Sheet */}
      <AppActionSheet
        app={actionApp}
        folders={folders}
        favoritesCount={favorites.length}
        tokens={tokens}
        strings={strings}
        onClose={() => onSetActionAppKey(null)}
        onToggleFavorite={onToggleFavorite}
        onRenameApp={onRenameApp}
        onSetDailyLimit={onSetDailyLimit}
        onAssignFolder={onAssignFolder}
        onUninstall={onUninstallApp}
      />

      {/* Minimal Transient Action Feedback Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          data-testid="launcher-toast"
          className="pointer-events-none absolute inset-x-6 bottom-20 z-30 flex justify-center"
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
  );
}

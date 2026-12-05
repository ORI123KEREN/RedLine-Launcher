export type LanguageCode = 'he' | 'en';
export type ThemeMode = 'system' | 'dark' | 'light';
export type SwipeUpAction = 'app_drawer' | 'search' | 'none';
export type SwipeDownAction = 'notification_shade' | 'none';
export type WallpaperId = 'obsidian_mesh' | 'slate_horizon' | 'monolith_grain' | 'arctic_mist';

export type AppIconKey =
  | 'phone'
  | 'camera'
  | 'message'
  | 'play'
  | 'navigation'
  | 'music'
  | 'globe'
  | 'mail'
  | 'calendar'
  | 'map'
  | 'image'
  | 'wallet'
  | 'bus'
  | 'file-text'
  | 'hash'
  | 'briefcase'
  | 'calculator'
  | 'clock'
  | 'settings'
  | 'folder'
  | 'check-square'
  | 'landmark'
  | 'shopping-bag'
  | 'send'
  | 'terminal'
  | 'book-open'
  | 'headphones'
  | 'shield';

export interface InstalledApp {
  packageName: string;
  userSerialNumber: number; // 0 = Personal, 10 = Work Profile / Dual App
  label: string;
  labelHe?: string;
  iconKey: AppIconKey;
  isSystemApp: boolean;
  isWorkProfile: boolean;
  versionName: string;
  hasNotificationDot?: boolean; // Reserved slot for Stage 3 (shown only when active)
}

/** Room schema equivalent: AppConfigEntity */
export interface AppConfigEntity {
  packageName: string;
  userSerialNumber: number;
  customLabel: string | null;
  isFavorite: boolean;
  favoriteOrder: number;
  folderId: string | null;
  dailyLimitMinutes: number | null; // Saved now; enforced in Stage 2
  isMutedNotification: boolean;
  lastLaunchedMs: number;
}

/** Room schema equivalent: FolderEntity */
export interface FolderEntity {
  id: string;
  name: string;
  isFavorite: boolean;
  sortOrder: number;
}

/** Pre-wired for Stage 2 live tracking & v2 weekly pattern insights */
export interface UsageSessionEntity {
  id: string;
  packageName: string;
  startEpochMs: number;
  endEpochMs: number;
  durationSec: number;
  dayKey: string;
  hourOfDay: number;
}

/** Pre-wired for Stage 2 & v2 */
export interface RedlineBreachEntity {
  id: string;
  packageName: string;
  breachEpochMs: number;
  dayKey: string;
  hourOfDay: number;
  breachType: 'SOFT_WARNING' | 'DAILY_LIMIT_REACHED';
}

export interface ContactItem {
  id: string;
  name: string;
  phone: string;
  role?: string;
}

export interface LauncherSettings {
  language: LanguageCode;
  clockFormat?: '24h' | '12h';
  themeMode: ThemeMode;
  batterySaverEnabled: boolean; // Simulates PowerManager.isPowerSaveMode -> AMOLED #000000 in dark
  accentColor: string;
  wallpaperId: WallpaperId;
  wallpaperDimAlpha: number; // 0.0 to 0.95, default 0.75
  showStatusBar: boolean;
  showScreenTimeBar: boolean;
  zenMode: boolean;
  focusModeActive: boolean; // Auto-Zen when Focus Mode is ON
  dailyBudgetMinutes: number; // Applied from onboarding Focus budget
  awarenessQuestion: string; // Applied from onboarding Focus prompt
  activeModules: {
    focus: boolean;
    nutrition: boolean;
    wardrobe: boolean;
  };
  quietInboxKeywords: string[];
  nightLockTime: string;
  advancedSettings: {
    strictZeroBypass: boolean;
    localDnsVpnBlocker: boolean;
    healthConnectSync: boolean;
  };
  profileAppliedFromSetup: boolean;
  isDefaultLauncher: boolean; // RoleManager.ROLE_HOME state
  contactsPermissionGranted: boolean; // READ_CONTACTS runtime permission state
  leftCornerShortcutKey: string | null; // appKey or null if hidden
  rightCornerShortcutKey: string | null; // appKey or null if hidden
  swipeUpAction: SwipeUpAction;
  swipeDownAction: SwipeDownAction;
  hapticFeedback: boolean;
}

export interface ShadeTaskItem {
  id: string;
  titleHe: string;
  titleEn: string;
  done: boolean;
}

export interface QuietInboxItem {
  id: string;
  appName: string;
  previewHe: string;
  previewEn: string;
  timeAgo: string;
}

export interface MediaTrackPreview {
  title: string;
  artist: string;
}

export interface ResolvedApp extends InstalledApp {
  appKey: string; // `${packageName}:${userSerialNumber}`
  displayLabel: string;
  config: AppConfigEntity;
}

export type MatchSource = 'exact' | 'prefix' | 'substring' | 'layout_exact' | 'layout_prefix' | 'layout_substring';

export interface AppSearchMatch {
  app: ResolvedApp;
  score: number;
  source: MatchSource;
  matchedConvertedQuery?: string;
}

export interface ContactSearchMatch {
  contact: ContactItem;
  score: number;
  source: MatchSource;
  matchedConvertedQuery?: string;
}

export interface CalculatorResult {
  expression: string;
  value: number;
  formatted: string;
}

export interface UniversalSearchResult {
  query: string;
  calculator: CalculatorResult | null;
  apps: AppSearchMatch[];
  contacts: ContactSearchMatch[];
  webSearchQuery: string | null;
  convertedQuery: string | null;
}

export type LauncherScreen = 'home' | 'drawer' | 'settings';
export type SettingsSection = 'overview' | 'appearance' | 'favorites' | 'folders' | 'gestures';

export function makeAppKey(packageName: string, userSerialNumber: number): string {
  return `${packageName}:${userSerialNumber}`;
}

import type {
  AppConfigEntity,
  ContactItem,
  FolderEntity,
  InstalledApp,
  LauncherSettings,
} from '../model/types';
import { makeAppKey } from '../model/types';

export const SEED_INSTALLED_APPS: InstalledApp[] = [
  {
    packageName: 'com.redline.hub',
    userSerialNumber: 0,
    label: 'Redline Hub',
    labelHe: 'Redline Hub',
    iconKey: 'shield',
    isSystemApp: true,
    isWorkProfile: false,
    versionName: '2.0',
  },
  {
    packageName: 'com.google.android.dialer',
    userSerialNumber: 0,
    label: 'Phone',
    labelHe: 'טלפון',
    iconKey: 'phone',
    isSystemApp: true,
    isWorkProfile: false,
    versionName: '142.0',
  },
  {
    packageName: 'com.google.android.GoogleCamera',
    userSerialNumber: 0,
    label: 'Camera',
    labelHe: 'מצלמה',
    iconKey: 'camera',
    isSystemApp: true,
    isWorkProfile: false,
    versionName: '9.6',
  },
  {
    packageName: 'com.whatsapp',
    userSerialNumber: 0,
    label: 'WhatsApp',
    labelHe: 'וואטסאפ',
    iconKey: 'message',
    isSystemApp: false,
    isWorkProfile: false,
    versionName: '2.26.4',
    hasNotificationDot: true,
  },
  {
    packageName: 'com.whatsapp',
    userSerialNumber: 10,
    label: 'WhatsApp',
    labelHe: 'וואטסאפ',
    iconKey: 'message',
    isSystemApp: false,
    isWorkProfile: true,
    versionName: '2.26.4',
  },
  {
    packageName: 'com.google.android.youtube',
    userSerialNumber: 0,
    label: 'YouTube',
    labelHe: 'יוטיוב',
    iconKey: 'play',
    isSystemApp: false,
    isWorkProfile: false,
    versionName: '20.11',
  },
  {
    packageName: 'com.waze',
    userSerialNumber: 0,
    label: 'Waze',
    labelHe: 'וויז',
    iconKey: 'navigation',
    isSystemApp: false,
    isWorkProfile: false,
    versionName: '5.4',
  },
  {
    packageName: 'org.telegram.messenger',
    userSerialNumber: 0,
    label: 'Telegram',
    labelHe: 'טלגרם',
    iconKey: 'send',
    isSystemApp: false,
    isWorkProfile: false,
    versionName: '11.9',
  },
  {
    packageName: 'com.spotify.music',
    userSerialNumber: 0,
    label: 'Spotify',
    labelHe: 'ספוטיפיי',
    iconKey: 'music',
    isSystemApp: false,
    isWorkProfile: false,
    versionName: '9.0.14',
  },
  {
    packageName: 'com.android.chrome',
    userSerialNumber: 0,
    label: 'Chrome',
    labelHe: 'כרום',
    iconKey: 'globe',
    isSystemApp: true,
    isWorkProfile: false,
    versionName: '134.0',
  },
  {
    packageName: 'com.google.android.gm',
    userSerialNumber: 0,
    label: 'Gmail',
    labelHe: 'ג׳ימייל',
    iconKey: 'mail',
    isSystemApp: true,
    isWorkProfile: false,
    versionName: '2026.02',
    hasNotificationDot: true,
  },
  {
    packageName: 'com.google.android.gm',
    userSerialNumber: 10,
    label: 'Gmail',
    labelHe: 'ג׳ימייל',
    iconKey: 'mail',
    isSystemApp: false,
    isWorkProfile: true,
    versionName: '2026.02',
  },
  {
    packageName: 'com.google.android.calendar',
    userSerialNumber: 0,
    label: 'Calendar',
    labelHe: 'יומן',
    iconKey: 'calendar',
    isSystemApp: true,
    isWorkProfile: false,
    versionName: '2026.08',
  },
  {
    packageName: 'com.google.android.apps.maps',
    userSerialNumber: 0,
    label: 'Maps',
    labelHe: 'מפות',
    iconKey: 'map',
    isSystemApp: true,
    isWorkProfile: false,
    versionName: '25.10',
  },
  {
    packageName: 'com.google.android.apps.photos',
    userSerialNumber: 0,
    label: 'Photos',
    labelHe: 'תמונות',
    iconKey: 'image',
    isSystemApp: true,
    isWorkProfile: false,
    versionName: '7.18',
  },
  {
    packageName: 'il.co.bnhp.bit',
    userSerialNumber: 0,
    label: 'Bit',
    labelHe: 'ביט',
    iconKey: 'wallet',
    isSystemApp: false,
    isWorkProfile: false,
    versionName: '4.12',
  },
  {
    packageName: 'com.tranzmate',
    userSerialNumber: 0,
    label: 'Moovit',
    labelHe: 'מוביט',
    iconKey: 'bus',
    isSystemApp: false,
    isWorkProfile: false,
    versionName: '6.3',
  },
  {
    packageName: 'com.google.android.keep',
    userSerialNumber: 0,
    label: 'Notes',
    labelHe: 'פתקים',
    iconKey: 'file-text',
    isSystemApp: false,
    isWorkProfile: false,
    versionName: '5.25',
  },
  {
    packageName: 'com.Slack',
    userSerialNumber: 10,
    label: 'Slack',
    labelHe: 'סלאק',
    iconKey: 'hash',
    isSystemApp: false,
    isWorkProfile: true,
    versionName: '26.03',
  },
  {
    packageName: 'com.google.android.calculator',
    userSerialNumber: 0,
    label: 'Calculator',
    labelHe: 'מחשבון',
    iconKey: 'calculator',
    isSystemApp: true,
    isWorkProfile: false,
    versionName: '8.7',
  },
  {
    packageName: 'com.google.android.deskclock',
    userSerialNumber: 0,
    label: 'Clock',
    labelHe: 'שעון',
    iconKey: 'clock',
    isSystemApp: true,
    isWorkProfile: false,
    versionName: '7.12',
  },
  {
    packageName: 'com.android.settings',
    userSerialNumber: 0,
    label: 'Settings',
    labelHe: 'הגדרות מכשיר',
    iconKey: 'settings',
    isSystemApp: true,
    isWorkProfile: false,
    versionName: '15.0',
  },
  {
    packageName: 'com.google.android.apps.nbu.files',
    userSerialNumber: 0,
    label: 'Files',
    labelHe: 'קבצים',
    iconKey: 'folder',
    isSystemApp: true,
    isWorkProfile: false,
    versionName: '1.62',
  },
  {
    packageName: 'com.google.android.apps.tasks',
    userSerialNumber: 0,
    label: 'Tasks',
    labelHe: 'משימות',
    iconKey: 'check-square',
    isSystemApp: false,
    isWorkProfile: false,
    versionName: '2026.01',
  },
  {
    packageName: 'il.co.bankhapoalim.app',
    userSerialNumber: 0,
    label: 'Bank',
    labelHe: 'בנק הפועלים',
    iconKey: 'landmark',
    isSystemApp: false,
    isWorkProfile: false,
    versionName: '9.4',
  },
  {
    packageName: 'com.wolt.android',
    userSerialNumber: 0,
    label: 'Wolt',
    labelHe: 'וולט',
    iconKey: 'shopping-bag',
    isSystemApp: false,
    isWorkProfile: false,
    versionName: '8.2',
  },
  {
    packageName: 'com.audible.application',
    userSerialNumber: 0,
    label: 'Podcasts',
    labelHe: 'פודקאסטים',
    iconKey: 'headphones',
    isSystemApp: false,
    isWorkProfile: false,
    versionName: '3.82',
  },
];

export const SEED_CONTACTS: ContactItem[] = [
  { id: 'c1', name: 'שלום כהן', phone: '052-841-2910', role: 'משפחה' },
  { id: 'c2', name: 'נועה לוי', phone: '054-319-8821', role: 'עבודה' },
  { id: 'c3', name: 'דניאל אברהם', phone: '050-712-4405', role: 'חברים' },
  { id: 'c4', name: 'מיכל שפירא', phone: '053-902-1174', role: 'עיצוב' },
  { id: 'c5', name: 'איתי מזרחי', phone: '052-665-3019', role: 'צוות פיתוח' },
  { id: 'c6', name: 'Maya Ben-David', phone: '054-228-9104', role: 'Product' },
  { id: 'c7', name: 'Tom Goldstein', phone: '050-984-2130', role: 'Engineering' },
];

export const SEED_CONTACTS_EN: ContactItem[] = [
  { id: 'c1', name: 'Shalom Cohen', phone: '052-841-2910', role: 'Family' },
  { id: 'c2', name: 'Noa Levi', phone: '054-319-8821', role: 'Work' },
  { id: 'c3', name: 'Daniel Avraham', phone: '050-712-4405', role: 'Friends' },
  { id: 'c4', name: 'Michal Shapira', phone: '053-902-1174', role: 'Design' },
  { id: 'c5', name: 'Itay Mizrahi', phone: '052-665-3019', role: 'Engineering' },
  { id: 'c6', name: 'Maya Ben-David', phone: '054-228-9104', role: 'Product' },
  { id: 'c7', name: 'Tom Goldstein', phone: '050-984-2130', role: 'Engineering' },
];

export const SEED_FOLDERS: FolderEntity[] = [
  { id: 'folder_comm', name: 'Communication', isFavorite: false, sortOrder: 0 },
  { id: 'folder_transit', name: 'Navigation & Transit', isFavorite: false, sortOrder: 1 },
];

const INITIAL_FAVORITE_KEYS: string[] = [
  makeAppKey('com.whatsapp', 0),
  makeAppKey('com.google.android.gm', 0),
  makeAppKey('com.waze', 0),
  makeAppKey('com.spotify.music', 0),
  makeAppKey('com.google.android.youtube', 0),
  makeAppKey('com.google.android.calendar', 0),
  makeAppKey('com.android.chrome', 0),
  makeAppKey('com.google.android.keep', 0),
];

export function createInitialAppConfigs(): Record<string, AppConfigEntity> {
  const now = Date.now();
  const configs: Record<string, AppConfigEntity> = {};

  SEED_INSTALLED_APPS.forEach((app, idx) => {
    const key = makeAppKey(app.packageName, app.userSerialNumber);
    const favIdx = INITIAL_FAVORITE_KEYS.indexOf(key);

    let folderId: string | null = null;
    if (key === makeAppKey('org.telegram.messenger', 0) || key === makeAppKey('com.Slack', 10)) {
      folderId = 'folder_comm';
    } else if (key === makeAppKey('com.tranzmate', 0) || key === makeAppKey('com.google.android.apps.maps', 0)) {
      folderId = 'folder_transit';
    }

    // Seed 4 realistic recent launches
    let lastLaunchedMs = 0;
    if (key === makeAppKey('com.whatsapp', 0)) lastLaunchedMs = now - 2 * 60_000;
    if (key === makeAppKey('com.waze', 0)) lastLaunchedMs = now - 14 * 60_000;
    if (key === makeAppKey('com.google.android.youtube', 0)) lastLaunchedMs = now - 38 * 60_000;
    if (key === makeAppKey('com.spotify.music', 0)) lastLaunchedMs = now - 65 * 60_000;

    configs[key] = {
      packageName: app.packageName,
      userSerialNumber: app.userSerialNumber,
      customLabel: null,
      isFavorite: favIdx !== -1,
      favoriteOrder: favIdx !== -1 ? favIdx : 100 + idx,
      folderId,
      dailyLimitMinutes: key === makeAppKey('com.google.android.youtube', 0) ? 45 : null,
      isMutedNotification: false,
      lastLaunchedMs,
    };
  });

  return configs;
}

export const INITIAL_SETTINGS: LauncherSettings = {
  language: 'en',
  clockFormat: '24h',
  themeMode: 'dark',
  batterySaverEnabled: false,
  accentColor: '#E53935',
  wallpaperId: 'obsidian_mesh',
  wallpaperDimAlpha: 0.75,
  showStatusBar: true,
  showScreenTimeBar: true,
  zenMode: false,
  focusModeActive: false,
  dailyBudgetMinutes: 150,
  awarenessQuestion: 'Does this move me forward right now?',
  activeModules: {
    focus: true,
    nutrition: true,
    wardrobe: true,
  },
  quietInboxKeywords: ['OTP', 'verification code', 'urgent', '2FA'],
  nightLockTime: '22:30',
  advancedSettings: {
    strictZeroBypass: false,
    localDnsVpnBlocker: true,
    healthConnectSync: false,
  },
  profileAppliedFromSetup: false,
  isDefaultLauncher: true,
  contactsPermissionGranted: true,
  leftCornerShortcutKey: makeAppKey('com.google.android.dialer', 0),
  rightCornerShortcutKey: makeAppKey('com.google.android.GoogleCamera', 0),
  swipeUpAction: 'app_drawer',
  swipeDownAction: 'notification_shade',
  hapticFeedback: true,
};

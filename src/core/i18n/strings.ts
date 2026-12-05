import type { LanguageCode } from '../model/types';

export interface RedlineStrings {
  appName: string;
  searchPlaceholder: string;
  searchAppsHint: string;
  swipeUpHint: string;
  recentApps: string;
  folders: string;
  allApps: string;
  redlineSettings: string;
  editFavorites: string;
  appearance: string;
  zenMode: string;
  zenModeDesc: string;
  workProfileBadge: string;
  pinToHome: string;
  unpinFromHome: string;
  favoritesFullNote: string;
  setRedlineLimit: string;
  redlineLimitStage2Note: string;
  dailyLimitLabel: string;
  minutesShort: string;
  noLimit: string;
  renameApp: string;
  renamePlaceholder: string;
  resetName: string;
  appInfo: string;
  uninstall: string;
  systemAppCannotUninstall: string;
  addToFolder: string;
  removeFromFolder: string;
  noFolder: string;
  save: string;
  cancel: string;
  close: string;
  delete: string;
  confirmUninstallTitle: string;
  confirmUninstallBody: string;
  calculatorTitle: string;
  tapToCopy: string;
  copied: string;
  contactsSection: string;
  appsSection: string;
  webSearchRow: (query: string) => string;
  layoutCorrectedHint: (converted: string) => string;
  noAutoLaunchNote: string;
  contactsPermissionBanner: string;
  grantPermission: string;
  defaultLauncherTitle: string;
  defaultLauncherActive: string;
  defaultLauncherInactive: string;
  setAsDefaultButton: string;
  roleHomeDialogTitle: string;
  roleHomeDialogBody: string;
  roleHomeConfirm: string;
  themeSection: string;
  themeDark: string;
  themeLight: string;
  themeSystem: string;
  amoledBatterySaver: string;
  amoledBatterySaverDesc: string;
  accentColor: string;
  languageLabel: string;
  wallpaperLabel: string;
  wallpaperDimLabel: string;
  statusBarLabel: string;
  statusBarDesc: string;
  screenTimeBarLabel: string;
  screenTimeBarDesc: string;
  screenTimePlaceholder: string;
  favoritesEditorTitle: string;
  favoritesCount: (count: number) => string;
  cornerShortcutsTitle: string;
  leadingCorner: string;
  trailingCorner: string;
  hiddenOption: string;
  foldersManagerTitle: string;
  createFolder: string;
  newFolderPlaceholder: string;
  emptyFolder: string;
  gesturesTitle: string;
  swipeUpLabel: string;
  swipeDownLabel: string;
  actionAppDrawer: string;
  actionSearch: string;
  actionNotificationShade: string;
  actionDisabled: string;
  hapticFeedbackLabel: string;
  hapticFeedbackDesc: string;
  permissionsTitle: string;
  contactsPermissionLabel: string;
  contactsPermissionDesc: string;
  granted: string;
  denied: string;
  notificationShadeTitle: string;
  noNotificationsStage1: string;
  quickWifi: string;
  quickBluetooth: string;
  quickBatterySaver: string;
  quickFlashlight: string;
  quickDnd: string;
  quickAirplane: string;
  launchedFeedback: (label: string) => string;
  callingFeedback: (name: string) => string;
  webSearchFeedback: (query: string) => string;
  clockLaunchFeedback: string;
  calendarLaunchFeedback: string;
  homeEmptyLongPressTitle: string;
  packageNameLabel: string;
  profileLabel: string;
  personalProfile: string;
  workProfile: string;
  versionLabel: string;
  workbenchTitle: string;
  workbenchSubtitle: string;
  deviceControls: string;
  quickSearchTests: string;
  databaseState: string;
  focusPhoneView: string;
  showInspector: string;
  triggerSwipeUp: string;
  triggerSwipeDown: string;
  triggerLongPress: string;
  triggerSystemBack: string;
  backOnHomeFeedback: string;
  clearSearch: string;
  noResultsTitle: string;
  noResultsSubtitle: string;
  moveUp: string;
  moveDown: string;
  removeFavorite: string;
  addFavorite: string;
  appMenuLabel: (label: string) => string;
}

export const STRINGS: Record<LanguageCode, RedlineStrings> = {
  he: {
    appName: 'Redline 2.0',
    searchPlaceholder: 'חיפוש אפליקציות, אנשי קשר, חישוב...',
    searchAppsHint: 'חיפוש...',
    swipeUpHint: 'החלק למעלה לכל האפליקציות',
    recentApps: 'אחרונים',
    folders: 'תיקיות',
    allApps: 'כל האפליקציות',
    redlineSettings: 'הגדרות Redline',
    editFavorites: 'עריכת מועדפים',
    appearance: 'עיצוב',
    zenMode: 'מצב זן',
    zenModeDesc: 'מסתיר את רשת המועדפים ומשאיר שעון, תאריך וחיפוש בלבד',
    workProfileBadge: 'עבודה',
    pinToHome: 'הצמד למסך הבית',
    unpinFromHome: 'הסר ממסך הבית',
    favoritesFullNote: 'הגעת למקסימום של 10 מועדפים',
    setRedlineLimit: 'הגדר מגבלת Redline',
    redlineLimitStage2Note: 'נשמר במסד הנתונים · אכיפה פעילה בשלב 2',
    dailyLimitLabel: 'מגבלה יומית (דקות)',
    minutesShort: 'דק׳',
    noLimit: 'ללא מגבלה',
    renameApp: 'שינוי שם אפליקציה',
    renamePlaceholder: 'שם מותאם אישית...',
    resetName: 'אפס לשם המקורי',
    appInfo: 'פרטי אפליקציה',
    uninstall: 'הסר התקנה',
    systemAppCannotUninstall: 'אפליקציית מערכת לא ניתנת להסרה',
    addToFolder: 'שיוך לתיקייה',
    removeFromFolder: 'הסר מתיקייה',
    noFolder: 'ללא תיקייה',
    save: 'שמור',
    cancel: 'ביטול',
    close: 'סגור',
    delete: 'מחק',
    confirmUninstallTitle: 'הסרת אפליקציה',
    confirmUninstallBody: 'האם להסיר את האפליקציה מהמכשיר?',
    calculatorTitle: 'מחשבון',
    tapToCopy: 'הקש להעתקה',
    copied: 'הועתק',
    contactsSection: 'אנשי קשר',
    appsSection: 'אפליקציות',
    webSearchRow: (q) => `חיפוש ברשת עבור "${q}"`,
    layoutCorrectedHint: (c) => `התאמת מקלדת: ${c}`,
    noAutoLaunchNote: 'נדרשת הקשה לפתיחה',
    contactsPermissionBanner: 'אפשר גישה לאנשי קשר לחיפוש מהיר',
    grantPermission: 'אפשר',
    defaultLauncherTitle: 'לאנצ׳ר ברירת מחדל',
    defaultLauncherActive: 'Redline 2.0 מוגדר כמסך הבית הראשי',
    defaultLauncherInactive: 'לא מוגדר כברירת מחדל',
    setAsDefaultButton: 'הגדר כברירת מחדל',
    roleHomeDialogTitle: 'הגדרת Redline 2.0 כמסך הבית?',
    roleHomeDialogBody: 'בקשת מערכת (RoleManager.ROLE_HOME) להחלפת מסך הבית ברירת המחדל ל-Redline 2.0.',
    roleHomeConfirm: 'הגדר כברירת מחדל',
    themeSection: 'ערכת נושא ותצוגה',
    themeDark: 'כהה',
    themeLight: 'בהיר',
    themeSystem: 'מערכת',
    amoledBatterySaver: 'חיסכון בסוללה AMOLED',
    amoledBatterySaverDesc: 'עוקף לשחור מוחלט (#000000) במצב כהה כשחיסכון בסוללה פעיל',
    accentColor: 'צבע הדגשה',
    languageLabel: 'שפה וכיוון ממשק',
    wallpaperLabel: 'רקע',
    wallpaperDimLabel: 'עמעום רקע',
    statusBarLabel: 'שורת מצב מערכת',
    statusBarDesc: 'הצג שעה, קליטה וסוללה בראש מסך הבית',
    screenTimeBarLabel: 'פס זמן מסך דק',
    screenTimeBarDesc: 'פס 2dp מתחת לתאריך (0% בשלב 1 עד חיבור נתונים בשלב 2)',
    screenTimePlaceholder: 'זמן מסך · שלב 2',
    favoritesEditorTitle: 'עריכת מועדפים',
    favoritesCount: (n) => `${n} / 10 מועדפים`,
    cornerShortcutsTitle: 'קיצורי דרך בפינות',
    leadingCorner: 'פינה ימנית',
    trailingCorner: 'פינה שמאלית',
    hiddenOption: 'מוסתר',
    foldersManagerTitle: 'תיקיות מותאמות',
    createFolder: 'צור תיקייה',
    newFolderPlaceholder: 'שם תיקייה חדשה...',
    emptyFolder: 'תיקייה ריקה',
    gesturesTitle: 'מחוות מסך הבית',
    swipeUpLabel: 'החלקה למעלה',
    swipeDownLabel: 'החלקה למטה',
    actionAppDrawer: 'מגירת אפליקציות',
    actionSearch: 'חיפוש אוניברסלי',
    actionNotificationShade: 'וילון התראות',
    actionDisabled: 'כבוי',
    hapticFeedbackLabel: 'רטט במעבר אותיות',
    hapticFeedbackDesc: 'משוב הפטי עדין בגלילה מהירה א–ת / A–Z',
    permissionsTitle: 'הרשאות מערכת',
    contactsPermissionLabel: 'קריאת אנשי קשר',
    contactsPermissionDesc: 'נדרש להצגת אנשי קשר בחיפוש האוניברסלי',
    granted: 'מאושר',
    denied: 'כבוי',
    notificationShadeTitle: 'התראות ומעברים מהירים',
    noNotificationsStage1: 'אין התראות · ניהול התראות מורחב זמין בשלב 3',
    quickWifi: 'Wi-Fi',
    quickBluetooth: 'Bluetooth',
    quickBatterySaver: 'חיסכון בסוללה',
    quickFlashlight: 'פנס',
    quickDnd: 'נא לא להפריע',
    quickAirplane: 'מצב טיסה',
    launchedFeedback: (label) => `נפתח: ${label}`,
    callingFeedback: (name) => `חיוג אל ${name}`,
    webSearchFeedback: (q) => `חיפוש בדפדפן: ${q}`,
    clockLaunchFeedback: 'נפתח: שעון והתראות',
    calendarLaunchFeedback: 'נפתח: יומן',
    homeEmptyLongPressTitle: 'התאמת מסך הבית',
    packageNameLabel: 'חבילה',
    profileLabel: 'פרופיל',
    personalProfile: 'אישי',
    workProfile: 'פרופיל עבודה',
    versionLabel: 'גרסה',
    workbenchTitle: 'Redline 2.0',
    workbenchSubtitle: 'שלב 1 · ליבת לאנצ׳ר, מסך בית, מגירת אפליקציות וחיפוש חכם',
    deviceControls: 'מצב מערכת ומחוות',
    quickSearchTests: 'בדיקות חיפוש מהירות',
    databaseState: 'מסד נתונים מקומי',
    focusPhoneView: 'תצוגת מכשיר בלבד',
    showInspector: 'הצג לוח בקרה',
    triggerSwipeUp: 'החלקה למעלה',
    triggerSwipeDown: 'וילון התראות',
    triggerLongPress: 'לחיצה ארוכה',
    triggerSystemBack: 'כפתור חזור',
    backOnHomeFeedback: 'במסך הבית · לחיצת חזור מטופלת ללא יציאה',
    clearSearch: 'נקה חיפוש',
    noResultsTitle: 'לא נמצאו תוצאות מקומיות',
    noResultsSubtitle: 'ניתן לבצע חיפוש ישיר ברשת למטה',
    moveUp: 'הזז למעלה',
    moveDown: 'הזז למטה',
    removeFavorite: 'הסר ממועדפים',
    addFavorite: 'הוסף למועדפים',
    appMenuLabel: (label) => `אפשרויות עבור ${label}`,
  },
  en: {
    appName: 'Redline 2.0',
    searchPlaceholder: 'Search apps, contacts, or calculate...',
    searchAppsHint: 'Search...',
    swipeUpHint: 'Swipe up for all apps',
    recentApps: 'Recent',
    folders: 'Folders',
    allApps: 'All Apps',
    redlineSettings: 'Redline Settings',
    editFavorites: 'Edit Favorites',
    appearance: 'Appearance',
    zenMode: 'Zen Mode',
    zenModeDesc: 'Hides the Favorites Grid, leaving only Clock, Date, and Search',
    workProfileBadge: 'Work',
    pinToHome: 'Pin to Home',
    unpinFromHome: 'Unpin from Home',
    favoritesFullNote: 'Maximum 10 favorites reached',
    setRedlineLimit: 'Set Redline Limit',
    redlineLimitStage2Note: 'Saved to database · Active enforcement in Stage 2',
    dailyLimitLabel: 'Daily limit (minutes)',
    minutesShort: 'min',
    noLimit: 'No limit',
    renameApp: 'Rename App',
    renamePlaceholder: 'Custom display label...',
    resetName: 'Reset to default name',
    appInfo: 'App Info',
    uninstall: 'Uninstall',
    systemAppCannotUninstall: 'System apps cannot be uninstalled',
    addToFolder: 'Assign to Folder',
    removeFromFolder: 'Remove from Folder',
    noFolder: 'No folder',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    delete: 'Delete',
    confirmUninstallTitle: 'Uninstall App',
    confirmUninstallBody: 'Remove this app from the device?',
    calculatorTitle: 'Calculator',
    tapToCopy: 'Tap to copy',
    copied: 'Copied',
    contactsSection: 'Contacts',
    appsSection: 'Apps',
    webSearchRow: (q) => `Search the web for "${q}"`,
    layoutCorrectedHint: (c) => `Keyboard layout: ${c}`,
    noAutoLaunchNote: 'Tap to launch',
    contactsPermissionBanner: 'Allow contacts access for instant contact search',
    grantPermission: 'Allow',
    defaultLauncherTitle: 'Default Launcher',
    defaultLauncherActive: 'Redline 2.0 is set as your default Home app',
    defaultLauncherInactive: 'Not set as default Home app',
    setAsDefaultButton: 'Set as Default',
    roleHomeDialogTitle: 'Set Redline 2.0 as default Home?',
    roleHomeDialogBody: 'System role prompt (RoleManager.ROLE_HOME) to register Redline 2.0 as the default Android launcher.',
    roleHomeConfirm: 'Set as Default',
    themeSection: 'Theme & Display',
    themeDark: 'Dark',
    themeLight: 'Light',
    themeSystem: 'System',
    amoledBatterySaver: 'AMOLED Battery Saver',
    amoledBatterySaverDesc: 'Forces pure #000000 background in dark mode when Battery Saver is active',
    accentColor: 'Accent Color',
    languageLabel: 'Language & Direction',
    wallpaperLabel: 'Wallpaper',
    wallpaperDimLabel: 'Wallpaper Dim',
    statusBarLabel: 'System Status Bar',
    statusBarDesc: 'Show clock, signal, and battery at top of Home Screen',
    screenTimeBarLabel: 'Thin Screen-Time Bar',
    screenTimeBarDesc: '2dp bar below Date (0% placeholder in Stage 1 until Stage 2 live usage)',
    screenTimePlaceholder: 'Screen time · Stage 2',
    favoritesEditorTitle: 'Edit Favorites',
    favoritesCount: (n) => `${n} / 10 Favorites`,
    cornerShortcutsTitle: 'Corner Shortcuts',
    leadingCorner: 'Left Corner',
    trailingCorner: 'Right Corner',
    hiddenOption: 'Hidden',
    foldersManagerTitle: 'Custom Folders',
    createFolder: 'Create Folder',
    newFolderPlaceholder: 'New folder name...',
    emptyFolder: 'Empty folder',
    gesturesTitle: 'Home Gestures',
    swipeUpLabel: 'Swipe Up',
    swipeDownLabel: 'Swipe Down',
    actionAppDrawer: 'App Drawer',
    actionSearch: 'Universal Search',
    actionNotificationShade: 'Notification Shade',
    actionDisabled: 'Disabled',
    hapticFeedbackLabel: 'Fast Index Haptics',
    hapticFeedbackDesc: 'Subtle haptic pulse when scrubbing the A–Z fast index',
    permissionsTitle: 'System Permissions',
    contactsPermissionLabel: 'Read Contacts',
    contactsPermissionDesc: 'Required to match contacts inside Universal Search',
    granted: 'Granted',
    denied: 'Off',
    notificationShadeTitle: 'Quick Settings & Shade',
    noNotificationsStage1: 'No notifications · Listener integration reserved for Stage 3',
    quickWifi: 'Wi-Fi',
    quickBluetooth: 'Bluetooth',
    quickBatterySaver: 'Battery Saver',
    quickFlashlight: 'Flashlight',
    quickDnd: 'Do Not Disturb',
    quickAirplane: 'Airplane Mode',
    launchedFeedback: (label) => `Launched ${label}`,
    callingFeedback: (name) => `Dialing ${name}`,
    webSearchFeedback: (q) => `Web search: ${q}`,
    clockLaunchFeedback: 'Opened Clock & Alarms',
    calendarLaunchFeedback: 'Opened Calendar',
    homeEmptyLongPressTitle: 'Customize Home',
    packageNameLabel: 'Package',
    profileLabel: 'Profile',
    personalProfile: 'Personal',
    workProfile: 'Work Profile',
    versionLabel: 'Version',
    workbenchTitle: 'Redline 2.0',
    workbenchSubtitle: 'Stage 1 · Default Launcher Core, Home Screen, App Drawer & Smart Search',
    deviceControls: 'System State & Gestures',
    quickSearchTests: 'Quick Search Checks',
    databaseState: 'Local Database',
    focusPhoneView: 'Focus Device Only',
    showInspector: 'Show Controls',
    triggerSwipeUp: 'Swipe Up',
    triggerSwipeDown: 'Notification Shade',
    triggerLongPress: 'Long Press Home',
    triggerSystemBack: 'System Back',
    backOnHomeFeedback: 'Already on Home · Back handled cleanly without exit',
    clearSearch: 'Clear search',
    noResultsTitle: 'No local matches',
    noResultsSubtitle: 'Search the web directly below',
    moveUp: 'Move up',
    moveDown: 'Move down',
    removeFavorite: 'Remove favorite',
    addFavorite: 'Add favorite',
    appMenuLabel: (label) => `Actions for ${label}`,
  },
};

import { useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Flame,
  FolderPlus,
  GlobeLock,
  Hand,
  Home,
  KeyRound,
  Lock,
  Palette,
  Plus,
  Shield,
  ShieldCheck,
  Shirt,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ACCENT_PRESETS,
  WALLPAPER_PRESETS,
  type ResolvedThemeTokens,
} from '../../core/designsystem/theme';
import type { RedlineStrings } from '../../core/i18n/strings';
import type {
  FolderEntity,
  LauncherSettings,
  ResolvedApp,
  SettingsSection,
  SwipeDownAction,
  SwipeUpAction,
  ThemeMode,
} from '../../core/model/types';
import { AppIcon } from '../../components/AppIcon';

interface RedlineSettingsScreenProps {
  section: SettingsSection;
  onSectionChange: (section: SettingsSection) => void;
  settings: LauncherSettings;
  tokens: ResolvedThemeTokens;
  strings: RedlineStrings;
  apps: ResolvedApp[];
  favorites: ResolvedApp[];
  folders: FolderEntity[];
  onUpdateSettings: (patch: Partial<LauncherSettings>) => void;
  onToggleFavorite: (appKey: string) => boolean;
  onReorderFavorite: (appKey: string, direction: 'up' | 'down') => void;
  onCreateFolder: (name: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onToggleModule?: (mod: 'nutrition' | 'wardrobe') => void;
  onExportProfileJson?: () => void;
  onImportProfileJson?: (rawJson: string) => boolean;
  onClose: () => void;
}

export function RedlineSettingsScreen({
  section,
  onSectionChange,
  settings,
  tokens,
  strings,
  apps,
  favorites,
  folders,
  onUpdateSettings,
  onToggleFavorite,
  onReorderFavorite,
  onCreateFolder,
  onDeleteFolder,
  onToggleModule,
  onExportProfileJson,
  onImportProfileJson,
  onClose,
}: RedlineSettingsScreenProps) {
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [favLimitMsg, setFavLimitMsg] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [newKeyword, setNewKeyword] = useState('');
  const [importStatus, setImportStatus] = useState<'idle' | 'ok' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isRtl = settings.language === 'he';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const ForwardChevron = isRtl ? ChevronLeft : ChevronRight;

  const handleHeaderBack = () => {
    if (section !== 'overview') {
      onSectionChange('overview');
    } else {
      onClose();
    }
  };

  const sectionTitleMap: Record<SettingsSection, string> = {
    overview: strings.redlineSettings,
    appearance: strings.appearance,
    favorites: strings.favoritesEditorTitle,
    folders: strings.foldersManagerTitle,
    gestures: strings.gesturesTitle,
  };

  const nonFavoriteApps = apps.filter((a) => !a.config.isFavorite);

  return (
    <div
      data-testid="settings-screen"
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={{
        backgroundColor: tokens.canvasBg,
        color: tokens.textPrimary,
      }}
    >
      {/* Top Bar */}
      <div
        className="flex h-14 shrink-0 items-center justify-between px-3"
        style={{ borderBottom: `1px solid ${tokens.borderSubtle}` }}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleHeaderBack}
            aria-label={strings.close}
            className="flex h-11 w-11 items-center justify-center rounded-xl transition-colors"
            style={{ color: tokens.textPrimary }}
          >
            <BackIcon size={20} strokeWidth={1.85} />
          </button>
          <h2 className="text-[16px] font-semibold tracking-tight">
            {sectionTitleMap[section]}
          </h2>
        </div>

        {section !== 'overview' && (
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.close}
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ color: tokens.textSecondary }}
          >
            <X size={18} strokeWidth={1.85} />
          </button>
        )}
      </div>

      {/* Scrollable Content */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-10 pt-4">
        {section === 'overview' && (
          <div className="flex flex-col gap-5">
            {/* ==================== TIER 1: BASIC SETTINGS (ALWAYS VISIBLE) ==================== */}
            <div className="flex flex-col gap-3" data-testid="settings-basic-tier">
              <div className="px-1 text-[11px] font-semibold tracking-wider" style={{ color: tokens.textMuted }}>
                {isRtl ? 'הגדרות בסיסיות (לכולם)' : 'BASIC SETTINGS (EVERYONE)'}
              </div>

              {/* 1. Active Modules Card (Focus locked ON; Fuel & Wardrobe ON/OFF anytime) */}
              <div
                data-testid="settings-active-modules"
                className="flex flex-col gap-2 rounded-2xl p-3.5"
                style={{
                  backgroundColor: tokens.surfaceBg,
                  border: `1px solid ${tokens.borderSubtle}`,
                }}
              >
                <div className="text-[12px] font-semibold">
                  {isRtl ? 'מודולים פעילים ב-Redline' : 'Active Redline Modules'}
                </div>

                {/* Focus Core (Locked ON) */}
                <div
                  className="flex items-center justify-between gap-2 rounded-xl px-3 py-2"
                  style={{ backgroundColor: tokens.surfaceElevated }}
                >
                  <span className="flex items-center gap-2 text-[12px] font-medium">
                    <Shield size={14} style={{ color: tokens.accentColor }} aria-hidden="true" />
                    <span>{isRtl ? 'זמן מסך וגבולות (ליבה)' : 'Focus & Redline (Core)'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px]" style={{ color: tokens.textMuted }}>
                    <Lock size={10} aria-hidden="true" />
                    <span>{isRtl ? 'פעיל תמיד' : 'Always ON'}</span>
                  </span>
                </div>

                {/* Fuel Toggle */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.activeModules.nutrition}
                  data-testid="settings-toggle-fuel"
                  onClick={() => {
                    if (onToggleModule) {
                      onToggleModule('nutrition');
                    } else {
                      onUpdateSettings({
                        activeModules: {
                          ...settings.activeModules,
                          nutrition: !settings.activeModules.nutrition,
                        },
                      });
                    }
                  }}
                  className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-start"
                  style={{ backgroundColor: tokens.surfaceElevated }}
                >
                  <span className="flex items-center gap-2 text-[12px] font-medium">
                    <Flame size={14} style={{ color: tokens.accentColor }} aria-hidden="true" />
                    <span>{isRtl ? 'תזונה וקלוריות (Fuel)' : 'Fuel & Calories'}</span>
                  </span>
                  <span
                    className="font-mono-clock text-[11px] font-semibold"
                    style={{
                      color: settings.activeModules.nutrition ? tokens.accentColor : tokens.textMuted,
                    }}
                  >
                    {settings.activeModules.nutrition
                      ? isRtl
                        ? 'פעיל'
                        : 'ON'
                      : isRtl
                        ? 'כבוי'
                        : 'OFF'}
                  </span>
                </button>

                {/* Wardrobe Toggle */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.activeModules.wardrobe}
                  data-testid="settings-toggle-wardrobe"
                  onClick={() => {
                    if (onToggleModule) {
                      onToggleModule('wardrobe');
                    } else {
                      onUpdateSettings({
                        activeModules: {
                          ...settings.activeModules,
                          wardrobe: !settings.activeModules.wardrobe,
                        },
                      });
                    }
                  }}
                  className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-start"
                  style={{ backgroundColor: tokens.surfaceElevated }}
                >
                  <span className="flex items-center gap-2 text-[12px] font-medium">
                    <Shirt size={14} style={{ color: tokens.textSecondary }} aria-hidden="true" />
                    <span>{isRtl ? 'ארון בגדים וסטייל (Wardrobe)' : 'Wardrobe & Outfits'}</span>
                  </span>
                  <span
                    className="font-mono-clock text-[11px] font-semibold"
                    style={{
                      color: settings.activeModules.wardrobe ? tokens.accentColor : tokens.textMuted,
                    }}
                  >
                    {settings.activeModules.wardrobe
                      ? isRtl
                        ? 'פעיל'
                        : 'ON'
                      : isRtl
                        ? 'כבוי'
                        : 'OFF'}
                  </span>
                </button>
              </div>

              {/* 2. Daily Budget, Schedule & Quiet Inbox Keywords */}
              <div
                data-testid="settings-budget-keywords"
                className="flex flex-col gap-3 rounded-2xl p-3.5"
                style={{
                  backgroundColor: tokens.surfaceBg,
                  border: `1px solid ${tokens.borderSubtle}`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="settings-budget-range" className="text-[12px] font-semibold">
                    {isRtl ? 'תקציב מסך יומי וחסימת לילה' : 'Daily Budget & Night Schedule'}
                  </label>
                  <span dir="ltr" className="font-mono-clock text-[12px] font-semibold">
                    {settings.dailyBudgetMinutes}m · {settings.nightLockTime}
                  </span>
                </div>
                <input
                  id="settings-budget-range"
                  type="range"
                  min={60}
                  max={300}
                  step={15}
                  value={settings.dailyBudgetMinutes}
                  onChange={(e) =>
                    onUpdateSettings({ dailyBudgetMinutes: Number(e.target.value) })
                  }
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full"
                  style={{
                    accentColor: tokens.accentColor,
                    backgroundColor: tokens.surfaceElevated,
                  }}
                />

                {/* Quiet Inbox Keyword Bypass */}
                <div className="border-t pt-2.5" style={{ borderColor: tokens.borderSubtle }}>
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium" style={{ color: tokens.textSecondary }}>
                    <KeyRound size={12} style={{ color: tokens.accentColor }} aria-hidden="true" />
                    <span>
                      {isRtl
                        ? 'מילות מפתח לעקיפת התיבה השקטה'
                        : 'Quiet Inbox Bypass Keywords'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {settings.quietInboxKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px]"
                        style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textPrimary }}
                      >
                        <span>{kw}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSettings({
                              quietInboxKeywords: settings.quietInboxKeywords.filter((k) => k !== kw),
                            })
                          }
                          aria-label={`${strings.delete} ${kw}`}
                          className="opacity-70 hover:opacity-100"
                        >
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <form
                    className="mt-2 flex items-center gap-1.5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const cleaned = newKeyword.trim();
                      if (!cleaned || settings.quietInboxKeywords.includes(cleaned)) return;
                      onUpdateSettings({
                        quietInboxKeywords: [...settings.quietInboxKeywords, cleaned],
                      });
                      setNewKeyword('');
                    }}
                  >
                    <input
                      type="text"
                      value={newKeyword}
                      onChange={(e) => setNewKeyword(e.target.value)}
                      placeholder={isRtl ? 'הוסף מילת מפתח...' : 'Add keyword...'}
                      aria-label={isRtl ? 'הוסף מילת מפתח לתיבה השקטה' : 'Add Quiet Inbox keyword'}
                      className="h-8 flex-1 rounded-lg px-2.5 text-[12px] outline-none"
                      style={{
                        backgroundColor: tokens.surfaceElevated,
                        color: tokens.textPrimary,
                      }}
                    />
                    <button
                      type="submit"
                      className="flex h-8 items-center justify-center rounded-lg px-2.5 text-[11px] font-semibold"
                      style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textPrimary }}
                    >
                      <Plus size={12} />
                    </button>
                  </form>
                </div>
              </div>

              {/* 3. Appearance (Theme / AMOLED / Wallpaper Dim / Language), Favorites, Folders, Gestures */}
              <div className="flex flex-col gap-2">
                <SettingsNavRow
                  icon={Palette}
                  title={strings.appearance}
                  subtitle={`${
                    settings.themeMode === 'dark'
                      ? strings.themeDark
                      : settings.themeMode === 'light'
                        ? strings.themeLight
                        : strings.themeSystem
                  } · ${settings.batterySaverEnabled ? 'AMOLED · ' : ''}${
                    settings.language === 'he' ? 'עברית' : 'English'
                  }`}
                  tokens={tokens}
                  ForwardChevron={ForwardChevron}
                  onClick={() => onSectionChange('appearance')}
                />

                <SettingsNavRow
                  icon={Star}
                  title={strings.favoritesEditorTitle}
                  subtitle={strings.favoritesCount(favorites.length)}
                  tokens={tokens}
                  ForwardChevron={ForwardChevron}
                  onClick={() => onSectionChange('favorites')}
                />

                <SettingsNavRow
                  icon={FolderPlus}
                  title={strings.foldersManagerTitle}
                  subtitle={`${folders.length} ${strings.folders}`}
                  tokens={tokens}
                  ForwardChevron={ForwardChevron}
                  onClick={() => onSectionChange('folders')}
                />

                <SettingsNavRow
                  icon={Hand}
                  title={strings.gesturesTitle}
                  subtitle={`${strings.swipeUpLabel} · ${strings.swipeDownLabel}`}
                  tokens={tokens}
                  ForwardChevron={ForwardChevron}
                  onClick={() => onSectionChange('gestures')}
                />
              </div>

              {/* 4. Export / Import Profile JSON Backup */}
              <div
                data-testid="settings-json-backup"
                className="flex flex-col gap-2.5 rounded-2xl p-3.5"
                style={{
                  backgroundColor: tokens.surfaceBg,
                  border: `1px solid ${tokens.borderSubtle}`,
                }}
              >
                <div>
                  <div className="text-[12px] font-semibold">
                    {isRtl ? 'גיבוי ושחזור פרופיל (JSON)' : 'Profile Backup & Restore (JSON)'}
                  </div>
                  <div className="mt-0.5 text-[11px]" style={{ color: tokens.textSecondary }}>
                    {isRtl
                      ? 'שמור או ייבא הגדרות כדי לא לאבד מידע בעדכוני APK.'
                      : 'Export or import settings so you never lose data across APK updates.'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="settings-export-json-btn"
                    onClick={onExportProfileJson}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl text-[12px] font-medium"
                    style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textPrimary }}
                  >
                    <Download size={13} aria-hidden="true" />
                    <span>{isRtl ? 'ייצא JSON' : 'Export JSON'}</span>
                  </button>

                  <button
                    type="button"
                    data-testid="settings-import-json-btn"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl text-[12px] font-medium"
                    style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textPrimary }}
                  >
                    <Upload size={13} aria-hidden="true" />
                    <span>{isRtl ? 'ייבא JSON' : 'Import JSON'}</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file || !onImportProfileJson) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        const ok = onImportProfileJson(String(reader.result ?? ''));
                        setImportStatus(ok ? 'ok' : 'error');
                      };
                      reader.readAsText(file);
                      e.target.value = '';
                    }}
                  />
                </div>

                {importStatus !== 'idle' && (
                  <div
                    className="text-[11px]"
                    style={{
                      color: importStatus === 'ok' ? '#34D399' : tokens.accentColor,
                    }}
                  >
                    {importStatus === 'ok'
                      ? isRtl
                        ? 'הפרופיל שוחזר בהצלחה.'
                        : 'Profile restored successfully.'
                      : isRtl
                        ? 'קובץ JSON לא תקין.'
                        : 'Invalid JSON backup file.'}
                  </div>
                )}
              </div>

              {/* Default Launcher RoleManager.ROLE_HOME Card */}
              <div
                className="rounded-2xl p-3.5"
                style={{
                  backgroundColor: tokens.surfaceBg,
                  border: `1px solid ${tokens.borderSubtle}`,
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: settings.isDefaultLauncher
                          ? tokens.surfaceElevated
                          : `${tokens.accentColor}20`,
                        color: settings.isDefaultLauncher
                          ? tokens.textPrimary
                          : tokens.accentColor,
                      }}
                    >
                      <Home size={15} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-[13px] font-semibold">
                        {strings.defaultLauncherTitle}
                      </div>
                      <div className="text-[11px]" style={{ color: tokens.textSecondary }}>
                        {settings.isDefaultLauncher
                          ? strings.defaultLauncherActive
                          : strings.defaultLauncherInactive}
                      </div>
                    </div>
                  </div>

                  {settings.isDefaultLauncher ? (
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ isDefaultLauncher: false })}
                      className="min-h-[34px] shrink-0 rounded-xl px-2.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: tokens.surfaceElevated,
                        color: tokens.textSecondary,
                      }}
                    >
                      {strings.granted}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setRoleDialogOpen(true)}
                      className="min-h-[34px] shrink-0 rounded-xl px-3 text-[11px] font-semibold text-white"
                      style={{ backgroundColor: tokens.accentColor }}
                    >
                      {strings.setAsDefaultButton}
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Home Toggles */}
              <div className="flex flex-col gap-2">
                <ToggleRow
                  label={strings.zenMode}
                  description={strings.zenModeDesc}
                  checked={settings.zenMode}
                  tokens={tokens}
                  onToggle={() => onUpdateSettings({ zenMode: !settings.zenMode })}
                />

                <ToggleRow
                  label={strings.screenTimeBarLabel}
                  description={strings.screenTimeBarDesc}
                  checked={settings.showScreenTimeBar}
                  tokens={tokens}
                  onToggle={() =>
                    onUpdateSettings({
                      showScreenTimeBar: !settings.showScreenTimeBar,
                    })
                  }
                />

                <ToggleRow
                  icon={ShieldCheck}
                  label={strings.contactsPermissionLabel}
                  description={strings.contactsPermissionDesc}
                  checked={settings.contactsPermissionGranted}
                  tokens={tokens}
                  onToggle={() =>
                    onUpdateSettings({
                      contactsPermissionGranted: !settings.contactsPermissionGranted,
                    })
                  }
                />
              </div>
            </div>

            {/* ==================== TIER 2: ADVANCED (COLLAPSIBLE REDLINE PRO) ==================== */}
            <section
              data-testid="settings-advanced-tier"
              className="overflow-hidden rounded-2xl"
              style={{
                backgroundColor: tokens.surfaceBg,
                border: `1px solid ${tokens.borderSubtle}`,
              }}
            >
              <button
                type="button"
                data-testid="settings-advanced-toggle"
                aria-expanded={advancedOpen}
                onClick={() => setAdvancedOpen((v) => !v)}
                className="flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3 text-start"
              >
                <div>
                  <div className="text-[13px] font-semibold">
                    {isRtl ? 'מתקדם · Redline Pro' : 'Advanced · Redline Pro'}
                  </div>
                  <div className="text-[11px]" style={{ color: tokens.textSecondary }}>
                    {isRtl
                      ? 'נעילת Zero-Bypass, חוסם DNS VPN, Health Connect ותובנות שבועיות'
                      : 'Zero-Bypass lock, Local DNS VPN, Health Connect & weekly patterns'}
                  </div>
                </div>
                {advancedOpen ? (
                  <ChevronUp size={17} style={{ color: tokens.textMuted }} aria-hidden="true" />
                ) : (
                  <ChevronDown size={17} style={{ color: tokens.textMuted }} aria-hidden="true" />
                )}
              </button>

              {advancedOpen && (
                <div
                  data-testid="settings-advanced-panel"
                  className="flex flex-col gap-2.5 border-t px-3 pb-3.5 pt-3"
                  style={{ borderColor: tokens.borderSubtle }}
                >
                  <ToggleRow
                    icon={Lock}
                    label={
                      isRtl
                        ? 'מצב Zero-Bypass קשיח'
                        : 'Strict Zero-Bypass Mode'
                    }
                    description={
                      isRtl
                        ? 'נעילה ביומטרית/PIN להגדרות Redline + מניעת הסרה או Force-Stop.'
                        : 'Biometric/PIN lock for Redline settings + block uninstall & force-stop.'
                    }
                    checked={settings.advancedSettings.strictZeroBypass}
                    tokens={tokens}
                    onToggle={() =>
                      onUpdateSettings({
                        advancedSettings: {
                          ...settings.advancedSettings,
                          strictZeroBypass: !settings.advancedSettings.strictZeroBypass,
                        },
                      })
                    }
                  />

                  <ToggleRow
                    icon={GlobeLock}
                    label={
                      isRtl
                        ? 'חוסם אתרים מקומי (Local DNS VPN)'
                        : 'Local DNS VPN Website Blocker'
                    }
                    description={
                      isRtl
                        ? 'חוסם מקומית על המכשיר אתרים מסיחים בכל הדפדפנים וב-WebViews בתוך אפליקציות.'
                        : 'Blocks distracting domains locally across all browsers and in-app WebViews.'
                    }
                    checked={settings.advancedSettings.localDnsVpnBlocker}
                    tokens={tokens}
                    onToggle={() =>
                      onUpdateSettings({
                        advancedSettings: {
                          ...settings.advancedSettings,
                          localDnsVpnBlocker: !settings.advancedSettings.localDnsVpnBlocker,
                        },
                      })
                    }
                  />

                  <ToggleRow
                    icon={Activity}
                    label={
                      isRtl
                        ? 'סנכרון Health Connect / שעון חכם (תצוגה)'
                        : 'Health Connect / Smartwatch Sync (Preview)'
                    }
                    description={
                      isRtl
                        ? 'מזהה אוטומטית ימי אימון כדי לעדכן את יעד הקלוריות והחלבון.'
                        : 'Auto-detects workout days to adjust daily Fuel calorie & protein targets.'
                    }
                    checked={settings.advancedSettings.healthConnectSync}
                    tokens={tokens}
                    onToggle={() =>
                      onUpdateSettings({
                        advancedSettings: {
                          ...settings.advancedSettings,
                          healthConnectSync: !settings.advancedSettings.healthConnectSync,
                        },
                      })
                    }
                  />

                  {/* Weekly "נקודות תורפה" (Redline Pattern Insight) Preview Card */}
                  <div
                    data-testid="weekly-pattern-insight-card"
                    className="rounded-xl p-3"
                    style={{
                      backgroundColor: tokens.surfaceElevated,
                      border: `1px solid ${tokens.accentColor}40`,
                    }}
                  >
                    <div className="flex items-center gap-1.5 text-[12px] font-semibold">
                      <AlertTriangle
                        size={13}
                        style={{ color: tokens.accentColor }}
                        aria-hidden="true"
                      />
                      <span>
                        {isRtl
                          ? 'תובנת נקודות תורפה שבועית'
                          : 'Weekly Redline Pattern Insight'}
                      </span>
                    </div>
                    <p
                      className="mt-1.5 text-[11px] leading-relaxed"
                      style={{ color: tokens.textSecondary }}
                    >
                      {isRtl
                        ? 'שעת החריגה החזקה ביותר השבוע: 22:15 (YouTube ו-Instagram). הקדמת חסימת הלילה ל-22:00 צפויה לחסוך ~35 דק׳ ביום.'
                        : 'Peak breach hour this week: 22:15 (YouTube & Instagram). Shifting Night Lock to 22:00 can save ~35m/day.'}
                    </p>
                    <button
                      type="button"
                      data-testid="adjust-night-lock-btn"
                      onClick={() => onUpdateSettings({ nightLockTime: '22:00' })}
                      disabled={settings.nightLockTime === '22:00'}
                      className="mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[11px] font-semibold text-white transition-opacity disabled:opacity-55"
                      style={{ backgroundColor: tokens.accentColor }}
                    >
                      {settings.nightLockTime === '22:00'
                        ? isRtl
                          ? 'חסימת לילה עודכנה ל-22:00 ✓'
                          : 'Night Lock set to 22:00 ✓'
                        : isRtl
                          ? 'הקדם חסימת לילה ל-22:00 בלחיצה'
                          : 'Shift Night Lock to 22:00'}
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {section === 'appearance' && (
          <div className="flex flex-col gap-5">
            {/* Language & Direction (RTL / LTR) */}
            <div>
              <div className="mb-2 px-1 text-[12px] font-medium" style={{ color: tokens.textMuted }}>
                {strings.languageLabel}
              </div>
              <div
                className="grid grid-cols-2 gap-1.5 rounded-2xl p-1"
                style={{
                  backgroundColor: tokens.surfaceBg,
                  border: `1px solid ${tokens.borderSubtle}`,
                }}
              >
                {(
                  [
                    { code: 'en', label: 'English (LTR)' },
                    { code: 'he', label: isRtl ? 'עברית (RTL)' : 'Hebrew (RTL)' },
                  ] as const
                ).map((item) => {
                  const active = settings.language === item.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => onUpdateSettings({ language: item.code })}
                      className="min-h-[42px] rounded-xl text-[13px] font-medium transition-colors"
                      style={{
                        backgroundColor: active ? tokens.surfaceElevated : 'transparent',
                        color: active ? tokens.textPrimary : tokens.textSecondary,
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Theme Mode */}
            <div>
              <div className="mb-2 px-1 text-[12px] font-medium" style={{ color: tokens.textMuted }}>
                {strings.themeSection}
              </div>
              <div
                className="grid grid-cols-3 gap-1.5 rounded-2xl p-1"
                style={{
                  backgroundColor: tokens.surfaceBg,
                  border: `1px solid ${tokens.borderSubtle}`,
                }}
              >
                {(
                  [
                    { mode: 'dark' as ThemeMode, label: strings.themeDark },
                    { mode: 'light' as ThemeMode, label: strings.themeLight },
                    { mode: 'system' as ThemeMode, label: strings.themeSystem },
                  ]
                ).map((item) => {
                  const active = settings.themeMode === item.mode;
                  return (
                    <button
                      key={item.mode}
                      type="button"
                      onClick={() => onUpdateSettings({ themeMode: item.mode })}
                      className="min-h-[42px] rounded-xl text-[13px] font-medium transition-colors"
                      style={{
                        backgroundColor: active ? tokens.surfaceElevated : 'transparent',
                        color: active ? tokens.textPrimary : tokens.textSecondary,
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AMOLED Battery Saver Override */}
            <ToggleRow
              label={strings.amoledBatterySaver}
              description={strings.amoledBatterySaverDesc}
              checked={settings.batterySaverEnabled}
              tokens={tokens}
              onToggle={() =>
                onUpdateSettings({
                  batterySaverEnabled: !settings.batterySaverEnabled,
                })
              }
            />

            {/* Accent Color */}
            <div>
              <div className="mb-2 px-1 text-[12px] font-medium" style={{ color: tokens.textMuted }}>
                {strings.accentColor}
              </div>
              <div className="flex items-center gap-2.5 px-1">
                {ACCENT_PRESETS.map((preset) => {
                  const active = settings.accentColor.toLowerCase() === preset.hex.toLowerCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onUpdateSettings({ accentColor: preset.hex })}
                      aria-label={isRtl ? preset.labelHe : preset.labelEn}
                      className="flex h-11 w-11 items-center justify-center rounded-full transition-transform active:scale-95"
                      style={{
                        backgroundColor: preset.hex,
                        boxShadow: active
                          ? `0 0 0 2px ${tokens.canvasBg}, 0 0 0 4px ${preset.hex}`
                          : undefined,
                      }}
                    >
                      {active && (
                        <Check
                          size={16}
                          strokeWidth={2.5}
                          color={preset.id === 'mono' ? '#111318' : '#FFFFFF'}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wallpaper Presets */}
            <div>
              <div className="mb-2 px-1 text-[12px] font-medium" style={{ color: tokens.textMuted }}>
                {strings.wallpaperLabel}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {WALLPAPER_PRESETS.map((wp) => {
                  const active = settings.wallpaperId === wp.id;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => onUpdateSettings({ wallpaperId: wp.id })}
                      className="flex flex-col overflow-hidden rounded-2xl text-start transition-colors"
                      style={{
                        border: active
                          ? `2px solid ${tokens.accentColor}`
                          : `1px solid ${tokens.borderSubtle}`,
                        backgroundColor: tokens.surfaceBg,
                      }}
                    >
                      <div
                        className="h-14 w-full"
                        style={{
                          background: tokens.isDark ? wp.darkCss : wp.lightCss,
                        }}
                      />
                      <span className="px-3 py-2 text-[12px] font-medium">
                        {isRtl ? wp.labelHe : wp.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wallpaper Dim Overlay Slider (0% - 95%, default 75%) */}
            <div
              className="rounded-2xl p-4"
              style={{
                backgroundColor: tokens.surfaceBg,
                border: `1px solid ${tokens.borderSubtle}`,
              }}
            >
              <div className="mb-2.5 flex items-center justify-between">
                <label
                  htmlFor="wallpaper-dim-slider"
                  className="text-[13px] font-medium"
                >
                  {strings.wallpaperDimLabel}
                </label>
                <span className="font-mono-clock text-[12px]" style={{ color: tokens.textSecondary }}>
                  {Math.round(settings.wallpaperDimAlpha * 100)}%
                </span>
              </div>
              <input
                id="wallpaper-dim-slider"
                type="range"
                min={0}
                max={95}
                step={5}
                value={Math.round(settings.wallpaperDimAlpha * 100)}
                onChange={(e) =>
                  onUpdateSettings({ wallpaperDimAlpha: Number(e.target.value) / 100 })
                }
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full"
                style={{
                  accentColor: tokens.accentColor,
                  backgroundColor: tokens.surfaceElevated,
                }}
              />
            </div>
          </div>
        )}

        {section === 'favorites' && (
          <div className="flex flex-col gap-5">
            {/* Active Favorites with Up/Down Reordering */}
            <section>
              <div className="mb-2 flex items-center justify-between px-1">
                <h3 className="text-[12px] font-medium" style={{ color: tokens.textMuted }}>
                  {strings.favoritesCount(favorites.length)}
                </h3>
                {favLimitMsg && (
                  <span className="text-[11px]" style={{ color: tokens.accentColor }}>
                    {strings.favoritesFullNote}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                {favorites.map((app, index) => (
                  <div
                    key={app.appKey}
                    className="flex min-h-[48px] items-center justify-between rounded-xl px-3 py-1.5"
                    style={{
                      backgroundColor: tokens.surfaceBg,
                      border: `1px solid ${tokens.borderSubtle}`,
                    }}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <AppIcon
                        iconKey={app.iconKey}
                        size={16}
                        isWorkProfile={app.isWorkProfile}
                      />
                      <span className="truncate text-[14px] font-medium">
                        {app.displayLabel}
                      </span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => onReorderFavorite(app.appKey, 'up')}
                        aria-label={`${strings.moveUp} ${app.displayLabel}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg disabled:opacity-30"
                        style={{ color: tokens.textSecondary }}
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        disabled={index === favorites.length - 1}
                        onClick={() => onReorderFavorite(app.appKey, 'down')}
                        aria-label={`${strings.moveDown} ${app.displayLabel}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg disabled:opacity-30"
                        style={{ color: tokens.textSecondary }}
                      >
                        <ArrowDown size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFavLimitMsg(false);
                          onToggleFavorite(app.appKey);
                        }}
                        aria-label={`${strings.removeFavorite} ${app.displayLabel}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg"
                        style={{ color: tokens.accentColor }}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 2 Corner Shortcuts Config */}
            <section>
              <h3 className="mb-2 px-1 text-[12px] font-medium" style={{ color: tokens.textMuted }}>
                {strings.cornerShortcutsTitle}
              </h3>
              <div className="flex flex-col gap-2.5">
                <div
                  className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5"
                  style={{
                    backgroundColor: tokens.surfaceBg,
                    border: `1px solid ${tokens.borderSubtle}`,
                  }}
                >
                  <label htmlFor="leading-corner-select" className="text-[13px] font-medium">
                    {strings.leadingCorner}
                  </label>
                  <select
                    id="leading-corner-select"
                    value={settings.leftCornerShortcutKey ?? ''}
                    onChange={(e) =>
                      onUpdateSettings({
                        leftCornerShortcutKey: e.target.value || null,
                      })
                    }
                    className="h-9 rounded-lg px-2.5 text-[13px] outline-none"
                    style={{
                      backgroundColor: tokens.surfaceElevated,
                      color: tokens.textPrimary,
                    }}
                  >
                    <option value="">{strings.hiddenOption}</option>
                    {apps.map((a) => (
                      <option key={a.appKey} value={a.appKey}>
                        {a.displayLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <div
                  className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5"
                  style={{
                    backgroundColor: tokens.surfaceBg,
                    border: `1px solid ${tokens.borderSubtle}`,
                  }}
                >
                  <label htmlFor="trailing-corner-select" className="text-[13px] font-medium">
                    {strings.trailingCorner}
                  </label>
                  <select
                    id="trailing-corner-select"
                    value={settings.rightCornerShortcutKey ?? ''}
                    onChange={(e) =>
                      onUpdateSettings({
                        rightCornerShortcutKey: e.target.value || null,
                      })
                    }
                    className="h-9 rounded-lg px-2.5 text-[13px] outline-none"
                    style={{
                      backgroundColor: tokens.surfaceElevated,
                      color: tokens.textPrimary,
                    }}
                  >
                    <option value="">{strings.hiddenOption}</option>
                    {apps.map((a) => (
                      <option key={a.appKey} value={a.appKey}>
                        {a.displayLabel}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Add More Favorites */}
            <section>
              <h3 className="mb-2 px-1 text-[12px] font-medium" style={{ color: tokens.textMuted }}>
                {strings.allApps}
              </h3>
              <div className="flex flex-col gap-1">
                {nonFavoriteApps.map((app) => (
                  <button
                    key={app.appKey}
                    type="button"
                    onClick={() => {
                      const ok = onToggleFavorite(app.appKey);
                      setFavLimitMsg(!ok);
                    }}
                    className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-1.5 text-start"
                    style={{ backgroundColor: tokens.surfaceBg }}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <AppIcon
                        iconKey={app.iconKey}
                        size={15}
                        isWorkProfile={app.isWorkProfile}
                      />
                      <span className="truncate text-[13px]">{app.displayLabel}</span>
                    </span>
                    <Plus size={15} style={{ color: tokens.textSecondary }} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {section === 'folders' && (
          <div className="flex flex-col gap-4">
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newFolderName.trim()) return;
                onCreateFolder(newFolderName);
                setNewFolderName('');
              }}
            >
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder={strings.newFolderPlaceholder}
                aria-label={strings.newFolderPlaceholder}
                className="h-11 flex-1 rounded-xl px-3.5 text-[14px] outline-none"
                style={{
                  backgroundColor: tokens.surfaceBg,
                  border: `1px solid ${tokens.borderSubtle}`,
                  color: tokens.textPrimary,
                }}
              />
              <button
                type="submit"
                className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl px-4 text-[13px] font-semibold text-white"
                style={{ backgroundColor: tokens.accentColor }}
              >
                <Plus size={15} />
                <span>{strings.createFolder}</span>
              </button>
            </form>

            <div className="flex flex-col gap-2">
              {folders.map((folder) => {
                const count = apps.filter((a) => a.config.folderId === folder.id).length;
                return (
                  <div
                    key={folder.id}
                    className="flex min-h-[52px] items-center justify-between rounded-xl px-4 py-2"
                    style={{
                      backgroundColor: tokens.surfaceBg,
                      border: `1px solid ${tokens.borderSubtle}`,
                    }}
                  >
                    <div>
                      <div className="text-[14px] font-medium">{folder.name}</div>
                      <div className="font-mono-clock text-[11px]" style={{ color: tokens.textMuted }}>
                        {count} {strings.appsSection}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteFolder(folder.id)}
                      aria-label={`${strings.delete} ${folder.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ color: tokens.accentColor }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {section === 'gestures' && (
          <div className="flex flex-col gap-4">
            <div
              className="flex items-center justify-between gap-3 rounded-2xl p-4"
              style={{
                backgroundColor: tokens.surfaceBg,
                border: `1px solid ${tokens.borderSubtle}`,
              }}
            >
              <label htmlFor="swipe-up-select" className="text-[14px] font-medium">
                {strings.swipeUpLabel}
              </label>
              <select
                id="swipe-up-select"
                value={settings.swipeUpAction}
                onChange={(e) =>
                  onUpdateSettings({ swipeUpAction: e.target.value as SwipeUpAction })
                }
                className="h-10 rounded-xl px-3 text-[13px] outline-none"
                style={{
                  backgroundColor: tokens.surfaceElevated,
                  color: tokens.textPrimary,
                }}
              >
                <option value="app_drawer">{strings.actionAppDrawer}</option>
                <option value="search">{strings.actionSearch}</option>
                <option value="none">{strings.actionDisabled}</option>
              </select>
            </div>

            <div
              className="flex items-center justify-between gap-3 rounded-2xl p-4"
              style={{
                backgroundColor: tokens.surfaceBg,
                border: `1px solid ${tokens.borderSubtle}`,
              }}
            >
              <label htmlFor="swipe-down-select" className="text-[14px] font-medium">
                {strings.swipeDownLabel}
              </label>
              <select
                id="swipe-down-select"
                value={settings.swipeDownAction}
                onChange={(e) =>
                  onUpdateSettings({ swipeDownAction: e.target.value as SwipeDownAction })
                }
                className="h-10 rounded-xl px-3 text-[13px] outline-none"
                style={{
                  backgroundColor: tokens.surfaceElevated,
                  color: tokens.textPrimary,
                }}
              >
                <option value="notification_shade">{strings.actionNotificationShade}</option>
                <option value="none">{strings.actionDisabled}</option>
              </select>
            </div>

            <ToggleRow
              label={strings.hapticFeedbackLabel}
              description={strings.hapticFeedbackDesc}
              checked={settings.hapticFeedback}
              tokens={tokens}
              onToggle={() =>
                onUpdateSettings({ hapticFeedback: !settings.hapticFeedback })
              }
            />
          </div>
        )}
      </div>

      {/* RoleManager.ROLE_HOME Confirmation Sheet */}
      {roleDialogOpen && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/65 px-5 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={strings.roleHomeDialogTitle}
          onClick={() => setRoleDialogOpen(false)}
        >
          <div
            className="w-full max-w-[320px] rounded-3xl p-5 shadow-2xl"
            style={{
              backgroundColor: tokens.surfaceBg,
              border: `1px solid ${tokens.borderSubtle}`,
              color: tokens.textPrimary,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[16px] font-semibold">{strings.roleHomeDialogTitle}</h3>
            <p className="mt-2 text-[13px] leading-relaxed" style={{ color: tokens.textSecondary }}>
              {strings.roleHomeDialogBody}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRoleDialogOpen(false)}
                className="min-h-[40px] rounded-xl px-3.5 text-[13px] font-medium"
                style={{ backgroundColor: tokens.surfaceElevated }}
              >
                {strings.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateSettings({ isDefaultLauncher: true });
                  setRoleDialogOpen(false);
                }}
                className="min-h-[40px] rounded-xl px-4 text-[13px] font-semibold text-white"
                style={{ backgroundColor: tokens.accentColor }}
              >
                {strings.roleHomeConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface SettingsNavRowProps {
  icon: typeof Palette;
  title: string;
  subtitle: string;
  tokens: ResolvedThemeTokens;
  ForwardChevron: typeof ChevronLeft;
  onClick: () => void;
}

function SettingsNavRow({
  icon: Icon,
  title,
  subtitle,
  tokens,
  ForwardChevron,
  onClick,
}: SettingsNavRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-start transition-colors"
      style={{
        backgroundColor: tokens.surfaceBg,
        border: `1px solid ${tokens.borderSubtle}`,
      }}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textPrimary }}
        >
          <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[14px] font-medium">{title}</span>
          <span className="truncate text-[12px]" style={{ color: tokens.textSecondary }}>
            {subtitle}
          </span>
        </span>
      </span>
      <ForwardChevron size={17} style={{ color: tokens.textMuted }} aria-hidden="true" />
    </button>
  );
}

interface ToggleRowProps {
  icon?: typeof ShieldCheck;
  label: string;
  description: string;
  checked: boolean;
  tokens: ResolvedThemeTokens;
  onToggle: () => void;
}

function ToggleRow({
  icon: Icon,
  label,
  description,
  checked,
  tokens,
  onToggle,
}: ToggleRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-start transition-colors"
      style={{
        backgroundColor: tokens.surfaceBg,
        border: `1px solid ${tokens.borderSubtle}`,
      }}
    >
      <span className="flex min-w-0 items-start gap-3">
        {Icon && (
          <Icon
            size={17}
            strokeWidth={1.8}
            className="mt-0.5 shrink-0"
            style={{ color: tokens.textSecondary }}
            aria-hidden="true"
          />
        )}
        <span className="flex min-w-0 flex-col">
          <span className="text-[14px] font-medium">{label}</span>
          <span className="mt-0.5 text-[12px] leading-snug" style={{ color: tokens.textSecondary }}>
            {description}
          </span>
        </span>
      </span>

      <span
        className="relative flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors"
        style={{
          backgroundColor: checked ? tokens.accentColor : tokens.surfaceElevated,
        }}
        aria-hidden="true"
      >
        <span
          className="h-5 w-5 rounded-full bg-white shadow-xs transition-transform"
          style={{
            transform: checked ? 'translateX(0)' : undefined,
            marginInlineStart: checked ? 'auto' : '0',
          }}
        />
      </span>
    </button>
  );
}

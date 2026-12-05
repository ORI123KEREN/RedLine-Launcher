import {
  BatteryCharging,
  ChevronDown,
  ChevronUp,
  Clock,
  CornerUpLeft,
  EyeOff,
  Moon,
  MoreHorizontal,
  RotateCcw,
  Search,
  Sun,
} from 'lucide-react';
import type { ResolvedThemeTokens } from '../core/designsystem/theme';
import type { RedlineStrings } from '../core/i18n/strings';
import type { FolderEntity, LauncherSettings, ResolvedApp } from '../core/model/types';

interface WorkbenchPanelProps {
  settings: LauncherSettings;
  tokens: ResolvedThemeTokens;
  strings: RedlineStrings;
  favorites: ResolvedApp[];
  apps: ResolvedApp[];
  folders: FolderEntity[];
  onUpdateSettings: (patch: Partial<LauncherSettings>) => void;
  onQuickSearch: (query: string) => void;
  onTriggerSwipeUp: () => void;
  onTriggerSwipeDown: () => void;
  onTriggerLongPress: () => void;
  onTriggerBack: () => void;
  onResetAll: () => void;
}

const QUICK_SEARCH_CASES = [
  { query: 'טםואו', hintHe: 'YouTube (פריסת מקלדת)', hintEn: 'YouTube (layout)' },
  { query: "'שזק", hintHe: 'Waze (פריסת מקלדת)', hintEn: 'Waze (layout)' },
  { query: 'akuo', hintHe: 'שלום כהן (איש קשר)', hintEn: 'Shalom (inverse)' },
  { query: '(10+5)/3', hintHe: 'מחשבון = 5', hintEn: 'Calc = 5' },
  { query: '25*4', hintHe: 'מחשבון = 100', hintEn: 'Calc = 100' },
];

export function WorkbenchPanel({
  settings,
  tokens,
  strings,
  favorites,
  apps,
  folders,
  onUpdateSettings,
  onQuickSearch,
  onTriggerSwipeUp,
  onTriggerSwipeDown,
  onTriggerLongPress,
  onTriggerBack,
  onResetAll,
}: WorkbenchPanelProps) {
  const isHe = settings.language === 'he';
  const renamedApps = apps.filter((a) => Boolean(a.config.customLabel));
  const limitedApps = apps.filter((a) => a.config.dailyLimitMinutes !== null);

  return (
    <aside
      aria-label={strings.deviceControls}
      className="hidden lg:flex w-full max-w-[460px] flex-col gap-6 py-4"
      style={{ color: tokens.textPrimary }}
    >
      {/* Header */}
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[28px] font-bold tracking-tight leading-tight">
          {strings.workbenchTitle}
        </h1>
        <p className="text-[14px] leading-relaxed" style={{ color: tokens.textSecondary }}>
          {strings.workbenchSubtitle}
        </p>
      </div>

      {/* OS State & Hardware Controls */}
      <section
        className="flex flex-col gap-4 rounded-2xl p-5"
        style={{
          backgroundColor: tokens.surfaceBg,
          border: `1px solid ${tokens.borderSubtle}`,
        }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold" style={{ color: tokens.textSecondary }}>
            {strings.deviceControls}
          </h2>
          <button
            type="button"
            onClick={onResetAll}
            className="flex items-center gap-1.5 text-[12px] font-medium transition-opacity hover:opacity-80"
            style={{ color: tokens.textMuted }}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>{isHe ? 'איפוס נתונים' : 'Reset'}</span>
          </button>
        </div>

        {/* Clock format, Theme, AMOLED, Zen quick toggles */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ clockFormat: settings.clockFormat === '12h' ? '24h' : '12h' })
            }
            className="flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-[13px] font-medium transition-colors"
            style={{ backgroundColor: tokens.surfaceElevated }}
          >
            <span className="flex items-center gap-2">
              <Clock size={15} aria-hidden="true" />
              <span>{settings.clockFormat === '12h' ? 'Clock · 12h' : 'Clock · 24h'}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                themeMode: tokens.isDark ? 'light' : 'dark',
              })
            }
            className="flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-[13px] font-medium transition-colors"
            style={{ backgroundColor: tokens.surfaceElevated }}
          >
            <span className="flex items-center gap-2">
              {tokens.isDark ? (
                <Moon size={15} aria-hidden="true" />
              ) : (
                <Sun size={15} aria-hidden="true" />
              )}
              <span>{tokens.isDark ? strings.themeDark : strings.themeLight}</span>
            </span>
          </button>

          <button
            type="button"
            aria-pressed={settings.batterySaverEnabled}
            onClick={() =>
              onUpdateSettings({
                batterySaverEnabled: !settings.batterySaverEnabled,
              })
            }
            className="flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 text-[13px] font-medium transition-colors"
            style={{
              backgroundColor: settings.batterySaverEnabled
                ? tokens.accentColor
                : tokens.surfaceElevated,
              color: settings.batterySaverEnabled ? '#FFFFFF' : tokens.textPrimary,
            }}
          >
            <BatteryCharging size={15} className="shrink-0" aria-hidden="true" />
            <span dir="ltr" className="truncate font-mono-clock text-[12px]">
              AMOLED #000000
            </span>
          </button>

          <button
            type="button"
            aria-pressed={settings.zenMode}
            onClick={() => onUpdateSettings({ zenMode: !settings.zenMode })}
            className="flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 text-[13px] font-medium transition-colors"
            style={{
              backgroundColor: settings.zenMode
                ? `${tokens.accentColor}22`
                : tokens.surfaceElevated,
              color: settings.zenMode ? tokens.accentColor : tokens.textPrimary,
            }}
          >
            <EyeOff size={15} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{strings.zenMode}</span>
          </button>
        </div>

        {/* Gesture Triggers */}
        <div
          className="grid grid-cols-2 gap-2 pt-3"
          style={{ borderTop: `1px solid ${tokens.borderSubtle}` }}
        >
          <button
            type="button"
            onClick={onTriggerSwipeUp}
            className="flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-[12px] font-medium"
            style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textSecondary }}
          >
            <ChevronUp size={15} className="shrink-0" aria-hidden="true" />
            <span>{strings.triggerSwipeUp}</span>
          </button>

          <button
            type="button"
            onClick={onTriggerSwipeDown}
            className="flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-[12px] font-medium"
            style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textSecondary }}
          >
            <ChevronDown size={15} className="shrink-0" aria-hidden="true" />
            <span>{strings.triggerSwipeDown}</span>
          </button>

          <button
            type="button"
            onClick={onTriggerLongPress}
            className="flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-[12px] font-medium"
            style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textSecondary }}
          >
            <MoreHorizontal size={15} className="shrink-0" aria-hidden="true" />
            <span>{strings.triggerLongPress}</span>
          </button>

          <button
            type="button"
            onClick={onTriggerBack}
            className="flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-[12px] font-medium"
            style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textSecondary }}
          >
            <CornerUpLeft size={15} className="shrink-0" aria-hidden="true" />
            <span>{strings.triggerSystemBack}</span>
          </button>
        </div>
      </section>

      {/* Quick Search Engine Verification Chips */}
      <section
        className="flex flex-col gap-3 rounded-2xl p-5"
        style={{
          backgroundColor: tokens.surfaceBg,
          border: `1px solid ${tokens.borderSubtle}`,
        }}
      >
        <div className="flex items-center gap-2 text-[13px] font-semibold" style={{ color: tokens.textSecondary }}>
          <Search size={14} className="shrink-0" aria-hidden="true" />
          <h2>{strings.quickSearchTests}</h2>
        </div>

        <div className="flex flex-col gap-1.5">
          {QUICK_SEARCH_CASES.map((item) => (
            <button
              key={item.query}
              type="button"
              onClick={() => onQuickSearch(item.query)}
              className="flex min-h-[40px] items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-start transition-colors"
              style={{ backgroundColor: tokens.surfaceElevated }}
            >
              <span
                dir="ltr"
                className="font-mono-clock text-[13px] font-medium"
                style={{ color: tokens.textPrimary }}
              >
                {item.query}
              </span>
              <span className="text-[12px]" style={{ color: tokens.textSecondary }}>
                {isHe ? item.hintHe : item.hintEn}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Local Persisted State Summary */}
      <section
        className="flex flex-col gap-2.5 rounded-2xl p-5 text-[12px]"
        style={{
          backgroundColor: tokens.surfaceBg,
          border: `1px solid ${tokens.borderSubtle}`,
          color: tokens.textSecondary,
        }}
      >
        <h2 className="text-[13px] font-semibold">{strings.databaseState}</h2>
        <div className="grid grid-cols-3 gap-3 pt-1">
          <div>
            <div className="font-mono-clock text-[18px] font-semibold" style={{ color: tokens.textPrimary }}>
              {favorites.length}/10
            </div>
            <div>{isHe ? 'מועדפים' : 'Favorites'}</div>
          </div>
          <div>
            <div className="font-mono-clock text-[18px] font-semibold" style={{ color: tokens.textPrimary }}>
              {folders.length}
            </div>
            <div>{strings.folders}</div>
          </div>
          <div>
            <div className="font-mono-clock text-[18px] font-semibold" style={{ color: tokens.textPrimary }}>
              {renamedApps.length + limitedApps.length}
            </div>
            <div>{isHe ? 'התאמות שמורות' : 'Saved Configs'}</div>
          </div>
        </div>
      </section>
    </aside>
  );
}

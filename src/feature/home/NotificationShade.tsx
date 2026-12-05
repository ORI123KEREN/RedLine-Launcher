import { useState } from 'react';
import {
  BatteryCharging,
  BellOff,
  Check,
  CheckCircle2,
  KeyRound,
  Music,
  Shield,
  Sun,
  Wifi,
  X,
} from 'lucide-react';
import type { ResolvedThemeTokens } from '../../core/designsystem/theme';
import type { RedlineStrings } from '../../core/i18n/strings';
import type {
  LanguageCode,
  QuietInboxItem,
  ShadeTaskItem,
} from '../../core/model/types';

interface NotificationShadeProps {
  open: boolean;
  now: Date;
  language: LanguageCode;
  batterySaverEnabled: boolean;
  focusModeActive: boolean;
  mediaVisible: boolean;
  tasks: ShadeTaskItem[];
  quietInbox: QuietInboxItem[];
  dailyScore?: number;
  morningBriefingDismissed?: boolean;
  tokens: ResolvedThemeTokens;
  strings: RedlineStrings;
  onToggleBatterySaver: () => void;
  onToggleFocusMode: () => void;
  onToggleMediaVisible: () => void;
  onToggleTaskDone: (taskId: string) => void;
  onClearQuietInbox: () => void;
  onOpenMorningBriefing?: () => void;
  onClose: () => void;
}

export function NotificationShade({
  open,
  now,
  language,
  batterySaverEnabled,
  focusModeActive,
  mediaVisible,
  tasks,
  quietInbox,
  dailyScore,
  morningBriefingDismissed = false,
  tokens,
  strings,
  onToggleBatterySaver,
  onToggleFocusMode,
  onToggleMediaVisible,
  onToggleTaskDone,
  onClearQuietInbox,
  onOpenMorningBriefing,
  onClose,
}: NotificationShadeProps) {
  const [wifiOn, setWifiOn] = useState(true);
  const [brightness, setBrightness] = useState(74);

  if (!open) return null;

  const isHe = language === 'he';
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const activeTasksCount = tasks.filter((t) => !t.done).length;

  const tiles = [
    {
      id: 'focus',
      label: isHe ? 'פוקוס (Auto-Zen)' : 'Focus (Auto-Zen)',
      active: focusModeActive,
      icon: Shield,
      onClick: onToggleFocusMode,
      isAccent: true,
      testId: 'shade-tile-focus',
    },
    {
      id: 'media',
      label: isHe ? 'נגן מדיה' : 'Media Player',
      active: mediaVisible,
      icon: Music,
      onClick: onToggleMediaVisible,
      testId: 'shade-tile-media',
    },
    {
      id: 'battery',
      label: strings.quickBatterySaver,
      active: batterySaverEnabled,
      icon: BatteryCharging,
      onClick: onToggleBatterySaver,
      isAccent: true,
      testId: 'shade-tile-battery',
    },
    {
      id: 'wifi',
      label: strings.quickWifi,
      active: wifiOn,
      icon: Wifi,
      onClick: () => setWifiOn((v) => !v),
      testId: 'shade-tile-wifi',
    },
  ];

  return (
    <div
      data-testid="notification-shade"
      className="absolute inset-0 z-50 flex flex-col bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={strings.notificationShadeTitle}
      onClick={onClose}
    >
      <div
        className="max-h-[92%] w-full overflow-y-auto rounded-b-3xl px-4 pb-5 pt-4 shadow-2xl"
        style={{
          backgroundColor: tokens.surfaceBg,
          borderBottom: `1px solid ${tokens.borderSubtle}`,
          color: tokens.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Row */}
        <div className="mb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="font-mono-clock text-[17px] font-semibold">
              {hh}:{mm}
            </span>
            <span className="text-[12px]" style={{ color: tokens.textSecondary }}>
              {strings.notificationShadeTitle}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.close}
            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors"
            style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textPrimary }}
          >
            <X size={15} strokeWidth={2} />
          </button>
        </div>

        {/* Quick Tiles */}
        <div className="grid grid-cols-2 gap-2">
          {tiles.map((tile) => {
            const Icon = tile.icon;
            const activeBg = tile.isAccent
              ? tokens.accentColor
              : tokens.isDark
                ? '#F3F4F6'
                : '#111318';
            const activeFg = tile.isAccent
              ? '#FFFFFF'
              : tokens.isDark
                ? '#0D0E12'
                : '#FAFAFA';

            return (
              <button
                key={tile.id}
                type="button"
                data-testid={tile.testId}
                aria-pressed={tile.active}
                onClick={tile.onClick}
                className="flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 py-2 text-start text-[12px] font-medium transition-colors"
                style={{
                  backgroundColor: tile.active ? activeBg : tokens.surfaceElevated,
                  color: tile.active ? activeFg : tokens.textPrimary,
                }}
              >
                <Icon size={14} strokeWidth={1.9} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{tile.label}</span>
              </button>
            );
          })}
        </div>

        {/* Brightness Slider */}
        <div className="mt-3 flex items-center gap-2.5 px-1">
          <Sun size={14} style={{ color: tokens.textSecondary }} aria-hidden="true" />
          <input
            type="range"
            min={15}
            max={100}
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
            aria-label="Brightness"
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full"
            style={{ accentColor: tokens.accentColor, backgroundColor: tokens.surfaceElevated }}
          />
          <span
            className="font-mono-clock w-8 text-end text-[11px]"
            style={{ color: tokens.textMuted }}
          >
            {brightness}%
          </span>
        </div>

        {/* Subtle 1-Tap Redline Morning Briefing Notification */}
        {onOpenMorningBriefing && (
          <button
            type="button"
            data-testid="shade-morning-briefing-notif"
            onClick={onOpenMorningBriefing}
            className="mt-3.5 flex w-full items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-start transition-colors hover:opacity-95"
            style={{
              backgroundColor: tokens.surfaceElevated,
              border: `1px solid ${tokens.borderSubtle}`,
            }}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${tokens.accentColor}20`, color: tokens.accentColor }}
              >
                <Sun size={14} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[12px] font-semibold">
                  {isHe ? 'תדריך הבוקר של Redline' : 'Redline Morning Briefing'}
                </span>
                <span className="block truncate text-[11px]" style={{ color: tokens.textSecondary }}>
                  {morningBriefingDismissed
                    ? isHe
                      ? `מדד יומי ${dailyScore ?? 0}% · לחץ לפתיחת Redline Hub`
                      : `Daily Score ${dailyScore ?? 0}% · Tap to open Redline Hub`
                    : isHe
                      ? 'לבוש, יעד דלק ומשימות היום מוכנים בלחיצה'
                      : 'Outfit, fuel target & focus plan ready in 1 tap'}
                </span>
              </span>
            </span>
            <span
              className="shrink-0 rounded-lg px-2 py-1 text-[10px] font-semibold"
              style={{
                backgroundColor: tokens.isDark ? '#0D0E12' : '#FFFFFF',
                color: tokens.textPrimary,
              }}
            >
              {isHe ? 'פתח' : 'Open'}
            </span>
          </button>
        )}

        {/* ==================== STAGE 3: DAILY TASKS (TO-DO) IN SHADE ==================== */}
        <section
          data-testid="shade-daily-tasks"
          className="mt-4 rounded-2xl p-3.5"
          style={{
            backgroundColor: tokens.surfaceElevated,
            border: `1px solid ${tokens.borderSubtle}`,
          }}
        >
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold">
              <CheckCircle2 size={14} style={{ color: tokens.accentColor }} aria-hidden="true" />
              <span>{isHe ? 'משימות להיום' : "Today's Tasks"}</span>
            </div>
            <span
              className="font-mono-clock text-[11px]"
              style={{ color: tokens.textSecondary }}
            >
              {activeTasksCount} {isHe ? 'נותרו' : 'left'}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {tasks.map((task) => (
              <div
                key={task.id}
                data-testid={`shade-task-${task.id}`}
                className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2"
                style={{
                  backgroundColor: tokens.isDark ? '#0D0E12' : '#FFFFFF',
                  opacity: task.done ? 0.55 : 1,
                }}
              >
                <span
                  className={`truncate text-[12px] ${task.done ? 'line-through' : ''}`}
                  style={{ color: tokens.textPrimary }}
                >
                  {isHe ? task.titleHe : task.titleEn}
                </span>

                <button
                  type="button"
                  data-testid={`shade-task-toggle-${task.id}`}
                  onClick={() => onToggleTaskDone(task.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors"
                  style={{
                    backgroundColor: task.done ? 'rgba(255,255,255,0.08)' : tokens.surfaceElevated,
                    color: task.done ? tokens.textSecondary : tokens.textPrimary,
                  }}
                >
                  {task.done && <Check size={11} aria-hidden="true" />}
                  <span>
                    {task.done
                      ? isHe
                        ? 'הושלם'
                        : 'Done'
                      : isHe
                        ? 'סמן כהושלם ✓'
                        : 'Mark done ✓'}
                  </span>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== STAGE 3: SMART NOTIFICATION FILTER PREVIEW ==================== */}
        <section className="mt-3 flex flex-col gap-2.5" data-testid="shade-smart-notifications">
          {/* Smart Keyword Bypass Alert */}
          <div
            data-testid="smart-keyword-bypass-card"
            className="rounded-2xl p-3"
            style={{
              backgroundColor: tokens.surfaceElevated,
              border: `1px solid ${tokens.accentColor}45`,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                <KeyRound size={12} style={{ color: tokens.accentColor }} aria-hidden="true" />
                <span>{isHe ? 'עקיפת מילת מפתח חכמה · הודעות' : 'Smart Keyword Bypass · Messages'}</span>
              </div>
              <span className="font-mono-clock text-[10px]" style={{ color: tokens.textMuted }}>
                {isHe ? 'עכשיו' : 'now'}
              </span>
            </div>
            <p className="mt-1.5 text-[12px]" style={{ color: tokens.textPrimary }}>
              {isHe
                ? 'קוד אימות 482910 — הועבר למרות מצב השקט.'
                : 'Verification code 482910 — allowed through mute filter.'}
            </p>
          </div>

          {/* Quiet Inbox Grouped Card */}
          <div
            data-testid="quiet-inbox-card"
            className="rounded-2xl p-3"
            style={{
              backgroundColor: tokens.surfaceElevated,
              border: `1px solid ${tokens.borderSubtle}`,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold">
                <BellOff size={13} style={{ color: tokens.textSecondary }} aria-hidden="true" />
                <span>{isHe ? 'תיבה שקטה (Quiet Inbox)' : 'Quiet Inbox (Muted Apps)'}</span>
              </div>
              {quietInbox.length > 0 && (
                <button
                  type="button"
                  data-testid="clear-quiet-inbox-btn"
                  onClick={onClearQuietInbox}
                  className="rounded-lg px-2 py-1 text-[11px] font-medium transition-colors hover:opacity-85"
                  style={{
                    backgroundColor: tokens.isDark ? '#0D0E12' : '#FFFFFF',
                    color: tokens.textSecondary,
                  }}
                >
                  {isHe ? 'נקה קבוצה' : 'Clear group'}
                </button>
              )}
            </div>

            {quietInbox.length === 0 ? (
              <div
                data-testid="quiet-inbox-empty"
                className="mt-2 text-[11px]"
                style={{ color: tokens.textSecondary }}
              >
                {isHe ? 'התיבה השקטה נקייה — אפס הסחות.' : 'Quiet Inbox is clear — zero noise.'}
              </div>
            ) : (
              <div className="mt-2 flex flex-col gap-1.5">
                {quietInbox.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-[11px]"
                    style={{ color: tokens.textSecondary }}
                  >
                    <span className="truncate">
                      <strong className="font-medium" style={{ color: tokens.textPrimary }}>
                        {item.appName}
                      </strong>{' '}
                      · {isHe ? item.previewHe : item.previewEn}
                    </span>
                    <span className="font-mono-clock shrink-0 text-[10px] opacity-75">
                      {item.timeAgo}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

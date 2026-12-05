import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Search, Shield, SkipForward, Square } from 'lucide-react';
import type { ResolvedThemeTokens } from '../../core/designsystem/theme';
import type { RedlineStrings } from '../../core/i18n/strings';
import type {
  LauncherSettings,
  MediaTrackPreview,
  ResolvedApp,
} from '../../core/model/types';
import { AppIcon } from '../../components/AppIcon';
import { StatusBar } from '../../components/StatusBar';

interface HomeScreenProps {
  now: Date;
  settings: LauncherSettings;
  tokens: ResolvedThemeTokens;
  strings: RedlineStrings;
  favorites: ResolvedApp[];
  leftShortcut: ResolvedApp | null;
  rightShortcut: ResolvedApp | null;
  mediaVisible: boolean;
  mediaPlaying: boolean;
  currentTrack: MediaTrackPreview;
  onToggleMediaPlay: () => void;
  onNextTrack: () => void;
  onStopMedia: () => void;
  onToggleFocusMode: () => void;
  onOpenDrawer: () => void;
  onOpenNotificationShade: () => void;
  onOpenLongPressMenu: () => void;
  onLaunchApp: (app: ResolvedApp) => void;
  onOpenAppActionSheet: (app: ResolvedApp) => void;
  onClockTap: () => void;
  onDateTap: () => void;
}

export function HomeScreen({
  now,
  settings,
  tokens,
  strings,
  favorites,
  leftShortcut,
  rightShortcut,
  mediaVisible,
  mediaPlaying,
  currentTrack,
  onToggleMediaPlay,
  onNextTrack,
  onStopMedia,
  onToggleFocusMode,
  onOpenDrawer,
  onOpenNotificationShade,
  onOpenLongPressMenu,
  onLaunchApp,
  onOpenAppActionSheet,
  onClockTap,
  onDateTap,
}: HomeScreenProps) {
  const pointerStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const appLongPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const [swipeDeltaY, setSwipeDeltaY] = useState(0);

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
      if (appLongPressTimerRef.current) window.clearTimeout(appLongPressTimerRef.current);
    };
  }, []);

  const clearTimers = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleSurfacePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button === 2) return;
    const target = e.target as HTMLElement;
    const isInteractiveChild = Boolean(target.closest('button, a, input'));
    pointerStartRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };
    longPressTriggeredRef.current = false;

    if (!isInteractiveChild) {
      clearTimers();
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTriggeredRef.current = true;
        if (settings.hapticFeedback && 'vibrate' in navigator) {
          navigator.vibrate(10);
        }
        onOpenLongPressMenu();
      }, 480);
    }
  };

  const handleSurfacePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current) return;
    const dy = e.clientY - pointerStartRef.current.y;
    const dx = e.clientX - pointerStartRef.current.x;

    if (Math.abs(dy) > 10 || Math.abs(dx) > 10) {
      clearTimers();
    }

    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
      const clamped = Math.max(-72, Math.min(72, dy));
      setSwipeDeltaY(clamped * 0.35);
    }
  };

  const handleSurfacePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    clearTimers();
    if (!pointerStartRef.current) return;

    const dy = e.clientY - pointerStartRef.current.y;
    const dx = e.clientX - pointerStartRef.current.x;
    pointerStartRef.current = null;
    setSwipeDeltaY(0);

    if (longPressTriggeredRef.current) return;

    if (Math.abs(dy) > 48 && Math.abs(dy) > Math.abs(dx) * 1.2) {
      if (dy < 0 && settings.swipeUpAction !== 'none') {
        onOpenDrawer();
      } else if (dy > 0 && settings.swipeDownAction === 'notification_shade') {
        onOpenNotificationShade();
      }
    }
  };

  const handleEmptyContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    e.preventDefault();
    onOpenLongPressMenu();
  };

  const rawHours = now.getHours();
  const is12h = settings.clockFormat === '12h';
  const displayHour = is12h ? rawHours % 12 || 12 : rawHours;
  const amPm = is12h ? (rawHours >= 12 ? 'PM' : 'AM') : '';
  const hh = is12h ? String(displayHour) : String(displayHour).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now);

  // Auto-Zen activates automatically while Focus Mode is ON
  const effectiveZenMode = settings.zenMode || settings.focusModeActive;
  // Quiet progress width relative to dailyBudgetMinutes (simulated ~52 min elapsed)
  const budgetPct = Math.min(96, Math.max(12, Math.round((52 / Math.max(60, settings.dailyBudgetMinutes)) * 100)));
  const nearRedline = budgetPct >= 80;

  return (
    <div
      data-testid="home-screen"
      data-zen={effectiveZenMode ? 'true' : 'false'}
      data-focus-mode={settings.focusModeActive ? 'true' : 'false'}
      className="relative flex h-full w-full flex-col justify-between select-none touch-pan-x"
      onPointerDown={handleSurfacePointerDown}
      onPointerMove={handleSurfacePointerMove}
      onPointerUp={handleSurfacePointerUp}
      onPointerCancel={() => {
        clearTimers();
        pointerStartRef.current = null;
        setSwipeDeltaY(0);
      }}
      onContextMenu={handleEmptyContextMenu}
      style={{
        transform: swipeDeltaY !== 0 ? `translateY(${swipeDeltaY}px)` : undefined,
        transition: swipeDeltaY === 0 ? 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
      }}
    >
      {/* Top Section: Optional Status Bar + Polished Monospace Clock (+16px top padding) + Date + Silent 2dp Screen-Time Bar */}
      <div className="flex flex-col">
        {settings.showStatusBar ? (
          <StatusBar
            now={now}
            tokens={tokens}
            batterySaverEnabled={settings.batterySaverEnabled}
            onPullDown={
              settings.swipeDownAction === 'notification_shade'
                ? onOpenNotificationShade
                : undefined
            }
            pullDownLabel={strings.triggerSwipeDown}
          />
        ) : (
          <div className="h-4" aria-hidden="true" />
        )}

        <div className="flex flex-col items-start px-6 pt-16">
          <button
            type="button"
            onClick={onClockTap}
            aria-label={`${hh}:${mm}:${ss}${amPm ? ` ${amPm}` : ''}`}
            className="group -mx-1 rounded-xl px-1 py-0.5 text-start transition-opacity hover:opacity-85 active:opacity-70 focus-visible:outline-2"
            style={{ outlineColor: tokens.accentColor }}
          >
            <div
              data-testid="home-clock"
              dir="ltr"
              className="font-mono-clock flex items-baseline text-[46px] leading-none font-medium tracking-[-0.03em] tabular-nums"
              style={{
                color: tokens.textPrimary,
                fontFeatureSettings: '"tnum" 1',
              }}
            >
              <span>{hh}</span>
              <span className="px-0.5 text-[38px] font-normal opacity-40">:</span>
              <span>{mm}</span>
              <span
                className="ms-2 text-[22px] font-normal tracking-normal tabular-nums"
                style={{ color: tokens.textSecondary }}
              >
                {ss}
              </span>
              {amPm && (
                <span
                  className="ms-1.5 text-[12px] font-semibold tracking-wider"
                  style={{ color: tokens.textMuted }}
                >
                  {amPm}
                </span>
              )}
            </div>
          </button>

          <button
            type="button"
            onClick={onDateTap}
            className="-mx-1 mt-2.5 rounded-lg px-1 py-0.5 text-[14px] font-normal tracking-tight transition-opacity hover:opacity-80 focus-visible:outline-2"
            style={{ color: tokens.textSecondary, outlineColor: tokens.accentColor }}
          >
            {formattedDate}
          </button>

          {/* Silent 2dp Screen-Time Bar: quiet gray under 80%, crimson near threshold, zero clutter */}
          {settings.showScreenTimeBar && (
            <div
              className="mt-4 w-[184px]"
              data-testid="screen-time-bar"
              aria-hidden="true"
            >
              <div
                className="h-[2px] w-full overflow-hidden rounded-full"
                style={{
                  backgroundColor: tokens.isDark
                    ? 'rgba(255,255,255,0.08)'
                    : 'rgba(17,19,24,0.08)',
                }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${budgetPct}%`,
                    backgroundColor: nearRedline
                      ? tokens.accentColor
                      : tokens.isDark
                        ? 'rgba(243,244,246,0.34)'
                        : 'rgba(17,19,24,0.30)',
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Middle Section: Intentional Negative Space + Stage 3 Minimal Automatic Media Player / Auto-Zen Status */}
      <div
        className="flex min-h-[72px] flex-1 flex-col items-stretch justify-center gap-3 px-5"
        data-testid="home-breathing-space"
      >
        {settings.focusModeActive && (
          <div
            data-testid="auto-zen-focus-banner"
            className="flex items-center justify-between gap-3 rounded-[14px] px-3.5 py-2.5"
            style={{
              backgroundColor: tokens.isDark ? '#14161D' : tokens.surfaceBg,
              border: `1px solid ${tokens.accentColor}40`,
              color: tokens.textPrimary,
            }}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Shield size={15} style={{ color: tokens.accentColor }} className="shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="truncate text-[12px] font-semibold">
                  Focus Mode Active · Auto-Zen
                </div>
                <div className="truncate text-[11px]" style={{ color: tokens.textSecondary }}>
                  Favorites hidden until Focus ends
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleFocusMode}
              className="shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: tokens.surfaceElevated,
                color: tokens.textPrimary,
              }}
            >
              End
            </button>
          </div>
        )}

        {/* Stage 3 Minimal Automatic Media Player: shows cleanly when active, hides completely when stopped */}
        {mediaVisible && (
          <div
            data-testid="home-media-player"
            className="flex items-center justify-between gap-3 rounded-[14px] px-3.5 py-3 transition-opacity"
            style={{
              backgroundColor: tokens.isDark ? '#14161D' : tokens.surfaceBg,
              border: tokens.isDark
                ? '1px solid rgba(255,255,255,0.06)'
                : '1px solid rgba(17,19,24,0.08)',
              color: tokens.textPrimary,
            }}
          >
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium">{currentTrack.title}</div>
              <div className="truncate text-[11px]" style={{ color: tokens.textSecondary }}>
                {currentTrack.artist}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onToggleMediaPlay}
                data-testid="media-play-pause-btn"
                aria-label={mediaPlaying ? 'Pause' : 'Play'}
                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10"
                style={{ color: tokens.textPrimary }}
              >
                {mediaPlaying ? <Pause size={15} /> : <Play size={15} />}
              </button>
              <button
                type="button"
                onClick={onNextTrack}
                data-testid="media-next-btn"
                aria-label="Next track"
                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10"
                style={{ color: tokens.textSecondary }}
              >
                <SkipForward size={15} />
              </button>
              <button
                type="button"
                onClick={onStopMedia}
                data-testid="media-stop-btn"
                aria-label="Stop and hide player"
                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10"
                style={{ color: tokens.textSecondary }}
              >
                <Square size={12} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Section (Thumb Zone): Clean Unboxed Favorites Grid (auto-hidden in Zen/Focus) + Unified Single-Row Bottom Dock */}
      <div className="flex flex-col px-5 pb-6">
        {!effectiveZenMode && favorites.length > 0 && (
          <div
            data-testid="favorites-grid"
            className="mb-4 grid grid-cols-2 gap-x-2.5 gap-y-2"
          >
            {favorites.map((app) => (
              <button
                key={app.appKey}
                type="button"
                onClick={() => onLaunchApp(app)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  onOpenAppActionSheet(app);
                }}
                onPointerDown={() => {
                  if (appLongPressTimerRef.current) {
                    window.clearTimeout(appLongPressTimerRef.current);
                  }
                  appLongPressTimerRef.current = window.setTimeout(() => {
                    onOpenAppActionSheet(app);
                  }, 480);
                }}
                onPointerUp={() => {
                  if (appLongPressTimerRef.current) {
                    window.clearTimeout(appLongPressTimerRef.current);
                    appLongPressTimerRef.current = null;
                  }
                }}
                onPointerLeave={() => {
                  if (appLongPressTimerRef.current) {
                    window.clearTimeout(appLongPressTimerRef.current);
                    appLongPressTimerRef.current = null;
                  }
                }}
                className="group flex min-h-[46px] items-center justify-between gap-2 rounded-[14px] px-3.5 py-2.5 text-start transition-colors active:scale-[0.98]"
                style={{
                  backgroundColor: tokens.isDark
                    ? '#14161D'
                    : 'rgba(17,19,24,0.03)',
                  border: tokens.isDark
                    ? '1px solid rgba(255,255,255,0.06)'
                    : '1px solid rgba(17,19,24,0.07)',
                  color: tokens.textPrimary,
                }}
              >
                {/* Unboxed monochrome icon directly on card */}
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex shrink-0 items-center justify-center opacity-85"
                    style={{ color: tokens.textPrimary }}
                  >
                    <AppIcon
                      iconKey={app.iconKey}
                      size={17}
                      isWorkProfile={app.isWorkProfile}
                    />
                  </span>
                  <span className="truncate text-[14px] font-medium tracking-tight">
                    {app.displayLabel}
                  </span>
                </span>

                {/* Crimson Notification Dot with subtle ring-2 halo */}
                <span className="flex h-3 w-3 shrink-0 items-center justify-center">
                  {app.hasNotificationDot && !app.config.isMutedNotification && (
                    <span
                      className="h-1.5 w-1.5 rounded-full ring-2 ring-[#E53935]/20"
                      style={{ backgroundColor: tokens.accentColor }}
                      aria-hidden="true"
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Unified Single-Row Bottom Dock: (Phone Circle)  [ Pill Search... ]  (Camera Circle) */}
        <div className="flex items-center gap-2.5" data-testid="unified-bottom-dock">
          {leftShortcut && (
            <button
              type="button"
              onClick={() => onLaunchApp(leftShortcut)}
              aria-label={leftShortcut.displayLabel}
              title={leftShortcut.displayLabel}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors active:scale-95"
              style={{
                backgroundColor: tokens.isDark ? '#14161D' : tokens.surfaceBg,
                border: tokens.isDark
                  ? '1px solid rgba(255,255,255,0.06)'
                  : '1px solid rgba(17,19,24,0.09)',
                color: tokens.textPrimary,
              }}
            >
              <AppIcon iconKey={leftShortcut.iconKey} size={18} />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenDrawer}
            data-testid="home-search-bar"
            className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full px-4 text-start transition-colors active:scale-[0.99]"
            style={{
              backgroundColor: tokens.isDark ? '#14161D' : tokens.surfaceBg,
              border: tokens.isDark
                ? '1px solid rgba(255,255,255,0.06)'
                : '1px solid rgba(17,19,24,0.09)',
              color: tokens.textSecondary,
            }}
          >
            <Search size={16} strokeWidth={1.85} className="shrink-0 opacity-75" aria-hidden="true" />
            <span className="truncate text-[14px]">{strings.searchAppsHint}</span>
          </button>

          {rightShortcut && (
            <button
              type="button"
              onClick={() => onLaunchApp(rightShortcut)}
              aria-label={rightShortcut.displayLabel}
              title={rightShortcut.displayLabel}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors active:scale-95"
              style={{
                backgroundColor: tokens.isDark ? '#14161D' : tokens.surfaceBg,
                border: tokens.isDark
                  ? '1px solid rgba(255,255,255,0.06)'
                  : '1px solid rgba(17,19,24,0.09)',
                color: tokens.textPrimary,
              }}
            >
              <AppIcon iconKey={rightShortcut.iconKey} size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ChevronUp, Search } from 'lucide-react';
import type { ResolvedThemeTokens } from '../../core/designsystem/theme';
import type { RedlineStrings } from '../../core/i18n/strings';
import type { LauncherSettings, ResolvedApp } from '../../core/model/types';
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

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');

  const formattedDate = new Intl.DateTimeFormat(
    settings.language === 'he' ? 'he-IL' : 'en-US',
    {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }
  ).format(now);

  return (
    <div
      data-testid="home-screen"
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
      {/* Top Section: Optional Status Bar + Live Monospace Clock + Locale Date + Optional 2dp Screen-Time Bar */}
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

        <div className="flex flex-col items-start px-6 pt-8">
          <button
            type="button"
            onClick={onClockTap}
            aria-label={`${hh}:${mm}:${ss}`}
            className="group text-start rounded-xl px-1 -mx-1 py-0.5 transition-opacity hover:opacity-85 active:opacity-70 focus-visible:outline-2"
            style={{ outlineColor: tokens.accentColor }}
          >
            <div
              data-testid="home-clock"
              dir="ltr"
              className="font-mono-clock flex items-baseline text-[44px] leading-none font-medium tracking-[-0.04em]"
              style={{ color: tokens.textPrimary }}
            >
              <span>{hh}</span>
              <span className="-mx-0.5 opacity-45">:</span>
              <span>{mm}</span>
              <span className="-mx-0.5 opacity-45">:</span>
              <span className="text-[30px] font-normal opacity-75">{ss}</span>
            </div>
          </button>

          <button
            type="button"
            onClick={onDateTap}
            className="mt-2 rounded-lg px-1 -mx-1 py-0.5 text-[15px] font-normal tracking-tight transition-opacity hover:opacity-80 focus-visible:outline-2"
            style={{ color: tokens.textSecondary, outlineColor: tokens.accentColor }}
          >
            {formattedDate}
          </button>

          {/* Optional Thin 2dp Screen-Time Bar (hidden by default; 0% Stage 1 placeholder) */}
          {settings.showScreenTimeBar && (
            <div className="mt-3.5 w-full max-w-[220px]" data-testid="screen-time-bar">
              <div
                className="h-[2px] w-full overflow-hidden rounded-full"
                style={{
                  backgroundColor: tokens.isDark
                    ? 'rgba(255,255,255,0.12)'
                    : 'rgba(17,19,24,0.12)',
                }}
              >
                <div
                  className="h-full w-0 rounded-full"
                  style={{ backgroundColor: tokens.accentColor }}
                />
              </div>
              <div
                className="mt-1.5 flex items-center justify-between text-[11px]"
                style={{ color: tokens.textMuted }}
              >
                <span>{strings.screenTimePlaceholder}</span>
                <span className="font-mono-clock">0%</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Middle Section: Intentional Negative Space (Reserved for Stage 3 Widget/Media) */}
      <div
        className="flex-1 min-h-[72px] flex items-center justify-center"
        data-testid="home-breathing-space"
      />

      {/* Bottom Section (Thumb Zone): Favorites Grid (hidden in Zen Mode) + Corner Shortcuts + Fixed Search Bar */}
      <div className="flex flex-col px-5 pb-5">
        {!settings.zenMode && favorites.length > 0 && (
          <div
            data-testid="favorites-grid"
            className="mb-5 grid grid-cols-2 gap-x-3 gap-y-1.5"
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
                className="group flex min-h-[46px] items-center justify-between gap-2 rounded-xl px-3 py-2 text-start transition-colors active:scale-[0.98]"
                style={{
                  backgroundColor: tokens.isDark
                    ? 'rgba(255,255,255,0.035)'
                    : 'rgba(17,19,24,0.035)',
                  border: `1px solid ${tokens.borderSubtle}`,
                  color: tokens.textPrimary,
                }}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: tokens.isDark
                        ? 'rgba(255,255,255,0.06)'
                        : 'rgba(17,19,24,0.06)',
                      color: tokens.textPrimary,
                    }}
                  >
                    <AppIcon
                      iconKey={app.iconKey}
                      size={15}
                      isWorkProfile={app.isWorkProfile}
                    />
                  </span>
                  <span className="truncate text-[14px] font-medium tracking-tight">
                    {app.displayLabel}
                  </span>
                </span>

                {/* Reserved 6dp Redline Accent Notification Dot slot (Stage 3 hook) */}
                <span className="flex h-2 w-2 shrink-0 items-center justify-center">
                  {app.hasNotificationDot && !app.config.isMutedNotification && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: tokens.accentColor }}
                      aria-hidden="true"
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* 2 Customizable Corner Shortcuts + Minimal Swipe-Up Affordance */}
        <div className="mb-3 flex items-center justify-between px-1">
          <div className="min-w-[44px]">
            {leftShortcut && (
              <button
                type="button"
                onClick={() => onLaunchApp(leftShortcut)}
                aria-label={leftShortcut.displayLabel}
                title={leftShortcut.displayLabel}
                className="flex h-11 w-11 items-center justify-center rounded-full transition-colors active:scale-95"
                style={{
                  backgroundColor: tokens.isDark
                    ? 'rgba(255,255,255,0.06)'
                    : 'rgba(17,19,24,0.06)',
                  border: `1px solid ${tokens.borderSubtle}`,
                  color: tokens.textPrimary,
                }}
              >
                <AppIcon iconKey={leftShortcut.iconKey} size={18} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label={strings.swipeUpHint}
            className="flex h-9 items-center gap-1 rounded-full px-3 text-[11px] font-medium transition-opacity hover:opacity-90"
            style={{ color: tokens.textMuted }}
          >
            <ChevronUp size={15} strokeWidth={2} aria-hidden="true" />
            <span className="whitespace-nowrap">{strings.allApps}</span>
          </button>

          <div className="min-w-[44px] flex justify-end">
            {rightShortcut && (
              <button
                type="button"
                onClick={() => onLaunchApp(rightShortcut)}
                aria-label={rightShortcut.displayLabel}
                title={rightShortcut.displayLabel}
                className="flex h-11 w-11 items-center justify-center rounded-full transition-colors active:scale-95"
                style={{
                  backgroundColor: tokens.isDark
                    ? 'rgba(255,255,255,0.06)'
                    : 'rgba(17,19,24,0.06)',
                  border: `1px solid ${tokens.borderSubtle}`,
                  color: tokens.textPrimary,
                }}
              >
                <AppIcon iconKey={rightShortcut.iconKey} size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Fixed Minimal Bottom Search Bar */}
        <button
          type="button"
          onClick={onOpenDrawer}
          data-testid="home-search-bar"
          className="flex h-12 w-full items-center gap-3 rounded-2xl px-4 text-start transition-colors active:scale-[0.99]"
          style={{
            backgroundColor: tokens.surfaceBg,
            border: `1px solid ${tokens.borderSubtle}`,
            color: tokens.textSecondary,
          }}
        >
          <Search size={17} strokeWidth={1.85} aria-hidden="true" />
          <span className="truncate text-[14px]">{strings.searchAppsHint}</span>
        </button>
      </div>
    </div>
  );
}

import { Battery, BatteryCharging, Signal, Wifi } from 'lucide-react';
import type { ResolvedThemeTokens } from '../core/designsystem/theme';

interface StatusBarProps {
  now: Date;
  tokens: ResolvedThemeTokens;
  batterySaverEnabled: boolean;
  onPullDown?: () => void;
  pullDownLabel: string;
}

export function StatusBar({
  now,
  tokens,
  batterySaverEnabled,
  onPullDown,
  pullDownLabel,
}: StatusBarProps) {
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  return (
    <div
      className="flex h-8 w-full items-center justify-between px-5 text-[11px] font-medium select-none"
      style={{ color: tokens.textSecondary }}
    >
      <span className="font-mono-clock tracking-tight" style={{ color: tokens.textPrimary }}>
        {hh}:{mm}
      </span>

      <button
        type="button"
        onClick={onPullDown}
        aria-label={pullDownLabel}
        className="flex items-center gap-2 rounded-md px-1.5 py-1 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ outlineColor: tokens.accentColor }}
      >
        <Signal size={12} strokeWidth={2} aria-hidden="true" />
        <Wifi size={12} strokeWidth={2} aria-hidden="true" />
        <span className="inline-flex items-center gap-1 font-mono-clock text-[11px]">
          {batterySaverEnabled ? (
            <BatteryCharging
              size={14}
              strokeWidth={2}
              style={{ color: tokens.accentColor }}
              aria-hidden="true"
            />
          ) : (
            <Battery size={14} strokeWidth={2} aria-hidden="true" />
          )}
          <span>{batterySaverEnabled ? '19%' : '86%'}</span>
        </span>
      </button>
    </div>
  );
}

import { useState } from 'react';
import {
  BatteryCharging,
  Bluetooth,
  Flashlight,
  Moon,
  Plane,
  Sun,
  Wifi,
  X,
} from 'lucide-react';
import type { ResolvedThemeTokens } from '../../core/designsystem/theme';
import type { RedlineStrings } from '../../core/i18n/strings';

interface NotificationShadeProps {
  open: boolean;
  now: Date;
  batterySaverEnabled: boolean;
  tokens: ResolvedThemeTokens;
  strings: RedlineStrings;
  onToggleBatterySaver: () => void;
  onClose: () => void;
}

export function NotificationShade({
  open,
  now,
  batterySaverEnabled,
  tokens,
  strings,
  onToggleBatterySaver,
  onClose,
}: NotificationShadeProps) {
  const [wifiOn, setWifiOn] = useState(true);
  const [btOn, setBtOn] = useState(true);
  const [flashOn, setFlashOn] = useState(false);
  const [dndOn, setDndOn] = useState(false);
  const [airplaneOn, setAirplaneOn] = useState(false);
  const [brightness, setBrightness] = useState(72);

  if (!open) return null;

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  const tiles = [
    { id: 'wifi', label: strings.quickWifi, active: wifiOn, icon: Wifi, onClick: () => setWifiOn((v) => !v) },
    { id: 'bt', label: strings.quickBluetooth, active: btOn, icon: Bluetooth, onClick: () => setBtOn((v) => !v) },
    {
      id: 'battery',
      label: strings.quickBatterySaver,
      active: batterySaverEnabled,
      icon: BatteryCharging,
      onClick: onToggleBatterySaver,
      isAccent: true,
    },
    { id: 'flash', label: strings.quickFlashlight, active: flashOn, icon: Flashlight, onClick: () => setFlashOn((v) => !v) },
    { id: 'dnd', label: strings.quickDnd, active: dndOn, icon: Moon, onClick: () => setDndOn((v) => !v) },
    { id: 'plane', label: strings.quickAirplane, active: airplaneOn, icon: Plane, onClick: () => setAirplaneOn((v) => !v) },
  ];

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col bg-black/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={strings.notificationShadeTitle}
      onClick={onClose}
    >
      <div
        className="w-full rounded-b-3xl px-5 pb-6 pt-4 shadow-2xl"
        style={{
          backgroundColor: tokens.surfaceBg,
          borderBottom: `1px solid ${tokens.borderSubtle}`,
          color: tokens.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-mono-clock text-[18px] font-semibold">{hh}:{mm}</span>
            <span className="text-[12px]" style={{ color: tokens.textSecondary }}>
              {strings.notificationShadeTitle}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.close}
            className="flex h-9 w-9 items-center justify-center rounded-full transition-colors"
            style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textPrimary }}
          >
            <X size={16} strokeWidth={2} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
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
                aria-pressed={tile.active}
                onClick={tile.onClick}
                className="flex min-h-[48px] items-center gap-3 rounded-2xl px-3.5 py-2.5 text-start text-[13px] font-medium transition-colors"
                style={{
                  backgroundColor: tile.active ? activeBg : tokens.surfaceElevated,
                  color: tile.active ? activeFg : tokens.textPrimary,
                }}
              >
                <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                <span className="truncate">{tile.label}</span>
              </button>
            );
          })}
        </div>

        {/* Brightness Slider */}
        <div className="mt-4 flex items-center gap-3 px-1">
          <Sun size={16} style={{ color: tokens.textSecondary }} aria-hidden="true" />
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
          <span className="font-mono-clock w-8 text-end text-[11px]" style={{ color: tokens.textMuted }}>
            {brightness}%
          </span>
        </div>

        {/* Clean empty notification slot (Stage 3 reserved) */}
        <div
          className="mt-5 rounded-2xl px-4 py-4 text-center text-[12px]"
          style={{
            backgroundColor: tokens.surfaceElevated,
            color: tokens.textSecondary,
          }}
        >
          {strings.noNotificationsStage1}
        </div>
      </div>
    </div>
  );
}

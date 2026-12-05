import { EyeOff, Palette, Settings, Star } from 'lucide-react';
import type { ResolvedThemeTokens } from '../../core/designsystem/theme';
import type { RedlineStrings } from '../../core/i18n/strings';

interface HomeLongPressSheetProps {
  open: boolean;
  zenMode: boolean;
  tokens: ResolvedThemeTokens;
  strings: RedlineStrings;
  onClose: () => void;
  onToggleZenMode: () => void;
  onEditFavorites: () => void;
  onOpenAppearance: () => void;
  onOpenSettings: () => void;
}

export function HomeLongPressSheet({
  open,
  zenMode,
  tokens,
  strings,
  onClose,
  onToggleZenMode,
  onEditFavorites,
  onOpenAppearance,
  onOpenSettings,
}: HomeLongPressSheetProps) {
  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-40 flex items-end bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={strings.homeEmptyLongPressTitle}
    >
      <div
        className="w-full rounded-t-3xl px-5 pb-6 pt-3 shadow-2xl"
        style={{
          backgroundColor: tokens.surfaceBg,
          borderTop: `1px solid ${tokens.borderSubtle}`,
          color: tokens.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-4 h-1 w-10 rounded-full opacity-35"
          style={{ backgroundColor: tokens.textSecondary }}
          aria-hidden="true"
        />

        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="text-[14px] font-semibold" style={{ color: tokens.textSecondary }}>
            {strings.homeEmptyLongPressTitle}
          </h2>
          <button
            type="button"
            onClick={onToggleZenMode}
            role="switch"
            aria-checked={zenMode}
            className="flex min-h-[36px] items-center gap-2 rounded-xl px-2.5 py-1.5 text-[12px] font-medium transition-colors"
            style={{
              backgroundColor: zenMode ? `${tokens.accentColor}20` : tokens.surfaceElevated,
              color: zenMode ? tokens.accentColor : tokens.textSecondary,
            }}
          >
            <EyeOff size={14} strokeWidth={1.85} aria-hidden="true" />
            <span>{strings.zenMode}</span>
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditFavorites();
            }}
            className="flex min-h-[48px] w-full items-center gap-3.5 rounded-2xl px-4 py-3 text-start text-[15px] font-medium transition-colors"
            style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textPrimary }}
          >
            <Star size={18} strokeWidth={1.8} aria-hidden="true" />
            <span>{strings.editFavorites}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAppearance();
            }}
            className="flex min-h-[48px] w-full items-center gap-3.5 rounded-2xl px-4 py-3 text-start text-[15px] font-medium transition-colors"
            style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textPrimary }}
          >
            <Palette size={18} strokeWidth={1.8} aria-hidden="true" />
            <span>{strings.appearance}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="flex min-h-[48px] w-full items-center gap-3.5 rounded-2xl px-4 py-3 text-start text-[15px] font-medium transition-colors"
            style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textPrimary }}
          >
            <Settings size={18} strokeWidth={1.8} aria-hidden="true" />
            <span>{strings.redlineSettings}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

import type { ThemeMode, WallpaperId } from '../model/types';

export interface ResolvedThemeTokens {
  isDark: boolean;
  isAmoled: boolean;
  canvasBg: string;
  surfaceBg: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  borderSubtle: string;
  accentColor: string;
}

export const ACCENT_PRESETS: { id: string; hex: string; labelHe: string; labelEn: string }[] = [
  { id: 'redline', hex: '#E53935', labelHe: 'אדום Redline', labelEn: 'Redline Red' },
  { id: 'amber', hex: '#F59E0B', labelHe: 'ענבר', labelEn: 'Signal Amber' },
  { id: 'cobalt', hex: '#3B82F6', labelHe: 'כחול קובלט', labelEn: 'Cobalt' },
  { id: 'emerald', hex: '#10B981', labelHe: 'ירוק אזמרגד', labelEn: 'Emerald' },
  { id: 'mono', hex: '#E5E7EB', labelHe: 'מונוכרום', labelEn: 'Monochrome' },
];

export const WALLPAPER_PRESETS: {
  id: WallpaperId;
  labelHe: string;
  labelEn: string;
  darkCss: string;
  lightCss: string;
}[] = [
  {
    id: 'obsidian_mesh',
    labelHe: 'אובסידיאן מינימלי',
    labelEn: 'Obsidian Architectural',
    darkCss:
      'radial-gradient(circle at 20% 18%, rgba(56, 66, 89, 0.55) 0%, transparent 52%), radial-gradient(circle at 82% 76%, rgba(120, 32, 32, 0.32) 0%, transparent 48%), linear-gradient(165deg, #171A22 0%, #0D0E12 58%, #090A0D 100%)',
    lightCss:
      'radial-gradient(circle at 18% 20%, rgba(203, 213, 225, 0.6) 0%, transparent 54%), radial-gradient(circle at 85% 80%, rgba(229, 57, 53, 0.1) 0%, transparent 45%), linear-gradient(165deg, #F1F5F9 0%, #FAFAFA 60%, #ECEEF2 100%)',
  },
  {
    id: 'slate_horizon',
    labelHe: 'אופק צפחה',
    labelEn: 'Slate Horizon',
    darkCss:
      'linear-gradient(180deg, #1E2533 0%, #141923 42%, #0B0D12 100%)',
    lightCss:
      'linear-gradient(180deg, #DDE5F0 0%, #EFF3F8 45%, #FAFAFA 100%)',
  },
  {
    id: 'monolith_grain',
    labelHe: 'מונולית גיאומטרי',
    labelEn: 'Geometric Monolith',
    darkCss:
      'repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 28px), linear-gradient(175deg, #1B1D24 0%, #0F1015 100%)',
    lightCss:
      'repeating-linear-gradient(135deg, rgba(17,19,24,0.035) 0px, rgba(17,19,24,0.035) 1px, transparent 1px, transparent 28px), linear-gradient(175deg, #F3F4F6 0%, #FAFAFA 100%)',
  },
  {
    id: 'arctic_mist',
    labelHe: 'ערפל אפור',
    labelEn: 'Graphite Mist',
    darkCss:
      'radial-gradient(ellipse at 50% 0%, rgba(148, 163, 184, 0.22) 0%, transparent 65%), linear-gradient(180deg, #15171E 0%, #0A0B0E 100%)',
    lightCss:
      'radial-gradient(ellipse at 50% 0%, rgba(148, 163, 184, 0.25) 0%, transparent 65%), linear-gradient(180deg, #EAECEF 0%, #FAFAFA 100%)',
  },
];

export function resolveThemeTokens(
  themeMode: ThemeMode,
  systemPrefersDark: boolean,
  batterySaverEnabled: boolean,
  accentColor: string
): ResolvedThemeTokens {
  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemPrefersDark);
  const isAmoled = isDark && batterySaverEnabled;

  if (isDark) {
    return {
      isDark: true,
      isAmoled,
      canvasBg: isAmoled ? '#000000' : '#0D0E12',
      surfaceBg: isAmoled ? '#08080A' : '#15171E',
      surfaceElevated: isAmoled ? '#111216' : '#1D202A',
      textPrimary: '#F3F4F6',
      textSecondary: '#9CA3AF',
      textMuted: '#6B7280',
      borderSubtle: isAmoled ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.08)',
      accentColor,
    };
  }

  return {
    isDark: false,
    isAmoled: false,
    canvasBg: '#FAFAFA',
    surfaceBg: '#FFFFFF',
    surfaceElevated: '#F1F2F6',
    textPrimary: '#111318',
    textSecondary: '#4B5563',
    textMuted: '#6B7280',
    borderSubtle: 'rgba(17,19,24,0.09)',
    accentColor,
  };
}

export function getWallpaperBackground(wallpaperId: WallpaperId, isDark: boolean): string {
  const preset = WALLPAPER_PRESETS.find((w) => w.id === wallpaperId) ?? WALLPAPER_PRESETS[0];
  return isDark ? preset.darkCss : preset.lightCss;
}

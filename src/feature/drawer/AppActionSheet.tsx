import { useEffect, useState } from 'react';
import {
  Clock,
  Folder,
  Info,
  Pencil,
  Pin,
  PinOff,
  Trash2,
} from 'lucide-react';
import type { ResolvedThemeTokens } from '../../core/designsystem/theme';
import type { RedlineStrings } from '../../core/i18n/strings';
import type { FolderEntity, ResolvedApp } from '../../core/model/types';
import { AppIcon } from '../../components/AppIcon';

interface AppActionSheetProps {
  app: ResolvedApp | null;
  folders: FolderEntity[];
  favoritesCount: number;
  tokens: ResolvedThemeTokens;
  strings: RedlineStrings;
  onClose: () => void;
  onToggleFavorite: (appKey: string) => boolean;
  onRenameApp: (appKey: string, customLabel: string | null) => void;
  onSetDailyLimit: (appKey: string, minutes: number | null) => void;
  onAssignFolder: (appKey: string, folderId: string | null) => void;
  onUninstall: (appKey: string) => void;
}

type SubView = 'menu' | 'rename' | 'limit' | 'folder' | 'info' | 'uninstall';

export function AppActionSheet({
  app,
  folders,
  favoritesCount,
  tokens,
  strings,
  onClose,
  onToggleFavorite,
  onRenameApp,
  onSetDailyLimit,
  onAssignFolder,
  onUninstall,
}: AppActionSheetProps) {
  const [subView, setSubView] = useState<SubView>('menu');
  const [renameDraft, setRenameDraft] = useState('');
  const [limitDraft, setLimitDraft] = useState<number | null>(null);
  const [favFullError, setFavFullError] = useState(false);

  useEffect(() => {
    if (app) {
      setSubView('menu');
      setRenameDraft(app.config.customLabel ?? app.displayLabel);
      setLimitDraft(app.config.dailyLimitMinutes);
      setFavFullError(false);
    }
  }, [app]);

  if (!app) return null;

  const isPinned = app.config.isFavorite;
  const canPin = isPinned || favoritesCount < 10;

  return (
    <div
      className="absolute inset-0 z-50 flex items-end bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={strings.appMenuLabel(app.displayLabel)}
      onClick={onClose}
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
          className="mx-auto mb-3.5 h-1 w-10 rounded-full opacity-35"
          style={{ backgroundColor: tokens.textSecondary }}
          aria-hidden="true"
        />

        {/* App Header */}
        <div className="mb-4 flex items-center gap-3 px-1">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textPrimary }}
          >
            <AppIcon iconKey={app.iconKey} size={18} isWorkProfile={app.isWorkProfile} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15px] font-semibold">{app.displayLabel}</div>
            <div className="truncate font-mono-clock text-[11px]" style={{ color: tokens.textMuted }}>
              {app.packageName}
            </div>
          </div>
        </div>

        {subView === 'menu' && (
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (!canPin) {
                  setFavFullError(true);
                  return;
                }
                const ok = onToggleFavorite(app.appKey);
                if (ok) onClose();
                else setFavFullError(true);
              }}
              className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-start text-[14px] font-medium"
              style={{ backgroundColor: tokens.surfaceElevated }}
            >
              {isPinned ? (
                <PinOff size={17} strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Pin size={17} strokeWidth={1.8} aria-hidden="true" />
              )}
              <span>{isPinned ? strings.unpinFromHome : strings.pinToHome}</span>
            </button>

            {favFullError && (
              <p className="px-2 text-[12px]" style={{ color: tokens.accentColor }}>
                {strings.favoritesFullNote}
              </p>
            )}

            <button
              type="button"
              onClick={() => setSubView('limit')}
              className="flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-start text-[14px] font-medium"
              style={{ backgroundColor: tokens.surfaceElevated }}
            >
              <span className="flex items-center gap-3">
                <Clock size={17} strokeWidth={1.8} aria-hidden="true" />
                <span>{strings.setRedlineLimit}</span>
              </span>
              <span className="font-mono-clock text-[12px]" style={{ color: tokens.textMuted }}>
                {app.config.dailyLimitMinutes
                  ? `${app.config.dailyLimitMinutes}${strings.minutesShort}`
                  : strings.noLimit}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('rename')}
              className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-start text-[14px] font-medium"
              style={{ backgroundColor: tokens.surfaceElevated }}
            >
              <Pencil size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>{strings.renameApp}</span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('folder')}
              className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-start text-[14px] font-medium"
              style={{ backgroundColor: tokens.surfaceElevated }}
            >
              <Folder size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>{strings.addToFolder}</span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('info')}
              className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-start text-[14px] font-medium"
              style={{ backgroundColor: tokens.surfaceElevated }}
            >
              <Info size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>{strings.appInfo}</span>
            </button>

            <button
              type="button"
              disabled={app.isSystemApp}
              onClick={() => setSubView('uninstall')}
              className="flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-start text-[14px] font-medium disabled:opacity-40"
              style={{
                backgroundColor: tokens.surfaceElevated,
                color: app.isSystemApp ? tokens.textMuted : tokens.accentColor,
              }}
            >
              <span className="flex items-center gap-3">
                <Trash2 size={17} strokeWidth={1.8} aria-hidden="true" />
                <span>{strings.uninstall}</span>
              </span>
              {app.isSystemApp && (
                <span className="text-[11px]" style={{ color: tokens.textMuted }}>
                  {strings.systemAppCannotUninstall}
                </span>
              )}
            </button>
          </div>
        )}

        {subView === 'rename' && (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              onRenameApp(app.appKey, renameDraft);
              onClose();
            }}
          >
            <label className="text-[12px] font-medium" style={{ color: tokens.textSecondary }}>
              {strings.renameApp}
            </label>
            <input
              type="text"
              value={renameDraft}
              onChange={(e) => setRenameDraft(e.target.value)}
              placeholder={strings.renamePlaceholder}
              autoFocus
              className="h-11 w-full rounded-xl px-3.5 text-[14px] outline-none"
              style={{
                backgroundColor: tokens.surfaceElevated,
                border: `1px solid ${tokens.borderSubtle}`,
                color: tokens.textPrimary,
              }}
            />
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onRenameApp(app.appKey, null);
                  onClose();
                }}
                className="min-h-[40px] rounded-xl px-3 text-[12px] font-medium"
                style={{ color: tokens.textSecondary }}
              >
                {strings.resetName}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSubView('menu')}
                  className="min-h-[40px] rounded-xl px-3.5 text-[13px] font-medium"
                  style={{ backgroundColor: tokens.surfaceElevated }}
                >
                  {strings.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-xl px-4 text-[13px] font-semibold text-white"
                  style={{ backgroundColor: tokens.accentColor }}
                >
                  {strings.save}
                </button>
              </div>
            </div>
          </form>
        )}

        {subView === 'limit' && (
          <div className="flex flex-col gap-3">
            <div>
              <div className="text-[13px] font-medium">{strings.dailyLimitLabel}</div>
              <div className="mt-0.5 text-[11px]" style={{ color: tokens.textMuted }}>
                {strings.redlineLimitStage2Note}
              </div>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[null, 15, 30, 45, 60].map((val) => {
                const active = limitDraft === val;
                return (
                  <button
                    key={String(val)}
                    type="button"
                    onClick={() => setLimitDraft(val)}
                    className="min-h-[42px] rounded-xl text-[12px] font-medium transition-colors"
                    style={{
                      backgroundColor: active ? tokens.accentColor : tokens.surfaceElevated,
                      color: active ? '#FFFFFF' : tokens.textPrimary,
                    }}
                  >
                    {val === null ? strings.noLimit : `${val}${strings.minutesShort}`}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSubView('menu')}
                className="min-h-[40px] rounded-xl px-3.5 text-[13px] font-medium"
                style={{ backgroundColor: tokens.surfaceElevated }}
              >
                {strings.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetDailyLimit(app.appKey, limitDraft);
                  onClose();
                }}
                className="min-h-[40px] rounded-xl px-4 text-[13px] font-semibold text-white"
                style={{ backgroundColor: tokens.accentColor }}
              >
                {strings.save}
              </button>
            </div>
          </div>
        )}

        {subView === 'folder' && (
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => {
                onAssignFolder(app.appKey, null);
                onClose();
              }}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 text-[14px]"
              style={{
                backgroundColor:
                  app.config.folderId === null ? `${tokens.accentColor}20` : tokens.surfaceElevated,
                color: app.config.folderId === null ? tokens.accentColor : tokens.textPrimary,
              }}
            >
              <span>{strings.noFolder}</span>
            </button>
            {folders.map((folder) => {
              const selected = app.config.folderId === folder.id;
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => {
                    onAssignFolder(app.appKey, folder.id);
                    onClose();
                  }}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 text-[14px]"
                  style={{
                    backgroundColor: selected ? `${tokens.accentColor}20` : tokens.surfaceElevated,
                    color: selected ? tokens.accentColor : tokens.textPrimary,
                  }}
                >
                  <span>{folder.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {subView === 'info' && (
          <div className="flex flex-col gap-2.5 text-[13px]">
            <div
              className="flex items-center justify-between rounded-xl px-3.5 py-2.5"
              style={{ backgroundColor: tokens.surfaceElevated }}
            >
              <span style={{ color: tokens.textSecondary }}>{strings.packageNameLabel}</span>
              <span className="font-mono-clock text-[12px]">{app.packageName}</span>
            </div>
            <div
              className="flex items-center justify-between rounded-xl px-3.5 py-2.5"
              style={{ backgroundColor: tokens.surfaceElevated }}
            >
              <span style={{ color: tokens.textSecondary }}>{strings.profileLabel}</span>
              <span>{app.isWorkProfile ? strings.workProfile : strings.personalProfile}</span>
            </div>
            <div
              className="flex items-center justify-between rounded-xl px-3.5 py-2.5"
              style={{ backgroundColor: tokens.surfaceElevated }}
            >
              <span style={{ color: tokens.textSecondary }}>{strings.versionLabel}</span>
              <span className="font-mono-clock text-[12px]">{app.versionName}</span>
            </div>
            <button
              type="button"
              onClick={() => setSubView('menu')}
              className="mt-1 min-h-[42px] w-full rounded-xl text-[13px] font-medium"
              style={{ backgroundColor: tokens.surfaceElevated }}
            >
              {strings.close}
            </button>
          </div>
        )}

        {subView === 'uninstall' && (
          <div className="flex flex-col gap-3">
            <h3 className="text-[15px] font-semibold">{strings.confirmUninstallTitle}</h3>
            <p className="text-[13px]" style={{ color: tokens.textSecondary }}>
              {strings.confirmUninstallBody} ({app.displayLabel})
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSubView('menu')}
                className="min-h-[42px] rounded-xl px-4 text-[13px] font-medium"
                style={{ backgroundColor: tokens.surfaceElevated }}
              >
                {strings.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onUninstall(app.appKey);
                  onClose();
                }}
                className="min-h-[42px] rounded-xl px-4 text-[13px] font-semibold text-white"
                style={{ backgroundColor: tokens.accentColor }}
              >
                {strings.uninstall}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

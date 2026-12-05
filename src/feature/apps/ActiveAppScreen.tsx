import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Home } from 'lucide-react';
import type { ResolvedThemeTokens } from '../../core/designsystem/theme';
import type { RedlineStrings } from '../../core/i18n/strings';
import type { ContactItem, LanguageCode, ResolvedApp } from '../../core/model/types';
import { AppIcon } from '../../components/AppIcon';
import { StatusBar } from '../../components/StatusBar';
import {
  BrowserAppView,
  CalculatorAppView,
  CalendarAppView,
  CameraAppView,
  ClockAppView,
  MailAppView,
  MediaAppView,
  MessagingAppView,
  NavigationAppView,
  NotesTasksAppView,
  PhoneAppView,
  UtilityAppView,
} from './appViews';

interface ActiveAppScreenProps {
  app: ResolvedApp;
  now: Date;
  language: LanguageCode;
  batterySaverEnabled: boolean;
  showStatusBar: boolean;
  tokens: ResolvedThemeTokens;
  strings: RedlineStrings;
  initialContact?: ContactItem;
  initialSearchQuery?: string;
  redlineHubContent?: ReactNode;
  onBack: () => void;
  onGoHome: () => void;
  onOpenNotificationShade: () => void;
}

export function ActiveAppScreen({
  app,
  now,
  language,
  batterySaverEnabled,
  showStatusBar,
  tokens,
  strings,
  initialContact,
  initialSearchQuery,
  redlineHubContent,
  onBack,
  onGoHome,
  onOpenNotificationShade,
}: ActiveAppScreenProps) {
  const isRtl = language === 'he';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const pkg = app.packageName.toLowerCase();

  const renderBody = () => {
    const viewProps = {
      app,
      language,
      tokens,
      now,
      initialContact,
      initialSearchQuery,
    };

    if (pkg === 'com.redline.hub' && redlineHubContent) {
      return redlineHubContent;
    }
    if (pkg.includes('whatsapp') || pkg.includes('telegram') || pkg.includes('slack')) {
      return <MessagingAppView {...viewProps} />;
    }
    if (pkg.includes('dialer')) {
      return <PhoneAppView {...viewProps} />;
    }
    if (pkg.includes('camera')) {
      return <CameraAppView {...viewProps} />;
    }
    if (pkg.includes('youtube') || pkg.includes('spotify') || pkg.includes('audible')) {
      return <MediaAppView {...viewProps} />;
    }
    if (pkg.includes('waze') || pkg.includes('maps') || pkg.includes('tranzmate')) {
      return <NavigationAppView {...viewProps} />;
    }
    if (pkg.includes('.gm')) {
      return <MailAppView {...viewProps} />;
    }
    if (pkg.includes('deskclock')) {
      return <ClockAppView {...viewProps} />;
    }
    if (pkg.includes('calendar')) {
      return <CalendarAppView {...viewProps} />;
    }
    if (pkg.includes('calculator')) {
      return <CalculatorAppView {...viewProps} />;
    }
    if (pkg.includes('keep') || pkg.includes('tasks')) {
      return <NotesTasksAppView {...viewProps} />;
    }
    if (pkg.includes('chrome')) {
      return <BrowserAppView {...viewProps} />;
    }
    return <UtilityAppView {...viewProps} />;
  };

  return (
    <div
      data-testid="active-app-screen"
      data-package={app.packageName}
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={{
        backgroundColor: tokens.canvasBg,
        color: tokens.textPrimary,
      }}
    >
      {showStatusBar && (
        <StatusBar
          now={now}
          tokens={tokens}
          batterySaverEnabled={batterySaverEnabled}
          onPullDown={onOpenNotificationShade}
          pullDownLabel={strings.triggerSwipeDown}
        />
      )}

      {/* Clean Minimal App Top Bar */}
      <div
        className="flex h-13 shrink-0 items-center justify-between px-3"
        style={{ borderBottom: `1px solid ${tokens.borderSubtle}` }}
      >
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label={strings.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors"
            style={{ color: tokens.textPrimary }}
          >
            <BackIcon size={19} strokeWidth={1.85} />
          </button>
          <span className="flex min-w-0 items-center gap-2">
            <AppIcon iconKey={app.iconKey} size={17} isWorkProfile={app.isWorkProfile} />
            <h2 className="truncate text-[15px] font-semibold tracking-tight">
              {app.displayLabel}
            </h2>
            {app.isWorkProfile && (
              <span className="shrink-0 text-[11px]" style={{ color: tokens.textMuted }}>
                · {strings.workProfileBadge}
              </span>
            )}
          </span>
        </div>

        <button
          type="button"
          onClick={onGoHome}
          aria-label={isRtl ? 'חזרה למסך הבית' : 'Return Home'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors"
          style={{ color: tokens.textSecondary }}
        >
          <Home size={17} strokeWidth={1.8} />
        </button>
      </div>

      {/* App Interactive Content */}
      <div className="no-scrollbar flex-1 overflow-y-auto pb-8">{renderBody()}</div>
    </div>
  );
}

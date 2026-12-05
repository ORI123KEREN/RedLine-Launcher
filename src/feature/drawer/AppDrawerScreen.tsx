import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Folder,
  Globe,
  MoreVertical,
  Phone,
  Search,
  Settings,
  User,
  X,
} from 'lucide-react';
import type { ResolvedThemeTokens } from '../../core/designsystem/theme';
import type { RedlineStrings } from '../../core/i18n/strings';
import type {
  ContactItem,
  FolderEntity,
  LauncherSettings,
  ResolvedApp,
} from '../../core/model/types';
import {
  getFastScrollerLetters,
  groupAppsAlphabetically,
} from '../../core/search/drawerIndex';
import { runUniversalSearch } from '../../core/search/universalSearch';
import { AppIcon } from '../../components/AppIcon';

interface AppDrawerScreenProps {
  query: string;
  onQueryChange: (q: string) => void;
  settings: LauncherSettings;
  tokens: ResolvedThemeTokens;
  strings: RedlineStrings;
  apps: ResolvedApp[];
  recentApps: ResolvedApp[];
  folders: FolderEntity[];
  contacts: ContactItem[];
  onClose: () => void;
  onLaunchApp: (app: ResolvedApp) => void;
  onOpenAppActionSheet: (app: ResolvedApp) => void;
  onOpenSettings: () => void;
  onCallContact: (contact: ContactItem) => void;
  onWebSearch: (query: string) => void;
  onGrantContactsPermission: () => void;
}

export function AppDrawerScreen({
  query,
  onQueryChange,
  settings,
  tokens,
  strings,
  apps,
  recentApps,
  folders,
  contacts,
  onClose,
  onLaunchApp,
  onOpenAppActionSheet,
  onOpenSettings,
  onCallContact,
  onWebSearch,
  onGrantContactsPermission,
}: AppDrawerScreenProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const longPressTimerRef = useRef<number | null>(null);

  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
  const [activeScrubLetter, setActiveScrubLetter] = useState<string | null>(null);
  const [copiedCalc, setCopiedCalc] = useState(false);

  const isRtl = settings.language === 'he';

  // Auto-focus search input immediately on entering App Drawer
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => {
      window.cancelAnimationFrame(id);
      if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setCopiedCalc(false);
  }, [query]);

  const sections = useMemo(
    () => groupAppsAlphabetically(apps, settings.language),
    [apps, settings.language]
  );

  const availableLetters = useMemo(
    () => new Set(sections.map((s) => s.letter)),
    [sections]
  );

  const fastIndexLetters = useMemo(
    () => getFastScrollerLetters(settings.language),
    [settings.language]
  );

  const searchResult = useMemo(
    () =>
      runUniversalSearch({
        query,
        apps,
        contacts,
        contactsPermissionGranted: settings.contactsPermissionGranted,
      }),
    [query, apps, contacts, settings.contactsPermissionGranted]
  );

  const scrollToLetter = (letter: string) => {
    if (activeScrubLetter !== letter) {
      setActiveScrubLetter(letter);
      if (settings.hapticFeedback && 'vibrate' in navigator) {
        navigator.vibrate(5);
      }
    }

    // Scroll to exact section or nearest available section
    const directEl = sectionRefs.current[letter];
    if (directEl) {
      directEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }

    const idx = fastIndexLetters.indexOf(letter);
    for (let offset = 1; offset < fastIndexLetters.length; offset++) {
      const nextLetter = fastIndexLetters[idx + offset];
      if (nextLetter && sectionRefs.current[nextLetter]) {
        sectionRefs.current[nextLetter]?.scrollIntoView({ behavior: 'auto', block: 'start' });
        return;
      }
      const prevLetter = fastIndexLetters[idx - offset];
      if (prevLetter && sectionRefs.current[prevLetter]) {
        sectionRefs.current[prevLetter]?.scrollIntoView({ behavior: 'auto', block: 'start' });
        return;
      }
    }
  };

  const handleScrubPointer = (
    e: React.PointerEvent<HTMLDivElement>,
    container: HTMLDivElement
  ) => {
    const rect = container.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.999, (e.clientY - rect.top) / rect.height));
    const idx = Math.floor(ratio * fastIndexLetters.length);
    const letter = fastIndexLetters[idx];
    if (letter) scrollToLetter(letter);
  };

  const handleCopyCalc = async (value: string) => {
    try {
      await navigator.clipboard?.writeText(value);
    } catch {
      // Clipboard may be blocked in sandboxed iframe; still confirm copy state
    }
    setCopiedCalc(true);
    window.setTimeout(() => setCopiedCalc(false), 1600);
  };

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => ({ ...prev, [folderId]: !prev[folderId] }));
  };

  const startAppLongPress = (app: ResolvedApp) => {
    if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = window.setTimeout(() => {
      if (settings.hapticFeedback && 'vibrate' in navigator) {
        navigator.vibrate(10);
      }
      onOpenAppActionSheet(app);
    }, 450);
  };

  const cancelAppLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const isSearching = query.trim().length > 0;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  return (
    <div
      data-testid="app-drawer-screen"
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={{
        backgroundColor: tokens.isAmoled
          ? '#000000'
          : tokens.isDark
            ? 'rgba(13,14,18,0.96)'
            : 'rgba(250,250,250,0.97)',
        color: tokens.textPrimary,
      }}
    >
      {/* Top Search Header (Sticky, compact, accessible) */}
      <div
        className="flex shrink-0 items-center gap-2 px-4 pb-3 pt-4"
        style={{ borderBottom: `1px solid ${tokens.borderSubtle}` }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={strings.close}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors"
          style={{ color: tokens.textSecondary }}
        >
          <BackIcon size={20} strokeWidth={1.85} />
        </button>

        <div
          className="flex h-11 flex-1 items-center gap-2.5 rounded-xl px-3.5"
          style={{
            backgroundColor: tokens.surfaceBg,
            border: `1px solid ${tokens.borderSubtle}`,
          }}
        >
          <Search size={16} strokeWidth={1.85} style={{ color: tokens.textMuted }} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              // Strictly NO Auto-launch on Enter; Escape clears query or closes drawer
              if (e.key === 'Enter') {
                e.preventDefault();
              } else if (e.key === 'Escape') {
                if (query) onQueryChange('');
                else onClose();
              }
            }}
            placeholder={strings.searchPlaceholder}
            aria-label={strings.searchPlaceholder}
            data-testid="drawer-search-input"
            className="w-full bg-transparent text-[14px] outline-none placeholder:opacity-55"
            style={{ color: tokens.textPrimary }}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                onQueryChange('');
                inputRef.current?.focus();
              }}
              aria-label={strings.clearSearch}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
              style={{ color: tokens.textMuted }}
            >
              <X size={15} strokeWidth={2} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label={strings.redlineSettings}
          title={strings.redlineSettings}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors"
          style={{ color: tokens.textSecondary }}
        >
          <Settings size={18} strokeWidth={1.8} />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="relative flex flex-1 overflow-hidden">
        <div
          ref={scrollContainerRef}
          className={`no-scrollbar flex-1 overflow-y-auto px-4 pb-8 pt-4 ${
            !isSearching ? 'pe-8' : ''
          }`}
        >
          {isSearching ? (
            /* ================= UNIVERSAL SEARCH RESULTS ================= */
            <div className="flex flex-col gap-5" data-testid="search-results">
              {/* 1. Inline Calculator Result Card */}
              {searchResult.calculator && (
                <button
                  type="button"
                  onClick={() => handleCopyCalc(searchResult.calculator!.formatted)}
                  data-testid="calculator-result-card"
                  className="flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-start transition-colors active:scale-[0.99]"
                  style={{
                    backgroundColor: tokens.surfaceBg,
                    border: `1px solid ${tokens.borderSubtle}`,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: tokens.surfaceElevated,
                        color: tokens.textPrimary,
                      }}
                    >
                      <Calculator size={18} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5 text-[12px]" style={{ color: tokens.textMuted }}>
                        <span>{strings.calculatorTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr" className="font-mono-clock">
                          {searchResult.calculator.expression}
                        </span>
                      </div>
                      <div
                        dir="ltr"
                        className="font-mono-clock text-[24px] font-semibold leading-tight"
                        style={{ color: tokens.textPrimary }}
                      >
                        = {searchResult.calculator.formatted}
                      </div>
                    </div>
                  </div>
                  <span
                    className="flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap"
                    style={{ color: copiedCalc ? tokens.accentColor : tokens.textSecondary }}
                  >
                    {copiedCalc ? (
                      <>
                        <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                        <span>{strings.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} strokeWidth={1.8} aria-hidden="true" />
                        <span>{strings.tapToCopy}</span>
                      </>
                    )}
                  </span>
                </button>
              )}

              {/* 2. Matched Apps */}
              {searchResult.apps.length > 0 && (
                <section aria-label={strings.appsSection}>
                  <div className="mb-2 flex items-center justify-between px-1">
                    <h3 className="text-[12px] font-medium" style={{ color: tokens.textMuted }}>
                      {strings.appsSection}
                    </h3>
                    <span className="text-[11px]" style={{ color: tokens.textMuted }}>
                      {strings.noAutoLaunchNote}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {searchResult.apps.map(({ app, matchedConvertedQuery }) => (
                      <div
                        key={app.appKey}
                        className="flex items-center justify-between rounded-xl transition-colors"
                        style={{ backgroundColor: tokens.surfaceBg }}
                      >
                        <button
                          type="button"
                          onClick={() => onLaunchApp(app)}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            onOpenAppActionSheet(app);
                          }}
                          className="flex min-h-[50px] flex-1 items-center gap-3 px-3 py-2 text-start"
                        >
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                            style={{
                              backgroundColor: tokens.surfaceElevated,
                              color: tokens.textPrimary,
                            }}
                          >
                            <AppIcon
                              iconKey={app.iconKey}
                              size={16}
                              isWorkProfile={app.isWorkProfile}
                            />
                          </span>
                          <span className="flex min-w-0 flex-col">
                            <span className="flex items-center gap-2">
                              <span className="truncate text-[15px] font-medium">
                                {app.displayLabel}
                              </span>
                              {app.isWorkProfile && (
                                <span
                                  className="text-[11px]"
                                  style={{ color: tokens.textMuted }}
                                >
                                  · {strings.workProfileBadge}
                                </span>
                              )}
                            </span>
                            {matchedConvertedQuery && (
                              <span
                                className="text-[11px]"
                                style={{ color: tokens.textMuted }}
                              >
                                {strings.layoutCorrectedHint(matchedConvertedQuery)}
                              </span>
                            )}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenAppActionSheet(app)}
                          aria-label={strings.appMenuLabel(app.displayLabel)}
                          className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl"
                          style={{ color: tokens.textMuted }}
                        >
                          <MoreVertical size={16} strokeWidth={1.8} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 3. Contacts Search (Permission-Gated) */}
              {!settings.contactsPermissionGranted ? (
                <div
                  className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-[12px]"
                  style={{
                    backgroundColor: tokens.surfaceBg,
                    border: `1px solid ${tokens.borderSubtle}`,
                    color: tokens.textSecondary,
                  }}
                >
                  <span>{strings.contactsPermissionBanner}</span>
                  <button
                    type="button"
                    onClick={onGrantContactsPermission}
                    className="shrink-0 font-semibold whitespace-nowrap"
                    style={{ color: tokens.accentColor }}
                  >
                    {strings.grantPermission}
                  </button>
                </div>
              ) : (
                searchResult.contacts.length > 0 && (
                  <section aria-label={strings.contactsSection}>
                    <h3
                      className="mb-2 px-1 text-[12px] font-medium"
                      style={{ color: tokens.textMuted }}
                    >
                      {strings.contactsSection}
                    </h3>
                    <div className="flex flex-col gap-1">
                      {searchResult.contacts.map(({ contact, matchedConvertedQuery }) => (
                        <button
                          key={contact.id}
                          type="button"
                          onClick={() => onCallContact(contact)}
                          className="flex min-h-[50px] w-full items-center justify-between rounded-xl px-3 py-2 text-start transition-colors"
                          style={{ backgroundColor: tokens.surfaceBg }}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                              style={{
                                backgroundColor: tokens.surfaceElevated,
                                color: tokens.textPrimary,
                              }}
                            >
                              <User size={15} strokeWidth={1.8} aria-hidden="true" />
                            </span>
                            <span className="flex min-w-0 flex-col">
                              <span className="truncate text-[14px] font-medium">
                                {contact.name}
                              </span>
                              <span
                                className="font-mono-clock text-[12px]"
                                style={{ color: tokens.textMuted }}
                              >
                                {contact.phone}
                                {matchedConvertedQuery
                                  ? ` · ${strings.layoutCorrectedHint(matchedConvertedQuery)}`
                                  : ''}
                              </span>
                            </span>
                          </span>
                          <Phone
                            size={15}
                            strokeWidth={1.8}
                            style={{ color: tokens.textSecondary }}
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>
                  </section>
                )
              )}

              {/* Empty Local State */}
              {!searchResult.calculator &&
                searchResult.apps.length === 0 &&
                searchResult.contacts.length === 0 && (
                  <div className="py-4 text-center">
                    <p className="text-[14px] font-medium" style={{ color: tokens.textSecondary }}>
                      {strings.noResultsTitle}
                    </p>
                    <p className="mt-0.5 text-[12px]" style={{ color: tokens.textMuted }}>
                      {strings.noResultsSubtitle}
                    </p>
                  </div>
                )}

              {/* 4. Web Search Fallback (Always Available) */}
              {searchResult.webSearchQuery && (
                <button
                  type="button"
                  onClick={() => onWebSearch(searchResult.webSearchQuery!)}
                  data-testid="web-search-fallback"
                  className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-start text-[14px] font-medium transition-colors"
                  style={{
                    backgroundColor: tokens.surfaceBg,
                    border: `1px solid ${tokens.borderSubtle}`,
                    color: tokens.textPrimary,
                  }}
                >
                  <Globe size={16} strokeWidth={1.8} style={{ color: tokens.textSecondary }} aria-hidden="true" />
                  <span className="truncate">
                    {strings.webSearchRow(searchResult.webSearchQuery)}
                  </span>
                </button>
              )}
            </div>
          ) : (
            /* ================= BROWSE MODE (EMPTY QUERY) ================= */
            <div className="flex flex-col gap-6">
              {/* 1. Recent Apps Row (3-4 most recently launched) */}
              {recentApps.length > 0 && (
                <section aria-label={strings.recentApps} data-testid="recent-apps-row">
                  <h3
                    className="mb-2.5 px-1 text-[12px] font-medium"
                    style={{ color: tokens.textMuted }}
                  >
                    {strings.recentApps}
                  </h3>
                  <div className="grid grid-cols-4 gap-2">
                    {recentApps.map((app) => (
                      <button
                        key={app.appKey}
                        type="button"
                        onClick={() => onLaunchApp(app)}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          onOpenAppActionSheet(app);
                        }}
                        className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl px-1.5 py-2 text-center transition-colors active:scale-95"
                        style={{
                          backgroundColor: tokens.surfaceBg,
                          border: `1px solid ${tokens.borderSubtle}`,
                        }}
                      >
                        <AppIcon
                          iconKey={app.iconKey}
                          size={18}
                          isWorkProfile={app.isWorkProfile}
                        />
                        <span className="w-full truncate text-[11px] font-medium">
                          {app.displayLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* 2. Custom Folders (Expandable cleanly) */}
              {folders.length > 0 && (
                <section aria-label={strings.folders} data-testid="custom-folders-section">
                  <h3
                    className="mb-2 px-1 text-[12px] font-medium"
                    style={{ color: tokens.textMuted }}
                  >
                    {strings.folders}
                  </h3>
                  <div className="flex flex-col gap-1.5">
                    {folders.map((folder) => {
                      const folderApps = apps.filter((a) => a.config.folderId === folder.id);
                      const isExpanded = Boolean(expandedFolders[folder.id]);
                      return (
                        <div
                          key={folder.id}
                          className="overflow-hidden rounded-2xl"
                          style={{
                            backgroundColor: tokens.surfaceBg,
                            border: `1px solid ${tokens.borderSubtle}`,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => toggleFolder(folder.id)}
                            aria-expanded={isExpanded}
                            className="flex min-h-[48px] w-full items-center justify-between px-3.5 py-2.5 text-start"
                          >
                            <span className="flex items-center gap-3">
                              <Folder
                                size={17}
                                strokeWidth={1.8}
                                style={{ color: tokens.textSecondary }}
                                aria-hidden="true"
                              />
                              <span className="text-[14px] font-medium">{folder.name}</span>
                              <span
                                className="font-mono-clock text-[11px]"
                                style={{ color: tokens.textMuted }}
                              >
                                {folderApps.length}
                              </span>
                            </span>
                            {isExpanded ? (
                              <ChevronUp size={16} style={{ color: tokens.textMuted }} aria-hidden="true" />
                            ) : (
                              <ChevronDown size={16} style={{ color: tokens.textMuted }} aria-hidden="true" />
                            )}
                          </button>

                          {isExpanded && (
                            <div
                              className="px-2 pb-2 pt-1"
                              style={{ borderTop: `1px solid ${tokens.borderSubtle}` }}
                            >
                              {folderApps.length === 0 ? (
                                <p
                                  className="px-2 py-2 text-[12px]"
                                  style={{ color: tokens.textMuted }}
                                >
                                  {strings.emptyFolder}
                                </p>
                              ) : (
                                <div className="flex flex-col gap-0.5">
                                  {folderApps.map((app) => (
                                    <button
                                      key={app.appKey}
                                      type="button"
                                      onClick={() => onLaunchApp(app)}
                                      onContextMenu={(e) => {
                                        e.preventDefault();
                                        onOpenAppActionSheet(app);
                                      }}
                                      className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-2.5 py-1.5 text-start text-[14px]"
                                    >
                                      <AppIcon
                                        iconKey={app.iconKey}
                                        size={15}
                                        isWorkProfile={app.isWorkProfile}
                                      />
                                      <span className="truncate">{app.displayLabel}</span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 3. Alphabetical App List + Redline Settings entry */}
              <section aria-label={strings.allApps} data-testid="alphabetical-app-list">
                <div className="mb-2 flex items-center justify-between px-1">
                  <h3 className="text-[12px] font-medium" style={{ color: tokens.textMuted }}>
                    {strings.allApps}
                  </h3>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="text-[12px] font-medium transition-opacity hover:opacity-80"
                    style={{ color: tokens.textSecondary }}
                  >
                    {strings.redlineSettings}
                  </button>
                </div>

                <div className="flex flex-col gap-4">
                  {sections.map((section) => (
                    <div
                      key={section.letter}
                      ref={(el) => {
                        sectionRefs.current[section.letter] = el;
                      }}
                    >
                      <div
                        className="mb-1 px-1 text-[11px] font-semibold"
                        style={{ color: tokens.textMuted }}
                      >
                        {section.letter}
                      </div>
                      <div className="flex flex-col">
                        {section.apps.map((app) => (
                          <div
                            key={app.appKey}
                            className="flex items-center justify-between rounded-xl transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => onLaunchApp(app)}
                              onContextMenu={(e) => {
                                e.preventDefault();
                                onOpenAppActionSheet(app);
                              }}
                              onPointerDown={() => startAppLongPress(app)}
                              onPointerUp={cancelAppLongPress}
                              onPointerLeave={cancelAppLongPress}
                              className="flex min-h-[48px] flex-1 items-center gap-3 rounded-xl px-2 py-2 text-start transition-colors active:opacity-75"
                            >
                              <span
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                                style={{
                                  backgroundColor: tokens.surfaceBg,
                                  border: `1px solid ${tokens.borderSubtle}`,
                                  color: tokens.textPrimary,
                                }}
                              >
                                <AppIcon
                                  iconKey={app.iconKey}
                                  size={16}
                                  isWorkProfile={app.isWorkProfile}
                                />
                              </span>
                              <span className="flex min-w-0 flex-1 items-center gap-2">
                                <span className="truncate text-[14px] font-medium">
                                  {app.displayLabel}
                                </span>
                                {app.isWorkProfile && (
                                  <span
                                    className="shrink-0 text-[11px]"
                                    style={{ color: tokens.textMuted }}
                                  >
                                    · {strings.workProfileBadge}
                                  </span>
                                )}
                                {app.config.dailyLimitMinutes && (
                                  <span
                                    className="font-mono-clock shrink-0 text-[11px]"
                                    style={{ color: tokens.textMuted }}
                                  >
                                    · {app.config.dailyLimitMinutes}
                                    {strings.minutesShort}
                                  </span>
                                )}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onOpenAppActionSheet(app)}
                              aria-label={strings.appMenuLabel(app.displayLabel)}
                              className="flex h-11 w-9 shrink-0 items-center justify-center rounded-xl transition-opacity hover:opacity-100 opacity-55"
                              style={{ color: tokens.textSecondary }}
                            >
                              <MoreVertical size={15} strokeWidth={1.8} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>

        {/* 4. Fast Side Index (א–ת in Hebrew / A–Z in English) on trailing edge */}
        {!isSearching && (
          <div
            data-testid="fast-side-index"
            role="navigation"
            aria-label="Fast index"
            className="absolute bottom-4 end-1 top-4 z-10 flex w-6 flex-col items-center justify-between py-1 select-none touch-none"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              handleScrubPointer(e, e.currentTarget);
            }}
            onPointerMove={(e) => {
              if (e.buttons > 0 || e.pressure > 0) {
                handleScrubPointer(e, e.currentTarget);
              }
            }}
            onPointerUp={() => setActiveScrubLetter(null)}
            onPointerCancel={() => setActiveScrubLetter(null)}
          >
            {fastIndexLetters.map((letter) => {
              const hasApps = availableLetters.has(letter);
              const isActive = activeScrubLetter === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => {
                    scrollToLetter(letter);
                    window.setTimeout(() => setActiveScrubLetter(null), 500);
                  }}
                  aria-label={letter}
                  className="flex h-full w-full items-center justify-center text-[10px] font-medium leading-none transition-transform"
                  style={{
                    color: isActive
                      ? tokens.accentColor
                      : hasApps
                        ? tokens.textSecondary
                        : tokens.textMuted,
                    opacity: hasApps || isActive ? 1 : 0.35,
                    transform: isActive ? 'scale(1.35)' : undefined,
                  }}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        )}

        {/* Active Letter Floating Bubble while scrubbing */}
        {activeScrubLetter && (
          <div
            className="pointer-events-none absolute inset-x-0 top-1/3 z-20 flex justify-center"
            aria-hidden="true"
          >
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-[24px] font-semibold shadow-xl"
              style={{
                backgroundColor: tokens.surfaceElevated,
                border: `1px solid ${tokens.borderSubtle}`,
                color: tokens.textPrimary,
              }}
            >
              {activeScrubLetter}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

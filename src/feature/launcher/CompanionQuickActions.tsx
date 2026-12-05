import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Bell, Flame, Music, Shield, SlidersHorizontal } from 'lucide-react';

export interface CompanionQuickActionsProps {
  focusModeActive: boolean;
  dailyScore: number;
  incompleteTasksCount: number;
  mediaVisible: boolean;
  onToggleFocusMode: () => void;
  onOpenRedlineHub: () => void;
  onOpenShade: () => void;
  onToggleMediaVisible: () => void;
  onOpenSettings: () => void;
}

interface CompanionActionItem {
  id: 'focus' | 'hub' | 'shade' | 'media' | 'settings';
  testId: string;
  label: string;
  icon: ReactNode;
  rightText?: string;
  active?: boolean;
  muted?: boolean;
  tooltip: string;
  onClick: () => void;
}

export function CompanionQuickActions({
  focusModeActive,
  dailyScore,
  incompleteTasksCount,
  mediaVisible,
  onToggleFocusMode,
  onOpenRedlineHub,
  onOpenShade,
  onToggleMediaVisible,
  onOpenSettings,
}: CompanionQuickActionsProps) {
  const [pinnedId, setPinnedId] = useState<CompanionActionItem['id'] | null>(null);
  const [hoveredId, setHoveredId] = useState<CompanionActionItem['id'] | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!pinnedId) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setPinnedId(null);
        setHoveredId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPinnedId(null);
        setHoveredId(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [pinnedId]);

  const actions: CompanionActionItem[] = [
    {
      id: 'focus',
      testId: 'companion-toggle-focus',
      label: 'Focus Mode (Auto-Zen)',
      icon: <Shield size={15} className="text-[#E53935]" aria-hidden="true" />,
      rightText: focusModeActive ? 'ON' : 'OFF',
      active: focusModeActive,
      tooltip:
        'Locks distracting apps, turns on Do Not Disturb, hides your home screen favorites, and holds non-urgent notifications until you finish.',
      onClick: onToggleFocusMode,
    },
    {
      id: 'hub',
      testId: 'companion-open-hub',
      label: 'Open Redline Hub',
      icon: <Flame size={15} className="text-[#E53935]" aria-hidden="true" />,
      rightText: `${dailyScore}%`,
      tooltip:
        'Your private daily screen for calories, push-ups, workouts, outfits, and smartwatch stats — kept off your home screen so it stays clean.',
      onClick: onOpenRedlineHub,
    },
    {
      id: 'shade',
      testId: 'companion-open-shade',
      label: 'Open Shade (Tasks & Quiet Inbox)',
      icon: <Bell size={15} className="text-[#9CA3AF]" aria-hidden="true" />,
      rightText: String(incompleteTasksCount),
      tooltip:
        "Pull-down shade showing today's to-do tasks and silenced notifications grouped together, while urgent words like OTP codes still come through.",
      onClick: onOpenShade,
    },
    {
      id: 'media',
      testId: 'companion-toggle-media',
      label: mediaVisible ? 'Hide Media Player (Stop)' : 'Show Auto Media Player',
      icon: <Music size={15} className="text-[#9CA3AF]" aria-hidden="true" />,
      tooltip:
        'Simulates playing or stopping music. The minimal media bar appears on your home screen only while audio is playing and disappears when stopped.',
      onClick: onToggleMediaVisible,
    },
    {
      id: 'settings',
      testId: 'companion-open-settings',
      label: 'Redline Settings (Basic / Pro)',
      icon: <SlidersHorizontal size={15} aria-hidden="true" />,
      muted: true,
      tooltip:
        'Customize your daily screen-time budget, blocked apps, schedules, theme, and advanced strict-mode options.',
      onClick: onOpenSettings,
    },
  ];

  return (
    <div
      ref={containerRef}
      className="flex flex-col gap-3 rounded-2xl border border-white/8 bg-[#15171E] p-4"
    >
      {actions.map((item) => {
        const isPinned = pinnedId === item.id;
        const isOpen = isPinned || hoveredId === item.id;
        const tooltipId = `${item.testId}-tooltip`;

        return (
          <div key={item.id} className="relative">
            <button
              type="button"
              data-testid={item.testId}
              onClick={() => {
                if (pinnedId) {
                  setPinnedId(null);
                  setHoveredId(null);
                }
                item.onClick();
              }}
              className={`flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-start text-[13px] font-medium transition-colors ${
                item.active
                  ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                  : item.muted
                    ? 'border-white/8 bg-[#0D0E12]/70 text-[#9CA3AF] hover:border-white/15 hover:text-[#F3F4F6]'
                    : 'border-white/8 bg-[#0D0E12]/70 text-[#F3F4F6] hover:border-white/15'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {item.rightText !== undefined && (
                <span className="font-mono-clock shrink-0 text-[11px] text-[#9CA3AF]">
                  {item.rightText}
                </span>
              )}
            </button>

            {/* Circular `!` info badge at top-right corner */}
            <div
              className="absolute -right-1.5 -top-1.5 z-20"
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() =>
                setHoveredId((current) => (current === item.id ? null : current))
              }
            >
              <button
                type="button"
                data-testid={`${item.testId}-info-btn`}
                aria-label={`Info about ${item.label}`}
                aria-expanded={isOpen}
                aria-describedby={isOpen ? tooltipId : undefined}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isPinned) {
                    setPinnedId(null);
                    setHoveredId(null);
                  } else {
                    setPinnedId(item.id);
                  }
                }}
                className={`font-mono-clock flex h-[18px] w-[18px] items-center justify-center rounded-full border text-[10px] font-bold leading-none transition-colors ${
                  isOpen
                    ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6] shadow-[0_0_0_2px_rgba(229,57,53,0.18)]'
                    : 'border-white/15 bg-[#15171E] text-[#9CA3AF] hover:border-[#E53935]/70 hover:bg-[#1C1F27] hover:text-[#F3F4F6]'
                }`}
              >
                !
              </button>

              {isOpen && (
                <div
                  id={tooltipId}
                  role="tooltip"
                  data-testid={`${item.testId}-tooltip`}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-full right-0 z-30 mb-2 w-[285px] rounded-xl border border-white/12 bg-[#0D0E12]/95 px-3 py-2.5 text-[12px] leading-relaxed text-[#E5E7EB] shadow-2xl shadow-black/75 backdrop-blur-md"
                >
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#F3F4F6]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E53935]" aria-hidden="true" />
                    <span>{item.label}</span>
                  </div>
                  <p className="text-[#9CA3AF]">{item.tooltip}</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

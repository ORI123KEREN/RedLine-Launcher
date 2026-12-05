import { useState } from 'react';
import { Bell, Lock, Plus, Shield, X } from 'lucide-react';
import {
  DISTRACTING_APPS_CATALOG,
  type CurrentScreenTimeAvg,
  type DistractingAppId,
  type DistractionTriggerId,
  type FocusSetupState,
  type FocusStrictness,
} from '../../core/onboarding/types';

interface Step1FocusProps {
  focus: FocusSetupState;
  stepIndex?: number;
  totalSteps?: number;
  onUpdate: (patch: Partial<FocusSetupState>) => void;
  onToggleApp: (id: DistractingAppId, defaultLimit: number) => void;
}

const CURRENT_AVG_OPTIONS: {
  id: CurrentScreenTimeAvg;
  label: string;
  avgMinutes: number;
}[] = [
  { id: '2_3h', label: '2–3h / day', avgMinutes: 150 },
  { id: '4_5h', label: '4–5h / day', avgMinutes: 270 },
  { id: '6h_plus', label: '6h+ / day', avgMinutes: 400 },
];

const DISTRACTION_TRIGGERS: { id: DistractionTriggerId; label: string }[] = [
  { id: 'morning_bed', label: 'Scrolling in bed (morning)' },
  { id: 'work_procrastination', label: 'Work / study procrastination' },
  { id: 'late_doomscroll', label: 'Late-night doomscrolling' },
  { id: 'notifications_flow', label: 'Notifications breaking flow' },
  { id: 'short_form_video', label: 'Short-form videos (Shorts/Reels)' },
];

const AWARENESS_PRESETS = [
  'Does this move me forward right now?',
  'Is this worth trading my focus block?',
  'Would my future self approve of this tap?',
];

export function Step1Focus({
  focus,
  stepIndex = 2,
  totalSteps = 6,
  onUpdate,
  onToggleApp,
}: Step1FocusProps) {
  const [customAppName, setCustomAppName] = useState('');
  const [customAppLimit, setCustomAppLimit] = useState(20);
  const [keywordDraft, setKeywordDraft] = useState('');

  const currentAvgMinutes =
    CURRENT_AVG_OPTIONS.find((o) => o.id === focus.currentScreenTimeAvg)?.avgMinutes ?? 270;
  const weeklyHoursSaved = Math.max(
    0,
    Math.round(((currentAvgMinutes - focus.dailyBudgetMinutes) * 7) / 60)
  );

  const toggleTrigger = (id: DistractionTriggerId) => {
    const exists = focus.distractionTriggers.includes(id);
    onUpdate({
      distractionTriggers: exists
        ? focus.distractionTriggers.filter((x) => x !== id)
        : [...focus.distractionTriggers, id],
    });
  };

  const updateSchedule = (
    id: 'morning' | 'work' | 'night',
    patch: { enabled?: boolean; start?: string; end?: string }
  ) => {
    onUpdate({
      schedules: focus.schedules.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const updateAppLimit = (id: DistractingAppId, minutes: number) => {
    const safe = Math.max(5, Math.min(180, Math.round(minutes)));
    onUpdate({
      perAppLimitsMinutes: { ...focus.perAppLimitsMinutes, [id]: safe },
    });
  };

  const addCustomApp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customAppName.trim();
    if (!cleaned) return;
    if (focus.customBlockedApps.some((a) => a.name.toLowerCase() === cleaned.toLowerCase())) {
      setCustomAppName('');
      return;
    }
    onUpdate({
      customBlockedApps: [
        ...focus.customBlockedApps,
        { name: cleaned, dailyLimitMinutes: Math.max(5, Math.min(180, customAppLimit)) },
      ],
    });
    setCustomAppName('');
  };

  const removeCustomApp = (name: string) => {
    onUpdate({
      customBlockedApps: focus.customBlockedApps.filter((a) => a.name !== name),
    });
  };

  const addKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = keywordDraft.trim();
    if (!cleaned) return;
    if (!focus.quietInboxKeywords.some((k) => k.toLowerCase() === cleaned.toLowerCase())) {
      onUpdate({ quietInboxKeywords: [...focus.quietInboxKeywords, cleaned] });
    }
    setKeywordDraft('');
  };

  const removeKeyword = (kw: string) => {
    onUpdate({
      quietInboxKeywords: focus.quietInboxKeywords.filter((k) => k !== kw),
    });
  };

  const scheduleLabels: Record<'morning' | 'work' | 'night', string> = {
    morning: 'Morning Guard',
    work: 'Deep Work',
    night: 'Night Redline',
  };

  return (
    <div className="flex flex-col gap-6" data-testid="step-2-focus">
      <div>
        <div className="text-[12px] font-medium text-[#9CA3AF]">
          Step {stepIndex} of {totalSteps} · Redline Core
        </div>
        <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
          Deep Screen-Time & Focus Audit
        </h2>
        <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
          Define your daily screen ceiling, distraction triggers, app limits, enforcement level, and Quiet Inbox rules.
        </p>
      </div>

      {/* Current vs Target Screen Time */}
      <section className="flex flex-col gap-5 rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#F3F4F6]">
              Current Daily Screen-Time Average
            </span>
            {weeklyHoursSaved > 0 && (
              <span className="font-mono-clock rounded-md border border-[#E53935]/35 bg-[#E53935]/10 px-2 py-0.5 text-[11px] font-semibold text-[#F3F4F6]">
                ~{weeklyHoursSaved}h reclaimed / week
              </span>
            )}
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {CURRENT_AVG_OPTIONS.map((opt) => {
              const active = focus.currentScreenTimeAvg === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`current-screen-avg-${opt.id}`}
                  aria-pressed={active}
                  onClick={() => onUpdate({ currentScreenTimeAvg: opt.id })}
                  className={`font-mono-clock h-10 rounded-xl border text-[12px] font-semibold transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                      : 'border-white/8 bg-[#0D0E12]/70 text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-white/8 pt-4">
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="daily-budget-slider" className="text-[14px] font-medium text-[#F3F4F6]">
              Target Redline Daily Budget
            </label>
            <div className="font-mono-clock text-[22px] font-semibold text-[#F3F4F6]">
              {focus.dailyBudgetMinutes}{' '}
              <span className="text-[13px] font-normal text-[#9CA3AF]">min</span>
            </div>
          </div>
          <input
            id="daily-budget-slider"
            type="range"
            min={60}
            max={300}
            step={15}
            value={focus.dailyBudgetMinutes}
            onChange={(e) => onUpdate({ dailyBudgetMinutes: Number(e.target.value) })}
            className="mt-3.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#1C1F27] accent-[#E53935]"
          />
          <div className="mt-2 flex justify-between font-mono-clock text-[11px] text-[#9CA3AF]">
            <span>60m</span>
            <span>150m</span>
            <span>300m</span>
          </div>
        </div>
      </section>

      {/* Biggest Distraction Triggers */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Biggest Distraction Triggers</h3>
        <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
          Select all patterns you want Redline to intercept automatically.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DISTRACTION_TRIGGERS.map((trigger) => {
            const active = focus.distractionTriggers.includes(trigger.id);
            return (
              <button
                key={trigger.id}
                type="button"
                data-testid={`trigger-${trigger.id}`}
                aria-pressed={active}
                onClick={() => toggleTrigger(trigger.id)}
                className={`min-h-[38px] rounded-xl border px-3.5 text-[12px] font-medium transition-colors ${
                  active
                    ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                    : 'border-white/8 bg-[#0D0E12]/70 text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {trigger.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Apps to Limit + Per-App Minute Caps + Custom App Input */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <h3 className="text-[14px] font-semibold text-[#F3F4F6]">
          Apps to Limit & Per-App Caps
        </h3>
        <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
          Toggle distracting apps and set daily minute limits or add any custom app.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {DISTRACTING_APPS_CATALOG.map((app) => {
            const selected = focus.blockedApps.includes(app.id);
            const limit = focus.perAppLimitsMinutes[app.id] ?? app.defaultLimitMin;
            return (
              <div
                key={app.id}
                className={`flex flex-col justify-between rounded-xl border p-3 transition-colors ${
                  selected
                    ? 'border-[#E53935]/60 bg-[#1C1F27]'
                    : 'border-white/8 bg-[#0D0E12]/60'
                }`}
              >
                <button
                  type="button"
                  data-testid={`block-app-${app.id}`}
                  aria-pressed={selected}
                  onClick={() => onToggleApp(app.id, app.defaultLimitMin)}
                  className="flex w-full items-center justify-between text-start text-[13px] font-medium text-[#F3F4F6]"
                >
                  <span>{app.label}</span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      selected ? 'bg-[#E53935]' : 'bg-white/15'
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {selected && (
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/8 pt-2.5">
                    <span className="text-[11px] text-[#9CA3AF]">Cap</span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={5}
                        max={180}
                        step={5}
                        value={limit}
                        aria-label={`${app.label} daily cap in minutes`}
                        onChange={(e) => updateAppLimit(app.id, Number(e.target.value))}
                        className="font-mono-clock h-7 w-13 rounded-lg border border-white/10 bg-[#0D0E12] px-1.5 text-center text-[12px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
                      />
                      <span className="font-mono-clock text-[11px] text-[#9CA3AF]">m</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Custom App Blocker Form */}
        <form onSubmit={addCustomApp} className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/8 pt-4">
          <input
            type="text"
            data-testid="custom-blocked-app-input"
            value={customAppName}
            onChange={(e) => setCustomAppName(e.target.value)}
            placeholder="Add custom app (e.g., Twitch, Telegram)..."
            aria-label="Add custom app to limit"
            className="h-9 min-w-[180px] flex-1 rounded-xl border border-white/10 bg-[#0D0E12] px-3 text-[12px] text-[#F3F4F6] placeholder:text-[#9CA3AF] outline-none focus:border-[#E53935]"
          />
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={5}
              max={180}
              step={5}
              value={customAppLimit}
              onChange={(e) => setCustomAppLimit(Number(e.target.value) || 20)}
              aria-label="Custom app minute limit"
              className="font-mono-clock h-9 w-16 rounded-xl border border-white/10 bg-[#0D0E12] px-2 text-center text-[12px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
            />
            <span className="font-mono-clock text-[11px] text-[#9CA3AF]">min</span>
          </div>
          <button
            type="submit"
            data-testid="custom-blocked-app-submit"
            disabled={!customAppName.trim()}
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/12 bg-[#1C1F27] px-3 text-[12px] font-medium text-[#F3F4F6] hover:border-white/25 disabled:opacity-40"
          >
            <Plus size={13} aria-hidden="true" />
            <span>Add App</span>
          </button>
        </form>

        {focus.customBlockedApps.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {focus.customBlockedApps.map((item) => (
              <span
                key={item.name}
                className="inline-flex items-center gap-2 rounded-lg border border-[#E53935]/40 bg-[#1C1F27] px-2.5 py-1 text-[12px] text-[#F3F4F6]"
              >
                <span>{item.name}</span>
                <span className="font-mono-clock text-[11px] text-[#9CA3AF]">
                  {item.dailyLimitMinutes}m
                </span>
                <button
                  type="button"
                  onClick={() => removeCustomApp(item.name)}
                  aria-label={`Remove ${item.name}`}
                  className="text-[#9CA3AF] hover:text-[#E53935]"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Enforcement Strictness & 4 Blocking Toggles */}
      <section className="flex flex-col gap-4 rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div>
          <div className="flex items-center gap-2">
            <Shield size={15} className="text-[#E53935]" aria-hidden="true" />
            <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Enforcement & Blocking</h3>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(
              [
                {
                  id: 'balanced' as FocusStrictness,
                  title: 'Balanced Discipline',
                  desc: 'Awareness prompt + gentle cooldown when caps hit',
                },
                {
                  id: 'strict_zero_bypass' as FocusStrictness,
                  title: 'Zero-Bypass Strict Mode',
                  desc: 'PIN / Biometric lock prevents disabling caps mid-day',
                },
              ]
            ).map((opt) => {
              const active = focus.strictness === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`strictness-${opt.id}`}
                  aria-pressed={active}
                  onClick={() => onUpdate({ strictness: opt.id })}
                  className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-start transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27]'
                      : 'border-white/8 bg-[#0D0E12]/70 hover:border-white/15'
                  }`}
                >
                  <Lock
                    size={15}
                    className={active ? 'mt-0.5 shrink-0 text-[#E53935]' : 'mt-0.5 shrink-0 text-[#9CA3AF]'}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-[13px] font-semibold text-[#F3F4F6]">{opt.title}</div>
                    <div className="mt-0.5 text-[11px] text-[#9CA3AF]">{opt.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {(
            [
              {
                key: 'blockShortsAndReels' as const,
                label: 'Block Shorts & Reels',
                desc: 'Eliminate infinite short-video loops inside social apps',
              },
              {
                key: 'blockDistractingWebsites' as const,
                label: 'Block Distracting Websites',
                desc: 'Social & news domains blocked to stop browser workarounds',
              },
              {
                key: 'autoZenDuringFocus' as const,
                label: 'Auto-Zen during Focus Mode',
                desc: 'Switch home screen to pure text focus list automatically',
              },
              {
                key: 'syncWithDnd' as const,
                label: 'Sync with Do Not Disturb',
                desc: 'Auto-silence non-urgent alerts during active focus blocks',
              },
            ]
          ).map((item) => {
            const active = focus[item.key];
            return (
              <button
                key={item.key}
                type="button"
                role="switch"
                aria-checked={active}
                onClick={() => onUpdate({ [item.key]: !active })}
                className={`flex min-h-[72px] flex-col justify-between rounded-xl border p-3.5 text-start transition-colors ${
                  active
                    ? 'border-[#E53935]/50 bg-[#1C1F27]'
                    : 'border-white/8 bg-[#0D0E12]/70'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[#F3F4F6]">{item.label}</span>
                  <span
                    className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                      active ? 'bg-[#E53935]' : 'bg-white/15'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full bg-white"
                      style={{ marginInlineStart: active ? 'auto' : '0' }}
                    />
                  </span>
                </div>
                <span className="mt-1 text-[11px] text-[#9CA3AF]">{item.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Editable Schedules (Pre-filled from Step 1 wake/sleep times) */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Focus & Night Schedules</h3>
        <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
          Pre-filled from your Step 1 wake-up and bedtime — adjust any window freely.
        </p>
        <div className="mt-3.5 flex flex-col gap-2.5">
          {focus.schedules.map((win) => (
            <div
              key={win.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#1C1F27]/70 px-4 py-3"
            >
              <button
                type="button"
                role="switch"
                aria-checked={win.enabled}
                onClick={() => updateSchedule(win.id, { enabled: !win.enabled })}
                className="flex items-center gap-3 text-[13px] font-medium text-[#F3F4F6]"
              >
                <span
                  className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                    win.enabled ? 'bg-[#E53935]' : 'bg-white/15'
                  }`}
                >
                  <span
                    className="h-4 w-4 rounded-full bg-white"
                    style={{ marginInlineStart: win.enabled ? 'auto' : '0' }}
                  />
                </span>
                <span>{scheduleLabels[win.id]}</span>
              </button>

              <div className="flex items-center gap-2 font-mono-clock text-[12px]">
                <input
                  type="time"
                  data-testid={`schedule-${win.id}-start`}
                  value={win.start}
                  disabled={!win.enabled}
                  aria-label={`${win.id} start`}
                  onChange={(e) => updateSchedule(win.id, { start: e.target.value })}
                  className="h-9 rounded-lg border border-white/10 bg-[#0D0E12] px-2.5 text-[#F3F4F6] disabled:opacity-40"
                />
                <span className="text-[#9CA3AF]">→</span>
                <input
                  type="time"
                  data-testid={`schedule-${win.id}-end`}
                  value={win.end}
                  disabled={!win.enabled}
                  aria-label={`${win.id} end`}
                  onChange={(e) => updateSchedule(win.id, { end: e.target.value })}
                  className="h-9 rounded-lg border border-white/10 bg-[#0D0E12] px-2.5 text-[#F3F4F6] disabled:opacity-40"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quiet Inbox Urgent Bypass Keywords */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex items-center gap-2">
          <Bell size={15} className="text-[#9CA3AF]" aria-hidden="true" />
          <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Quiet Inbox Urgent Keywords</h3>
        </div>
        <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
          Notifications matching these words bypass Quiet Inbox immediately even in Focus Mode.
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {focus.quietInboxKeywords.map((kw) => (
            <span
              key={kw}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1C1F27] px-2.5 py-1 text-[12px] text-[#F3F4F6]"
            >
              <span>{kw}</span>
              <button
                type="button"
                onClick={() => removeKeyword(kw)}
                aria-label={`Remove keyword ${kw}`}
                className="text-[#9CA3AF] hover:text-[#E53935]"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>

        <form onSubmit={addKeyword} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            data-testid="quiet-keyword-input"
            value={keywordDraft}
            onChange={(e) => setKeywordDraft(e.target.value)}
            placeholder="Add urgent keyword (e.g., Bank, 2FA, Flight)..."
            aria-label="Add urgent bypass keyword"
            className="h-9 flex-1 rounded-xl border border-white/10 bg-[#0D0E12] px-3 text-[12px] text-[#F3F4F6] placeholder:text-[#9CA3AF] outline-none focus:border-[#E53935]"
          />
          <button
            type="submit"
            disabled={!keywordDraft.trim()}
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/12 bg-[#1C1F27] px-3 text-[12px] font-medium text-[#F3F4F6] hover:border-white/25 disabled:opacity-40"
          >
            <Plus size={13} aria-hidden="true" />
            <span>Add</span>
          </button>
        </form>
      </section>

      {/* Personal Awareness Question */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <label htmlFor="awareness-question" className="block text-[14px] font-semibold text-[#F3F4F6]">
          Personal Awareness Prompt on Block Screen
        </label>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {AWARENESS_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onUpdate({ awarenessQuestion: preset })}
              className={`rounded-lg border px-2.5 py-1 text-[11px] transition-colors ${
                focus.awarenessQuestion === preset
                  ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                  : 'border-white/8 bg-[#0D0E12] text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
        <input
          id="awareness-question"
          type="text"
          value={focus.awarenessQuestion}
          onChange={(e) => onUpdate({ awarenessQuestion: e.target.value })}
          placeholder="Does this move me forward right now?"
          className="mt-3 h-11 w-full rounded-xl border border-white/10 bg-[#0D0E12] px-4 text-[14px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
        />
      </section>
    </div>
  );
}

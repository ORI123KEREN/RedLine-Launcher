import type { LanguageCode } from '../../core/model/types';
import {
  DISTRACTING_APPS_CATALOG,
  type DistractingAppId,
  type FocusSetupState,
} from '../../core/onboarding/types';

interface Step1FocusProps {
  language: LanguageCode;
  focus: FocusSetupState;
  stepIndex?: number;
  totalSteps?: number;
  onUpdate: (patch: Partial<FocusSetupState>) => void;
  onToggleApp: (id: DistractingAppId, defaultLimit: number) => void;
}

export function Step1Focus({
  language,
  focus,
  stepIndex = 2,
  totalSteps = 6,
  onUpdate,
  onToggleApp,
}: Step1FocusProps) {
  const isHe = language === 'he';

  const scheduleLabels: Record<'morning' | 'work' | 'night', { he: string; en: string }> = {
    morning: { he: 'בוקר', en: 'Morning' },
    work: { he: 'עבודה', en: 'Work' },
    night: { he: 'לילה', en: 'Night' },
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

  return (
    <div className="flex flex-col gap-6" data-testid="step-1-focus">
      <div>
        <div className="text-[12px] font-medium text-[#9CA3AF]">
          {isHe
            ? `שלב ${stepIndex} מתוך ${totalSteps} · משמעת דיגיטלית`
            : `Step ${stepIndex} of ${totalSteps} · Digital Discipline`}
        </div>
        <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
          {isHe ? 'זמן מסך וגבולות Redline' : 'Focus & Redline Discipline'}
        </h2>
        <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
          {isHe
            ? 'הגדר תקציב יומי, אפליקציות מסיחות וחלונות הגנה שהלאנצ׳ר ישמור עליהם אוטומטית.'
            : 'Set your daily screen-time ceiling, distracting app guardrails, and active focus windows.'}
        </p>
      </div>

      {/* Daily Screen-Time Budget Slider */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor="daily-budget-slider" className="text-[14px] font-medium text-[#F3F4F6]">
            {isHe ? 'תקציב זמן מסך יומי' : 'Daily Screen-Time Budget'}
          </label>
          <div dir="ltr" className="font-mono-clock text-[22px] font-semibold text-[#F3F4F6]">
            {focus.dailyBudgetMinutes}{' '}
            <span className="text-[13px] font-normal text-[#9CA3AF]">
              {isHe ? 'דק׳' : 'min'}
            </span>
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
          className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#1C1F27] accent-[#E53935]"
        />
        <div
          dir="ltr"
          className="mt-2 flex justify-between font-mono-clock text-[11px] text-[#9CA3AF]"
        >
          <span>60m</span>
          <span>150m</span>
          <span>300m</span>
        </div>
      </section>

      {/* Top Distracting Apps + Optional Per-App Limits */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <h3 className="text-[14px] font-medium text-[#F3F4F6]">
          {isHe ? 'אפליקציות מסיחות להגבלה' : 'Top Distracting Apps'}
        </h3>
        <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
          {isHe
            ? 'סמן אפליקציות והתאם מגבלת דקות יומית לכל אחת'
            : 'Select apps and set optional daily minute limits'}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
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
                    <span className="text-[11px] text-[#9CA3AF]">
                      {isHe ? 'גבול יומי' : 'Daily cap'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={5}
                        max={180}
                        step={5}
                        value={limit}
                        aria-label={`${app.label} ${isHe ? 'דקות' : 'minutes'}`}
                        onChange={(e) => updateAppLimit(app.id, Number(e.target.value))}
                        className="font-mono-clock h-7 w-14 rounded-lg border border-white/10 bg-[#0D0E12] px-2 text-center text-[12px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
                      />
                      <span className="font-mono-clock text-[11px] text-[#9CA3AF]">m</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Guardrail Toggles */}
      <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {(
          [
            {
              key: 'blockShortsAndReels' as const,
              labelHe: 'חסימת Shorts ו-Reels',
              labelEn: 'Block Shorts & Reels',
              descHe: 'מניעת גלילה אינסופית בווידאו קצר',
              descEn: 'Eliminate infinite short-video loops',
            },
            {
              key: 'blockDistractingWebsites' as const,
              labelHe: 'חסימת אתרי חדשות ורשתות',
              labelEn: 'Block Social & News Sites',
              descHe: 'מונע עקיפה דרך הדפדפן',
              descEn: 'Prevents browser workarounds',
            },
            {
              key: 'syncWithDnd' as const,
              labelHe: 'סנכרון עם נא לא להפריע',
              labelEn: 'Sync with Do Not Disturb',
              descHe: 'השתקה אוטומטית בחלונות פוקוס',
              descEn: 'Auto-silence during focus blocks',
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
              className={`flex min-h-[78px] flex-col justify-between rounded-2xl border p-4 text-start transition-colors ${
                active
                  ? 'border-[#E53935]/50 bg-[#1C1F27]'
                  : 'border-white/8 bg-[#15171E]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#F3F4F6]">
                  {isHe ? item.labelHe : item.labelEn}
                </span>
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
              <span className="mt-1.5 text-[11px] text-[#9CA3AF]">
                {isHe ? item.descHe : item.descEn}
              </span>
            </button>
          );
        })}
      </section>

      {/* Schedule Presets (Morning / Work / Night) */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <h3 className="text-[14px] font-medium text-[#F3F4F6]">
          {isHe ? 'חלונות משמעת קבועים' : 'Schedule Presets'}
        </h3>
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
                <span>{isHe ? scheduleLabels[win.id].he : scheduleLabels[win.id].en}</span>
              </button>

              <div dir="ltr" className="flex items-center gap-2 font-mono-clock text-[12px]">
                <input
                  type="time"
                  value={win.start}
                  disabled={!win.enabled}
                  aria-label={`${win.id} start`}
                  onChange={(e) => updateSchedule(win.id, { start: e.target.value })}
                  className="h-9 rounded-lg border border-white/10 bg-[#0D0E12] px-2.5 text-[#F3F4F6] disabled:opacity-40"
                />
                <span className="text-[#9CA3AF]">→</span>
                <input
                  type="time"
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

      {/* Personal Awareness Question */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <label htmlFor="awareness-question" className="block text-[14px] font-medium text-[#F3F4F6]">
          {isHe ? 'שאלת מודעות אישית במסך החסימה' : 'Personal Awareness Prompt on Block Screen'}
        </label>
        <input
          id="awareness-question"
          type="text"
          value={focus.awarenessQuestion}
          onChange={(e) => onUpdate({ awarenessQuestion: e.target.value })}
          placeholder={
            isHe ? 'האם זה באמת מקדם אותי עכשיו?' : 'Does this move me forward right now?'
          }
          className="mt-3 h-11 w-full rounded-xl border border-white/10 bg-[#0D0E12] px-4 text-[14px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
        />
      </section>
    </div>
  );
}

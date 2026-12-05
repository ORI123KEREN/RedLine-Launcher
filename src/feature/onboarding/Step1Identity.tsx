import { Clock, Globe, Moon, Palette, Sun, User } from 'lucide-react';
import {
  APP_LANGUAGE_OPTIONS,
  type ClockFormat,
  type IdentitySetupState,
  type LifestyleRole,
  type UnitSystem,
  type VisualThemePref,
} from '../../core/onboarding/types';

interface Step1IdentityProps {
  identity: IdentitySetupState;
  stepIndex?: number;
  totalSteps?: number;
  onUpdate: (patch: Partial<IdentitySetupState>) => void;
}

const LIFESTYLE_ROLES: { id: LifestyleRole; title: string; desc: string }[] = [
  { id: 'student', title: 'Student', desc: 'Classes, study blocks, and exams' },
  { id: 'tech_office', title: 'Office & Tech', desc: 'Workdays, deep focus, and commutes' },
  { id: 'founder_freelance', title: 'Self-Employed', desc: 'Flexible hours and independent work' },
  { id: 'athlete_active', title: 'Active & Training', desc: 'Built around workouts and recovery' },
  { id: 'shift_variable', title: 'Shift Schedule', desc: 'Changing hours and sleep windows' },
];

const VISUAL_THEMES: {
  id: VisualThemePref;
  title: string;
  desc: string;
  swatch: string;
  ring: string;
}[] = [
  {
    id: 'dark_charcoal',
    title: 'Dark Charcoal',
    desc: 'Calm matte dark — easy on the eyes',
    swatch: '#0D0E12',
    ring: '#2A2D37',
  },
  {
    id: 'amoled_black',
    title: 'True Black',
    desc: 'Pure black for OLED screens and battery life',
    swatch: '#000000',
    ring: '#262626',
  },
  {
    id: 'clean_light',
    title: 'Clean Light',
    desc: 'Crisp and bright for daytime clarity',
    swatch: '#F3F4F6',
    ring: '#CBD5E1',
  },
];

export function Step1Identity({
  identity,
  stepIndex = 1,
  totalSteps = 6,
  onUpdate,
}: Step1IdentityProps) {
  return (
    <div className="flex flex-col gap-6" data-testid="step-1-identity">
      <div>
        <div className="text-[12px] font-medium text-[#9CA3AF]">
          Step {stepIndex} of {totalSteps} · Basics
        </div>
        <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
          Language, time, and daily rhythm
        </h2>
        <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
          Tell Redline when your day starts and ends, and how you like your phone to look.
        </p>
      </div>

      {/* Preferred App Language */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex items-center gap-2">
          <Globe size={16} className="text-[#E53935]" aria-hidden="true" />
          <h3 className="text-[14px] font-semibold text-[#F3F4F6]">App Language</h3>
        </div>
        <p className="mt-1 text-[12px] text-[#9CA3AF]">
          Saved to your Android setup so menus and reminders appear in your language.
        </p>
        <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {APP_LANGUAGE_OPTIONS.map((lang) => {
            const active = identity.preferredAppLanguage === lang.id;
            return (
              <button
                key={lang.id}
                type="button"
                data-testid={`app-lang-${lang.id}`}
                aria-pressed={active}
                onClick={() => onUpdate({ preferredAppLanguage: lang.id })}
                className={`flex min-h-[52px] items-center justify-between rounded-xl border px-3.5 py-2.5 text-start transition-colors ${
                  active
                    ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                    : 'border-white/8 bg-[#0D0E12]/70 text-[#9CA3AF] hover:border-white/15 hover:text-[#F3F4F6]'
                }`}
              >
                <span className="text-[13px] font-semibold text-[#F3F4F6]">{lang.label}</span>
                <span className="text-[12px] text-[#9CA3AF]">{lang.nativeLabel}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Units & Clock Format */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
          <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Measurement Units</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(
              [
                { id: 'metric' as UnitSystem, label: 'Metric', sub: 'kg / cm' },
                { id: 'imperial' as UnitSystem, label: 'Imperial', sub: 'lbs / ft' },
              ]
            ).map((unit) => {
              const active = identity.unitSystem === unit.id;
              return (
                <button
                  key={unit.id}
                  type="button"
                  data-testid={`unit-system-${unit.id}`}
                  aria-pressed={active}
                  onClick={() => onUpdate({ unitSystem: unit.id })}
                  className={`flex flex-col rounded-xl border px-3.5 py-3 text-start transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27]'
                      : 'border-white/8 bg-[#0D0E12]/70 hover:border-white/15'
                  }`}
                >
                  <span className="text-[13px] font-semibold text-[#F3F4F6]">{unit.label}</span>
                  <span className="font-mono-clock mt-0.5 text-[11px] text-[#9CA3AF]">
                    {unit.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
          <div className="flex items-center gap-2">
            <Clock size={15} className="text-[#9CA3AF]" aria-hidden="true" />
            <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Clock Format</h3>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(
              [
                { id: '24h' as ClockFormat, label: '24-Hour', sub: '14:30' },
                { id: '12h' as ClockFormat, label: '12-Hour', sub: '2:30 PM' },
              ]
            ).map((fmt) => {
              const active = identity.clockFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  data-testid={`clock-format-${fmt.id}`}
                  aria-pressed={active}
                  onClick={() => onUpdate({ clockFormat: fmt.id })}
                  className={`flex flex-col rounded-xl border px-3.5 py-3 text-start transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27]'
                      : 'border-white/8 bg-[#0D0E12]/70 hover:border-white/15'
                  }`}
                >
                  <span className="text-[13px] font-semibold text-[#F3F4F6]">{fmt.label}</span>
                  <span className="font-mono-clock mt-0.5 text-[11px] text-[#9CA3AF]">
                    {fmt.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Daily Rhythm: Wake-Up & Bedtime */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Your Day</h3>
        <p className="mt-1 text-[12px] text-[#9CA3AF]">
          Sets your morning focus and bedtime quiet hours automatically.
        </p>
        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0D0E12]/70 px-4 py-3">
            <label htmlFor="wake-time-input" className="flex items-center gap-2.5 text-[13px] font-medium text-[#F3F4F6]">
              <Sun size={15} className="text-[#9CA3AF]" aria-hidden="true" />
              <span>Wake Up</span>
            </label>
            <input
              id="wake-time-input"
              data-testid="wake-time-input"
              type="time"
              value={identity.wakeTime}
              onChange={(e) => onUpdate({ wakeTime: e.target.value })}
              className="font-mono-clock h-9 rounded-lg border border-white/10 bg-[#15171E] px-2.5 text-[13px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
            />
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0D0E12]/70 px-4 py-3">
            <label htmlFor="bed-time-input" className="flex items-center gap-2.5 text-[13px] font-medium text-[#F3F4F6]">
              <Moon size={15} className="text-[#E53935]" aria-hidden="true" />
              <span>Bedtime</span>
            </label>
            <input
              id="bed-time-input"
              data-testid="bed-time-input"
              type="time"
              value={identity.bedTime}
              onChange={(e) => onUpdate({ bedTime: e.target.value })}
              className="font-mono-clock h-9 rounded-lg border border-white/10 bg-[#15171E] px-2.5 text-[13px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
            />
          </div>
        </div>
      </section>

      {/* Primary Routine */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex items-center gap-2">
          <User size={15} className="text-[#9CA3AF]" aria-hidden="true" />
          <h3 className="text-[14px] font-semibold text-[#F3F4F6]">What Best Fits Your Day?</h3>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {LIFESTYLE_ROLES.map((role) => {
            const active = identity.lifestyleRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                data-testid={`lifestyle-${role.id}`}
                aria-pressed={active}
                onClick={() => onUpdate({ lifestyleRole: role.id })}
                className={`flex flex-col rounded-xl border p-3.5 text-start transition-colors ${
                  active
                    ? 'border-[#E53935] bg-[#1C1F27]'
                    : 'border-white/8 bg-[#0D0E12]/70 hover:border-white/15'
                }`}
              >
                <span className="text-[13px] font-semibold text-[#F3F4F6]">{role.title}</span>
                <span className="mt-0.5 text-[11px] leading-snug text-[#9CA3AF]">{role.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Appearance */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex items-center gap-2">
          <Palette size={15} className="text-[#9CA3AF]" aria-hidden="true" />
          <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Appearance</h3>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {VISUAL_THEMES.map((theme) => {
            const active = identity.visualTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                data-testid={`visual-theme-${theme.id}`}
                aria-pressed={active}
                onClick={() => onUpdate({ visualTheme: theme.id })}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-start transition-colors ${
                  active
                    ? 'border-[#E53935] bg-[#1C1F27]'
                    : 'border-white/8 bg-[#0D0E12]/70 hover:border-white/15'
                }`}
              >
                <span
                  className="mt-0.5 h-6 w-6 shrink-0 rounded-lg border"
                  style={{ backgroundColor: theme.swatch, borderColor: theme.ring }}
                  aria-hidden="true"
                />
                <div>
                  <div className="text-[13px] font-semibold text-[#F3F4F6]">{theme.title}</div>
                  <div className="mt-0.5 text-[11px] leading-snug text-[#9CA3AF]">{theme.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Clock, Dumbbell, Flame, Layers, Zap } from 'lucide-react';
import {
  PUSH_UP_GOAL_PRESETS,
  WORKOUT_STYLES,
  computePushUpSetPlan,
} from '../../core/daily/training';
import type {
  EquipmentId,
  FitnessLevel,
  MaxPushUpsBracket,
  TrainingSetupState,
  TrainingTimePref,
} from '../../core/onboarding/types';

interface Step4TrainingProps {
  training: TrainingSetupState;
  stepIndex?: number;
  totalSteps?: number;
  onUpdate: (patch: Partial<TrainingSetupState>) => void;
}

const FITNESS_LEVELS: { id: FitnessLevel; title: string; desc: string }[] = [
  { id: 'beginner', title: 'Beginner', desc: 'Building consistency & crisp form' },
  { id: 'intermediate', title: 'Intermediate', desc: 'Structured weekly progressive volume' },
  { id: 'advanced', title: 'Advanced', desc: 'High work capacity & heavy intensity' },
];

const MAX_PUSHUP_BRACKETS: { id: MaxPushUpsBracket; label: string; sub: string }[] = [
  { id: 'under_10', label: '< 10 reps', sub: 'Short clean sets' },
  { id: '10_20', label: '10–20 reps', sub: 'Steady endurance' },
  { id: '20_40', label: '20–40 reps', sub: 'High volume sets' },
  { id: '40_plus', label: '40+ reps', sub: 'Elite rep capacity' },
];

const TIME_PREFS: { id: TrainingTimePref; label: string; window: string }[] = [
  { id: 'morning', label: 'Morning', window: '06:00 – 10:00' },
  { id: 'midday', label: 'Midday', window: '11:30 – 15:30' },
  { id: 'evening', label: 'Evening', window: '17:00 – 21:30' },
];

const EQUIPMENT_OPTIONS: { id: EquipmentId; label: string }[] = [
  { id: 'none', label: 'None (Bodyweight Only)' },
  { id: 'pullup_bar', label: 'Pull-up Bar' },
  { id: 'dumbbells', label: 'Dumbbells' },
  { id: 'full_gym', label: 'Full Gym Access' },
];

export function Step4Training({
  training,
  stepIndex = 4,
  totalSteps = 6,
  onUpdate,
}: Step4TrainingProps) {
  const isPresetGoal = (PUSH_UP_GOAL_PRESETS as readonly number[]).includes(
    training.dailyPushUpsGoal
  );
  const [customOpen, setCustomOpen] = useState(!isPresetGoal);
  const [customDraft, setCustomDraft] = useState(String(training.dailyPushUpsGoal));

  const setPlan = useMemo(
    () => computePushUpSetPlan(training.dailyPushUpsGoal, training.maxPushUpsInOneSet),
    [training.dailyPushUpsGoal, training.maxPushUpsInOneSet]
  );

  const toggleEquipment = (id: EquipmentId) => {
    if (id === 'none') {
      onUpdate({ equipment: ['none'] });
      return;
    }
    const withoutNone = training.equipment.filter((e) => e !== 'none');
    const exists = withoutNone.includes(id);
    const next = exists ? withoutNone.filter((e) => e !== id) : [...withoutNone, id];
    onUpdate({ equipment: next.length > 0 ? next : ['none'] });
  };

  const handleCustomGoalChange = (raw: string) => {
    setCustomDraft(raw);
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 5 && parsed <= 1000) {
      onUpdate({ dailyPushUpsGoal: Math.round(parsed) });
    }
  };

  return (
    <div className="flex flex-col gap-6" data-testid="step-4-training">
      <div>
        <div className="text-[12px] font-medium text-[#9CA3AF]">
          Step {stepIndex} of {totalSteps} · Training & Push-Ups
        </div>
        <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
          Training & Push-Ups Profile
        </h2>
        <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
          Calibrate your daily push-up volume, workout split, and equipment. Redline turns this into
          a 1-tap Daily Hub tracker and links completed sessions to your nutrition and outfit
          recommendations.
        </p>
      </div>

      {/* Fitness Level */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex items-center gap-2">
          <Zap size={15} className="text-[#E53935]" aria-hidden="true" />
          <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Current Fitness Level</h3>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {FITNESS_LEVELS.map((lvl) => {
            const active = training.fitnessLevel === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                aria-pressed={active}
                data-testid={`fitness-level-${lvl.id}`}
                onClick={() => onUpdate({ fitnessLevel: lvl.id })}
                className={`flex flex-col rounded-xl border p-3.5 text-start transition-colors ${
                  active
                    ? 'border-[#E53935] bg-[#1C1F27]'
                    : 'border-white/8 bg-[#0D0E12]/60 hover:border-white/18'
                }`}
              >
                <span className="text-[14px] font-semibold text-[#F3F4F6]">{lvl.title}</span>
                <span className="mt-1 text-[12px] text-[#9CA3AF]">{lvl.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Daily Push-Ups Goal + Current Max + Live Set Breakdown */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Flame size={15} className="text-[#E53935]" aria-hidden="true" />
              <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Daily Push-Ups Target</h3>
            </div>
            <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
              Pick your daily rep target and single-set max — Redline breaks it into crisp working
              sets automatically.
            </p>
          </div>
          <div
            data-testid="pushup-set-plan-preview"
            className="rounded-xl border border-[#E53935]/40 bg-[#1C1F27] px-3.5 py-2 text-end"
          >
            <div className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
              Suggested Set Plan
            </div>
            <div className="font-mono-clock mt-0.5 text-[15px] font-semibold text-[#F3F4F6]">
              {setPlan.label}
            </div>
          </div>
        </div>

        {/* Goal Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {PUSH_UP_GOAL_PRESETS.map((goal) => {
            const active = !customOpen && training.dailyPushUpsGoal === goal;
            return (
              <button
                key={goal}
                type="button"
                aria-pressed={active}
                data-testid={`pushup-goal-${goal}`}
                onClick={() => {
                  setCustomOpen(false);
                  setCustomDraft(String(goal));
                  onUpdate({ dailyPushUpsGoal: goal });
                }}
                className={`font-mono-clock min-h-[42px] rounded-xl border px-4 py-2 text-[14px] font-semibold transition-colors ${
                  active
                    ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                    : 'border-white/8 bg-[#0D0E12]/60 text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {goal} reps
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={customOpen}
            data-testid="pushup-goal-custom"
            onClick={() => setCustomOpen(true)}
            className={`min-h-[42px] rounded-xl border px-4 py-2 text-[13px] font-medium transition-colors ${
              customOpen
                ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                : 'border-white/8 bg-[#0D0E12]/60 text-[#9CA3AF] hover:text-[#F3F4F6]'
            }`}
          >
            Custom
          </button>
          {customOpen && (
            <input
              type="number"
              min={5}
              max={1000}
              step={5}
              value={customDraft}
              onChange={(e) => handleCustomGoalChange(e.target.value)}
              aria-label="Custom daily push-ups target"
              data-testid="pushup-goal-custom-input"
              className="font-mono-clock h-[42px] w-24 rounded-xl border border-[#E53935]/60 bg-[#0D0E12] px-3 text-[14px] font-semibold text-[#F3F4F6] outline-none"
            />
          )}
        </div>

        {/* Max Push-Ups in One Set */}
        <div className="mt-5 border-t border-white/8 pt-4">
          <div className="text-[12px] font-medium text-[#9CA3AF]">
            Current Max Push-Ups in One Clean Set
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MAX_PUSHUP_BRACKETS.map((b) => {
              const active = training.maxPushUpsInOneSet === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={active}
                  data-testid={`max-pushups-${b.id}`}
                  onClick={() => onUpdate({ maxPushUpsInOneSet: b.id })}
                  className={`flex flex-col rounded-xl border px-3 py-2.5 text-start transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27]'
                      : 'border-white/8 bg-[#0D0E12]/60 hover:border-white/18'
                  }`}
                >
                  <span className="font-mono-clock text-[13px] font-semibold text-[#F3F4F6]">
                    {b.label}
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#9CA3AF]">{b.sub}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workout Split */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex items-center gap-2">
          <Dumbbell size={15} className="text-[#E53935]" aria-hidden="true" />
          <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Workout Split</h3>
        </div>
        <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
          Pre-populates your Daily Hub workout checklist with tailored exercises and sets.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {WORKOUT_STYLES.map((style) => {
            const active = training.workoutStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                aria-pressed={active}
                data-testid={`workout-style-${style.id}`}
                onClick={() => onUpdate({ workoutStyle: style.id })}
                className={`flex flex-col rounded-xl border p-3.5 text-start transition-colors ${
                  active
                    ? 'border-[#E53935] bg-[#1C1F27]'
                    : 'border-white/8 bg-[#0D0E12]/60 hover:border-white/18'
                }`}
              >
                <span className="text-[14px] font-semibold text-[#F3F4F6]">{style.labelEn}</span>
                <span className="mt-1 text-[12px] leading-snug text-[#9CA3AF]">{style.descEn}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Weekly Frequency & Preferred Training Time */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Weekly Training Days</h3>
            <span className="font-mono-clock text-[13px] font-semibold text-[#E53935]">
              {training.weeklyTrainingDays} days / wk
            </span>
          </div>
          <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
            Automatically syncs with your Mifflin-St Jeor calorie target.
          </p>
          <div className="mt-3.5 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((day) => {
              const active = training.weeklyTrainingDays === day;
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={active}
                  data-testid={`training-days-${day}`}
                  onClick={() => onUpdate({ weeklyTrainingDays: day })}
                  className={`font-mono-clock h-10 rounded-xl border text-[13px] font-semibold transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                      : 'border-white/8 bg-[#0D0E12]/60 text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
          <div className="flex items-center gap-2">
            <Clock size={15} className="text-[#E53935]" aria-hidden="true" />
            <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Preferred Workout Time</h3>
          </div>
          <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
            Helps Redline time your pre/post-workout protein and athleisure outfit tips.
          </p>
          <div className="mt-3.5 grid grid-cols-3 gap-2">
            {TIME_PREFS.map((pref) => {
              const active = training.preferredTime === pref.id;
              return (
                <button
                  key={pref.id}
                  type="button"
                  aria-pressed={active}
                  data-testid={`training-time-${pref.id}`}
                  onClick={() => onUpdate({ preferredTime: pref.id })}
                  className={`flex flex-col rounded-xl border px-3 py-2.5 text-start transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27]'
                      : 'border-white/8 bg-[#0D0E12]/60 hover:border-white/18'
                  }`}
                >
                  <span className="text-[13px] font-semibold text-[#F3F4F6]">{pref.label}</span>
                  <span className="font-mono-clock mt-0.5 text-[10px] text-[#9CA3AF]">
                    {pref.window}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Available Equipment */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex items-center gap-2">
          <Layers size={15} className="text-[#E53935]" aria-hidden="true" />
          <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Available Equipment</h3>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {EQUIPMENT_OPTIONS.map((item) => {
            const active = training.equipment.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                data-testid={`equipment-${item.id}`}
                onClick={() => toggleEquipment(item.id)}
                className={`min-h-[40px] rounded-xl border px-4 py-2 text-[13px] font-medium transition-colors ${
                  active
                    ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                    : 'border-white/8 bg-[#0D0E12]/60 text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

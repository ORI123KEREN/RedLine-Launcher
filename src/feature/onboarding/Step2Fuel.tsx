import { useMemo } from 'react';
import { calculateNutritionTargets } from '../../core/onboarding/nutritionCalc';
import type {
  DietaryPrefId,
  NutritionGoal,
  NutritionSetupState,
  NutritionStruggleId,
  SimpleNutritionFocus,
  UnitSystem,
} from '../../core/onboarding/types';

interface Step2FuelProps {
  unitSystem: UnitSystem;
  nutrition: NutritionSetupState;
  stepIndex?: number;
  totalSteps?: number;
  onUpdate: (patch: Partial<NutritionSetupState>) => void;
}

const GOALS: { id: NutritionGoal; title: string; sub: string }[] = [
  { id: 'cut', title: 'Fat Loss (Cut)', sub: 'Controlled deficit preserving lean muscle' },
  { id: 'maintain', title: 'Maintain & Perform', sub: 'Steady daily energy & recovery' },
  { id: 'lean_bulk', title: 'Lean Bulk', sub: 'Modest surplus for clean strength gains' },
  { id: 'clean_eating', title: 'Clean Eating', sub: 'Whole-food consistency & steady glucose' },
];

const SIMPLE_FOCUS_OPTIONS: {
  id: SimpleNutritionFocus;
  title: string;
  desc: string;
}[] = [
  {
    id: 'structured_meals',
    title: 'Structured Eating',
    desc: 'Consistent daily meal rhythm without weighing food',
  },
  {
    id: 'protein_focus',
    title: 'Protein Focus',
    desc: 'Prioritize quality protein at every meal plus hydration',
  },
  {
    id: 'manual_calories',
    title: 'Manual Calorie Target',
    desc: 'Set your own daily calorie ceiling with zero body metrics',
  },
];

const DIETARY_PREFS: { id: DietaryPrefId; label: string }[] = [
  { id: 'none', label: 'No Restrictions' },
  { id: 'high_protein', label: 'High Protein' },
  { id: 'kosher', label: 'Kosher' },
  { id: 'halal', label: 'Halal' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'dairy_free', label: 'Dairy-Free' },
  { id: 'gluten_free', label: 'Gluten-Free' },
];

const STRUGGLES: { id: NutritionStruggleId; label: string }[] = [
  { id: 'late_snacking', label: 'Late-night snacking' },
  { id: 'low_protein', label: 'Not enough protein' },
  { id: 'skipping_meals', label: 'Skipping meals' },
  { id: 'portion_control', label: 'Portion control' },
  { id: 'sugar_cravings', label: 'Sugar cravings' },
];

export function Step2Fuel({
  unitSystem,
  nutrition,
  stepIndex = 3,
  totalSteps = 6,
  onUpdate,
}: Step2FuelProps) {
  const targets = useMemo(() => calculateNutritionTargets(nutrition), [nutrition]);
  const isSimple = nutrition.mode === 'simple';
  const isImperial = unitSystem === 'imperial';

  // Imperial display helpers (stored canonically in cm & kg)
  const totalInches = Math.round(nutrition.heightCm / 2.54);
  const heightFeet = Math.floor(totalInches / 12);
  const heightInchesRem = totalInches % 12;
  const weightLbs = Math.round(nutrition.weightKg * 2.20462);

  const handleImperialHeightChange = (ft: number, inches: number) => {
    const safeFt = Math.max(4, Math.min(7, ft));
    const safeIn = Math.max(0, Math.min(11, inches));
    const cm = Math.round((safeFt * 12 + safeIn) * 2.54);
    onUpdate({ heightCm: cm });
  };

  const handleImperialWeightChange = (lbs: number) => {
    const kg = Math.max(35, Math.min(220, Math.round(lbs / 2.20462)));
    onUpdate({ weightKg: kg });
  };

  const toggleDietary = (id: DietaryPrefId) => {
    if (id === 'none') {
      onUpdate({ dietaryPreferences: ['none'] });
      return;
    }
    const withoutNone = nutrition.dietaryPreferences.filter((x) => x !== 'none');
    const exists = withoutNone.includes(id);
    const next = exists ? withoutNone.filter((x) => x !== id) : [...withoutNone, id];
    onUpdate({ dietaryPreferences: next.length > 0 ? next : ['none'] });
  };

  return (
    <div className="flex flex-col gap-6" data-testid="step-3-fuel">
      <div>
        <div className="text-[12px] font-medium text-[#9CA3AF]">
          Step {stepIndex} of {totalSteps} · Fuel & Calories
        </div>
        <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
          Fuel & Nutrition Profile
        </h2>
        <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
          Calculate exact Mifflin-St Jeor targets or switch to weight-free Simple Mode anytime.
        </p>
      </div>

      {/* Mode Switch: Exact Calculator vs Simple Mode (Skip Body Weight) */}
      <div
        role="tablist"
        aria-label="Nutrition setup mode"
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/8 bg-[#15171E] p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!isSimple}
          data-testid="fuel-mode-exact"
          onClick={() => onUpdate({ mode: 'exact' })}
          className={`flex min-h-[46px] flex-col items-center justify-center rounded-xl px-3 py-2 text-center transition-colors ${
            !isSimple
              ? 'border border-[#E53935]/50 bg-[#1C1F27] text-[#F3F4F6]'
              : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
          }`}
        >
          <span className="text-[13px] font-semibold">Exact Calculator</span>
          <span className="text-[11px] opacity-75">
            Mifflin-St Jeor ({isImperial ? 'lbs / ft' : 'kg / cm'})
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={isSimple}
          data-testid="fuel-mode-simple"
          onClick={() => onUpdate({ mode: 'simple' })}
          className={`flex min-h-[46px] flex-col items-center justify-center rounded-xl px-3 py-2 text-center transition-colors ${
            isSimple
              ? 'border border-[#E53935]/50 bg-[#1C1F27] text-[#F3F4F6]'
              : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
          }`}
        >
          <span className="text-[13px] font-semibold">Simple Mode (Skip Body Weight)</span>
          <span className="text-[11px] opacity-75">Healthy habit focus or manual kcal</span>
        </button>
      </div>

      {/* Live Automatic Targets Strip */}
      <section
        data-testid="live-nutrition-targets"
        className="grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-[#15171E] p-5"
      >
        <div>
          <div className="text-[12px] text-[#9CA3AF]">
            {isSimple && nutrition.simpleFocus === 'structured_meals'
              ? 'Meal Rhythm'
              : 'Daily Calories'}
          </div>
          <div
            data-testid="target-calories"
            className="mt-1 font-mono-clock text-[24px] font-bold tracking-tight text-[#F3F4F6] sm:text-[26px]"
          >
            {isSimple && nutrition.simpleFocus === 'structured_meals' ? (
              <>
                {nutrition.mealsPerDay}
                <span className="ms-1 text-[12px] font-normal text-[#9CA3AF]">meals</span>
              </>
            ) : (
              <>
                {targets.dailyCaloriesKcal.toLocaleString('en-US')}
                <span className="ms-1 text-[12px] font-normal text-[#9CA3AF]">kcal</span>
              </>
            )}
          </div>
        </div>

        <div className="border-s border-white/8 ps-3">
          <div className="text-[12px] text-[#9CA3AF]">Daily Protein</div>
          <div
            data-testid="target-protein"
            className="mt-1 font-mono-clock text-[24px] font-bold tracking-tight text-[#F3F4F6] sm:text-[26px]"
          >
            {targets.dailyProteinG}
            <span className="ms-1 text-[12px] font-normal text-[#9CA3AF]">g</span>
          </div>
        </div>

        <div className="border-s border-white/8 ps-3">
          <div className="text-[12px] text-[#9CA3AF]">Water Target</div>
          <div
            data-testid="target-water"
            className="mt-1 font-mono-clock text-[24px] font-bold tracking-tight text-[#F3F4F6] sm:text-[26px]"
          >
            {targets.waterLiters}
            <span className="ms-1 text-[12px] font-normal text-[#9CA3AF]">L</span>
          </div>
        </div>
      </section>

      {/* Primary Goal */}
      <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {GOALS.map((g) => {
          const active = nutrition.goal === g.id;
          return (
            <button
              key={g.id}
              type="button"
              data-testid={`fuel-goal-${g.id}`}
              aria-pressed={active}
              onClick={() => onUpdate({ goal: g.id })}
              className={`flex flex-col rounded-2xl border p-4 text-start transition-colors ${
                active
                  ? 'border-[#E53935] bg-[#1C1F27]'
                  : 'border-white/8 bg-[#15171E] hover:border-white/15'
              }`}
            >
              <span className="text-[14px] font-semibold text-[#F3F4F6]">{g.title}</span>
              <span className="mt-1 text-[11px] leading-snug text-[#9CA3AF]">{g.sub}</span>
            </button>
          );
        })}
      </section>

      {isSimple ? (
        /* SIMPLE MODE (NO BODY WEIGHT) */
        <div className="flex flex-col gap-4" data-testid="fuel-simple-panel">
          <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {SIMPLE_FOCUS_OPTIONS.map((opt) => {
              const active = nutrition.simpleFocus === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdate({ simpleFocus: opt.id })}
                  className={`flex flex-col rounded-2xl border p-4 text-start transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27]'
                      : 'border-white/8 bg-[#15171E] hover:border-white/15'
                  }`}
                >
                  <span className="text-[14px] font-semibold text-[#F3F4F6]">{opt.title}</span>
                  <span className="mt-1 text-[12px] leading-snug text-[#9CA3AF]">{opt.desc}</span>
                </button>
              );
            })}
          </section>

          {nutrition.simpleFocus === 'manual_calories' && (
            <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor="manual-kcal-input" className="text-[14px] font-medium text-[#F3F4F6]">
                  Manual Daily Calorie Target
                </label>
                <span className="font-mono-clock text-[18px] font-semibold text-[#F3F4F6]">
                  {nutrition.manualCaloriesKcal} kcal
                </span>
              </div>
              <input
                id="manual-kcal-input"
                type="range"
                min={1400}
                max={3600}
                step={50}
                value={nutrition.manualCaloriesKcal}
                onChange={(e) => onUpdate({ manualCaloriesKcal: Number(e.target.value) })}
                className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#1C1F27] accent-[#E53935]"
              />
            </section>
          )}
        </div>
      ) : (
        /* EXACT MODE BIOMETRICS (RESPECTS METRIC / IMPERIAL FROM STEP 1) */
        <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {/* Gender */}
            <div>
              <span className="block text-[12px] text-[#9CA3AF]">Gender</span>
              <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl border border-white/8 bg-[#0D0E12] p-1">
                {(
                  [
                    { id: 'male' as const, label: 'M' },
                    { id: 'female' as const, label: 'F' },
                  ]
                ).map((sex) => (
                  <button
                    key={sex.id}
                    type="button"
                    onClick={() => onUpdate({ gender: sex.id })}
                    className={`h-8 rounded-lg text-[12px] font-medium transition-colors ${
                      nutrition.gender === sex.id
                        ? 'bg-[#1C1F27] text-[#F3F4F6]'
                        : 'text-[#9CA3AF]'
                    }`}
                  >
                    {sex.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Age */}
            <div>
              <label htmlFor="bio-age" className="block text-[12px] text-[#9CA3AF]">
                Age
              </label>
              <input
                id="bio-age"
                type="number"
                min={14}
                max={95}
                value={nutrition.age}
                onChange={(e) => onUpdate({ age: Number(e.target.value) })}
                className="font-mono-clock mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-[#0D0E12] px-3 text-[14px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
              />
            </div>

            {/* Height (cm or ft/in) */}
            {isImperial ? (
              <div>
                <span className="block text-[12px] text-[#9CA3AF]">Height (ft / in)</span>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <input
                    type="number"
                    aria-label="Height feet"
                    min={4}
                    max={7}
                    value={heightFeet}
                    onChange={(e) =>
                      handleImperialHeightChange(Number(e.target.value), heightInchesRem)
                    }
                    className="font-mono-clock h-10 w-1/2 rounded-xl border border-white/10 bg-[#0D0E12] px-2.5 text-[14px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
                  />
                  <input
                    type="number"
                    aria-label="Height inches"
                    min={0}
                    max={11}
                    value={heightInchesRem}
                    onChange={(e) =>
                      handleImperialHeightChange(heightFeet, Number(e.target.value))
                    }
                    className="font-mono-clock h-10 w-1/2 rounded-xl border border-white/10 bg-[#0D0E12] px-2.5 text-[14px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label htmlFor="bio-height" className="block text-[12px] text-[#9CA3AF]">
                  Height (cm)
                </label>
                <input
                  id="bio-height"
                  type="number"
                  min={120}
                  max={230}
                  value={nutrition.heightCm}
                  onChange={(e) => onUpdate({ heightCm: Number(e.target.value) })}
                  className="font-mono-clock mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-[#0D0E12] px-3 text-[14px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
                />
              </div>
            )}

            {/* Weight (kg or lbs) */}
            {isImperial ? (
              <div>
                <label htmlFor="bio-weight-lbs" className="block text-[12px] text-[#9CA3AF]">
                  Weight (lbs)
                </label>
                <input
                  id="bio-weight-lbs"
                  type="number"
                  min={80}
                  max={480}
                  value={weightLbs}
                  onChange={(e) => handleImperialWeightChange(Number(e.target.value))}
                  className="font-mono-clock mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-[#0D0E12] px-3 text-[14px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
                />
              </div>
            ) : (
              <div>
                <label htmlFor="bio-weight" className="block text-[12px] text-[#9CA3AF]">
                  Weight (kg)
                </label>
                <input
                  id="bio-weight"
                  type="number"
                  min={35}
                  max={220}
                  value={nutrition.weightKg}
                  onChange={(e) => onUpdate({ weightKg: Number(e.target.value) })}
                  className="font-mono-clock mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-[#0D0E12] px-3 text-[14px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Dietary Preferences */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Dietary Preferences</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {DIETARY_PREFS.map((pref) => {
            const selected = nutrition.dietaryPreferences.includes(pref.id);
            return (
              <button
                key={pref.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleDietary(pref.id)}
                className={`min-h-[38px] rounded-xl border px-3.5 text-[12px] font-medium transition-colors ${
                  selected
                    ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                    : 'border-white/8 bg-[#0D0E12]/70 text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {pref.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Eating Rhythm: Meals/Day + Cooking vs Eating Out + Biggest Struggle */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
          <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Meals per Day</h3>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {([2, 3, 4, 5] as const).map((count) => {
              const active = nutrition.mealsPerDay === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => onUpdate({ mealsPerDay: count })}
                  className={`font-mono-clock h-11 rounded-xl border text-[15px] font-semibold transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                      : 'border-white/8 bg-[#0D0E12]/70 text-[#9CA3AF]'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="cooking-ratio-slider" className="text-[14px] font-semibold text-[#F3F4F6]">
              Cooking vs. Eating Out
            </label>
            <span className="font-mono-clock text-[12px] text-[#F3F4F6]">
              {nutrition.cookingRatioPct}% Home-Cooked
            </span>
          </div>
          <input
            id="cooking-ratio-slider"
            type="range"
            min={0}
            max={100}
            step={10}
            value={nutrition.cookingRatioPct}
            onChange={(e) => onUpdate({ cookingRatioPct: Number(e.target.value) })}
            className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#1C1F27] accent-[#E53935]"
          />
          <div className="mt-2 flex justify-between text-[11px] text-[#9CA3AF]">
            <span>Mostly Dining Out</span>
            <span>Balanced</span>
            <span>Home-Cooked</span>
          </div>
        </div>
      </section>

      {/* Biggest Nutrition Struggle */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Biggest Nutrition Struggle</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {STRUGGLES.map((s) => {
            const active = nutrition.biggestStruggle === s.id;
            return (
              <button
                key={s.id}
                type="button"
                data-testid={`nutrition-struggle-${s.id}`}
                aria-pressed={active}
                onClick={() => onUpdate({ biggestStruggle: s.id })}
                className={`min-h-[38px] rounded-xl border px-3.5 text-[12px] font-medium transition-colors ${
                  active
                    ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                    : 'border-white/8 bg-[#0D0E12]/70 text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Dumbbell } from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';
import { calculateNutritionTargets } from '../../core/onboarding/nutritionCalc';
import { PUSH_UP_GOAL_PRESETS, WORKOUT_STYLES } from '../../core/daily/training';
import type {
  DietaryPrefId,
  NutritionGoal,
  NutritionSetupState,
  SimpleNutritionFocus,
} from '../../core/onboarding/types';

interface Step2FuelProps {
  language: LanguageCode;
  nutrition: NutritionSetupState;
  stepIndex?: number;
  totalSteps?: number;
  onUpdate: (patch: Partial<NutritionSetupState>) => void;
}

const DIETARY_PREFS: { id: DietaryPrefId; he: string; en: string }[] = [
  { id: 'kosher', he: 'כשר', en: 'Kosher' },
  { id: 'high_protein', he: 'עתיר חלבון', en: 'High Protein' },
  { id: 'lactose_free', he: 'ללא לקטוז', en: 'Lactose-Free' },
  { id: 'vegetarian', he: 'צמחוני', en: 'Vegetarian' },
  { id: 'gluten_free', he: 'ללא גלוטן', en: 'Gluten-Free' },
  { id: 'vegan', he: 'טבעוני', en: 'Vegan' },
];

export function Step2Fuel({
  language,
  nutrition,
  stepIndex = 3,
  totalSteps = 6,
  onUpdate,
}: Step2FuelProps) {
  const isHe = language === 'he';
  const targets = useMemo(() => calculateNutritionTargets(nutrition), [nutrition]);
  const isSimple = nutrition.mode === 'simple';
  const isPresetPushUpGoal = (PUSH_UP_GOAL_PRESETS as readonly number[]).includes(
    nutrition.dailyPushUpsGoal
  );
  const [showCustomPushUps, setShowCustomPushUps] = useState(!isPresetPushUpGoal);

  const goals: {
    id: NutritionGoal;
    titleHe: string;
    titleEn: string;
    subHe: string;
    subEn: string;
  }[] = [
    {
      id: 'cut',
      titleHe: 'חיטוב',
      titleEn: 'Cut',
      subHe: 'גירעון מדויק עם שמירה על מסת שריר',
      subEn: 'Controlled deficit with high protein',
    },
    {
      id: 'maintain',
      titleHe: 'שמירה',
      titleEn: 'Maintain',
      subHe: 'איזון אנרגיה יציב לאורך היום',
      subEn: 'Steady daily energy equilibrium',
    },
    {
      id: 'lean_bulk',
      titleHe: 'מסה נקייה',
      titleEn: 'Lean Bulk',
      subHe: 'עודף קלורי מתון לבנייה נקייה',
      subEn: 'Modest surplus for lean strength gains',
    },
  ];

  const simpleFocusOptions: {
    id: SimpleNutritionFocus;
    titleHe: string;
    titleEn: string;
    descHe: string;
    descEn: string;
  }[] = [
    {
      id: 'structured_meals',
      titleHe: 'אכילה מסודרת',
      titleEn: 'Structured Eating',
      descHe: 'שגרת ארוחות קבועה ונקייה בלי לספור כל גרם',
      descEn: 'Consistent daily meal rhythm without weighing food',
    },
    {
      id: 'protein_focus',
      titleHe: 'דגש על חלבון',
      titleEn: 'Protein Focus',
      descHe: 'מנת חלבון איכותית בכל ארוחה ושתייה מספקת',
      descEn: 'Prioritize quality protein at every meal plus hydration',
    },
    {
      id: 'manual_calories',
      titleHe: 'יעד קלוריות ידני',
      titleEn: 'Manual Calorie Target',
      descHe: 'קבע בעצמך את יעד הקלוריות היומי ללא הקלדת משקל',
      descEn: 'Set your own daily calorie ceiling with zero body metrics',
    },
  ];

  const toggleDietary = (id: DietaryPrefId) => {
    const exists = nutrition.dietaryPreferences.includes(id);
    onUpdate({
      dietaryPreferences: exists
        ? nutrition.dietaryPreferences.filter((x) => x !== id)
        : [...nutrition.dietaryPreferences, id],
    });
  };

  return (
    <div className="flex flex-col gap-6" data-testid="step-2-fuel">
      <div>
        <div className="text-[12px] font-medium text-[#9CA3AF]">
          {isHe
            ? `שלב ${stepIndex} מתוך ${totalSteps} · אנרגיה ותזונה`
            : `Step ${stepIndex} of ${totalSteps} · Fuel & Macros`}
        </div>
        <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
          {isHe ? 'תזונה וקלוריות' : 'Fuel & Calories'}
        </h2>
        <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
          {isHe
            ? 'בחר בין חישוב מדויק לפי נתוני גוף או מצב פשוט ורגוע ללא הקלדת משקל.'
            : 'Choose exact Mifflin-St Jeor targets or switch to a simple weight-free mode.'}
        </p>
      </div>

      {/* Inclusive Mode Switch: Exact Targets vs Skip Weight / Simple Mode */}
      <div
        role="tablist"
        aria-label={isHe ? 'שיטת הגדרת תזונה' : 'Nutrition setup mode'}
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/8 bg-[#15171E] p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!isSimple}
          data-testid="fuel-mode-exact"
          onClick={() => onUpdate({ mode: 'exact' })}
          className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl px-3 py-2 text-center transition-colors ${
            !isSimple
              ? 'border border-[#E53935]/50 bg-[#1C1F27] text-[#F3F4F6]'
              : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
          }`}
        >
          <span className="text-[13px] font-semibold">
            {isHe ? 'חישוב מדויק' : 'Exact Targets'}
          </span>
          <span className="text-[11px] opacity-75">
            {isHe ? 'נוסחת Mifflin-St Jeor' : 'Mifflin-St Jeor biometrics'}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={isSimple}
          data-testid="fuel-mode-simple"
          onClick={() => onUpdate({ mode: 'simple' })}
          className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl px-3 py-2 text-center transition-colors ${
            isSimple
              ? 'border border-[#E53935]/50 bg-[#1C1F27] text-[#F3F4F6]'
              : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
          }`}
        >
          <span className="text-[13px] font-semibold">
            {isHe ? 'ללא הקלדת משקל' : 'Skip Weight (Simple)'}
          </span>
          <span className="text-[11px] opacity-75">
            {isHe ? 'יעד פשוט או ידני' : 'High-level focus or manual kcal'}
          </span>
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
              ? isHe
                ? 'שגרת ארוחות'
                : 'Meal Rhythm'
              : isHe
                ? 'יעד קלוריות יומי'
                : 'Daily Calories'}
          </div>
          <div
            dir="ltr"
            data-testid="target-calories"
            className="mt-1 font-mono-clock text-[24px] font-bold tracking-tight text-[#F3F4F6] sm:text-[26px]"
          >
            {isSimple && nutrition.simpleFocus === 'structured_meals' ? (
              <>
                {nutrition.mealsPerDay}
                <span className="ms-1 text-[12px] font-normal text-[#9CA3AF]">
                  {isHe ? 'ארוחות' : 'meals'}
                </span>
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
          <div className="text-[12px] text-[#9CA3AF]">
            {isHe ? 'יעד חלבון יומי' : 'Daily Protein'}
          </div>
          <div
            dir="ltr"
            data-testid="target-protein"
            className="mt-1 font-mono-clock text-[24px] font-bold tracking-tight text-[#F3F4F6] sm:text-[26px]"
          >
            {targets.dailyProteinG}
            <span className="ms-1 text-[12px] font-normal text-[#9CA3AF]">g</span>
          </div>
        </div>
        <div className="border-s border-white/8 ps-3">
          <div className="text-[12px] text-[#9CA3AF]">
            {isHe ? 'יעד מים' : 'Water Target'}
          </div>
          <div
            dir="ltr"
            data-testid="target-water"
            className="mt-1 font-mono-clock text-[24px] font-bold tracking-tight text-[#F3F4F6] sm:text-[26px]"
          >
            {targets.waterLiters}
            <span className="ms-1 text-[12px] font-normal text-[#9CA3AF]">L</span>
          </div>
        </div>
      </section>

      {isSimple ? (
        /* ==================== SIMPLE MODE (NO WEIGHT INPUTS) ==================== */
        <div className="flex flex-col gap-4" data-testid="fuel-simple-panel">
          <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {simpleFocusOptions.map((opt) => {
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
                  <span className="text-[15px] font-semibold text-[#F3F4F6]">
                    {isHe ? opt.titleHe : opt.titleEn}
                  </span>
                  <span className="mt-1 text-[12px] leading-snug text-[#9CA3AF]">
                    {isHe ? opt.descHe : opt.descEn}
                  </span>
                </button>
              );
            })}
          </section>

          {nutrition.simpleFocus === 'manual_calories' && (
            <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="manual-kcal-input"
                  className="text-[14px] font-medium text-[#F3F4F6]"
                >
                  {isHe ? 'יעד קלוריות יומי ידני' : 'Manual Daily Calorie Target'}
                </label>
                <span dir="ltr" className="font-mono-clock text-[18px] font-semibold text-[#F3F4F6]">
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
              <div
                dir="ltr"
                className="mt-2 flex justify-between font-mono-clock text-[11px] text-[#9CA3AF]"
              >
                <span>1,400</span>
                <span>2,200</span>
                <span>3,600</span>
              </div>
            </section>
          )}
        </div>
      ) : (
        /* ==================== EXACT MODE (MIFFLIN-ST JEOR) ==================== */
        <>
          <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {goals.map((g) => {
              const active = nutrition.goal === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdate({ goal: g.id })}
                  className={`flex flex-col rounded-2xl border p-4 text-start transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27]'
                      : 'border-white/8 bg-[#15171E] hover:border-white/15'
                  }`}
                >
                  <span className="text-[15px] font-semibold text-[#F3F4F6]">
                    {isHe ? g.titleHe : g.titleEn}
                  </span>
                  <span className="mt-1 text-[12px] leading-snug text-[#9CA3AF]">
                    {isHe ? g.subHe : g.subEn}
                  </span>
                </button>
              );
            })}
          </section>

          <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              {/* Gender */}
              <div className="col-span-2 sm:col-span-1">
                <span className="block text-[12px] text-[#9CA3AF]">
                  {isHe ? 'מין' : 'Gender'}
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl border border-white/8 bg-[#0D0E12] p-1">
                  {(
                    [
                      { id: 'male' as const, he: 'זכר', en: 'M' },
                      { id: 'female' as const, he: 'נקבה', en: 'F' },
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
                      {isHe ? sex.he : sex.en}
                    </button>
                  ))}
                </div>
              </div>

              {/* Age */}
              <div>
                <label htmlFor="bio-age" className="block text-[12px] text-[#9CA3AF]">
                  {isHe ? 'גיל' : 'Age'}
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

              {/* Height */}
              <div>
                <label htmlFor="bio-height" className="block text-[12px] text-[#9CA3AF]">
                  {isHe ? 'גובה (ס״מ)' : 'Height (cm)'}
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

              {/* Weight */}
              <div>
                <label htmlFor="bio-weight" className="block text-[12px] text-[#9CA3AF]">
                  {isHe ? 'משקל (ק״ג)' : 'Weight (kg)'}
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

              {/* Weekly Training Days */}
              <div>
                <label htmlFor="bio-training" className="block text-[12px] text-[#9CA3AF]">
                  {isHe ? 'אימונים בשבוע' : 'Training / wk'}
                </label>
                <input
                  id="bio-training"
                  type="number"
                  min={0}
                  max={7}
                  value={nutrition.weeklyTrainingDays}
                  onChange={(e) => onUpdate({ weeklyTrainingDays: Number(e.target.value) })}
                  className="font-mono-clock mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-[#0D0E12] px-3 text-[14px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
                />
              </div>
            </div>
          </section>
        </>
      )}

      {/* Dietary Preferences + Meal Cadence */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/8 bg-[#15171E] p-5 sm:col-span-2">
          <h3 className="text-[14px] font-medium text-[#F3F4F6]">
            {isHe ? 'העדפות תזונה (אופציונלי)' : 'Dietary Preferences'}
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {DIETARY_PREFS.map((pref) => {
              const selected = nutrition.dietaryPreferences.includes(pref.id);
              return (
                <button
                  key={pref.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleDietary(pref.id)}
                  className={`min-h-[38px] rounded-xl border px-3.5 text-[13px] font-medium transition-colors ${
                    selected
                      ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                      : 'border-white/8 bg-[#0D0E12]/70 text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  {isHe ? pref.he : pref.en}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
          <h3 className="text-[14px] font-medium text-[#F3F4F6]">
            {isHe ? 'ארוחות ביום' : 'Meals / Day'}
          </h3>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {([2, 3, 4] as const).map((count) => {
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
      </section>

      {/* Compact Training & Push-Ups Setup */}
      <section
        data-testid="onboarding-training-section"
        className="flex flex-col gap-4 rounded-2xl border border-white/8 bg-[#15171E] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Dumbbell size={16} className="text-[#E53935]" aria-hidden="true" />
            <h3 className="text-[15px] font-semibold text-[#F3F4F6]">
              {isHe ? 'אימון ושכיבות סמיכה (Training)' : 'Training & Push-Ups'}
            </h3>
          </div>
          <span className="text-[11px] text-[#9CA3AF]">
            {isHe
              ? 'מסונכרן אוטומטית ליעד הקלוריות (+250 קק״ל)'
              : 'Auto-links to Fuel (+250 kcal · +20g protein)'}
          </span>
        </div>

        {/* Daily Push-Ups Goal Selector */}
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[12px] font-medium text-[#9CA3AF]">
              {isHe ? 'יעד שכיבות סמיכה יומי' : 'Daily Push-Ups Goal'}
            </span>
            <span
              dir="ltr"
              data-testid="onboarding-pushups-goal-value"
              className="font-mono-clock text-[13px] font-semibold text-[#F3F4F6]"
            >
              {nutrition.dailyPushUpsGoal} {isHe ? 'חזרות' : 'reps'}
            </span>
          </div>

          <div className="mt-2 grid grid-cols-4 gap-2">
            {PUSH_UP_GOAL_PRESETS.map((preset) => {
              const active = !showCustomPushUps && nutrition.dailyPushUpsGoal === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  data-testid={`pushup-goal-preset-${preset}`}
                  aria-pressed={active}
                  onClick={() => {
                    setShowCustomPushUps(false);
                    onUpdate({ dailyPushUpsGoal: preset });
                  }}
                  className={`font-mono-clock h-10 rounded-xl border text-[13px] font-semibold transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                      : 'border-white/8 bg-[#0D0E12]/70 text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
            <button
              type="button"
              data-testid="pushup-goal-preset-custom"
              aria-pressed={showCustomPushUps}
              onClick={() => setShowCustomPushUps(true)}
              className={`h-10 rounded-xl border text-[12px] font-semibold transition-colors ${
                showCustomPushUps
                  ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                  : 'border-white/8 bg-[#0D0E12]/70 text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              {isHe ? 'מותאם' : 'Custom'}
            </button>
          </div>

          {showCustomPushUps && (
            <div className="mt-2.5 flex items-center gap-2.5">
              <label
                htmlFor="custom-pushups-goal-input"
                className="text-[12px] text-[#9CA3AF]"
              >
                {isHe ? 'יעד מותאם (חזרות):' : 'Custom daily reps:'}
              </label>
              <input
                id="custom-pushups-goal-input"
                data-testid="custom-pushups-goal-input"
                type="number"
                min={5}
                max={500}
                step={5}
                value={nutrition.dailyPushUpsGoal}
                onChange={(e) => {
                  const val = Math.max(5, Math.min(500, Number(e.target.value) || 5));
                  onUpdate({ dailyPushUpsGoal: val });
                }}
                className="font-mono-clock h-9 w-24 rounded-xl border border-white/10 bg-[#0D0E12] px-3 text-[13px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
              />
            </div>
          )}
        </div>

        {/* Workout Style Selector */}
        <div>
          <span className="block text-[12px] font-medium text-[#9CA3AF]">
            {isHe ? 'סגנון אימון מועדף' : 'Workout Style'}
          </span>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {WORKOUT_STYLES.map((style) => {
              const active = nutrition.workoutStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  data-testid={`workout-style-${style.id}`}
                  aria-pressed={active}
                  onClick={() => onUpdate({ workoutStyle: style.id })}
                  className={`flex flex-col rounded-xl border p-3.5 text-start transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27]'
                      : 'border-white/8 bg-[#0D0E12]/70 hover:border-white/15'
                  }`}
                >
                  <span className="text-[13px] font-semibold text-[#F3F4F6]">
                    {isHe ? style.labelHe : style.labelEn}
                  </span>
                  <span className="mt-0.5 text-[11px] leading-snug text-[#9CA3AF]">
                    {isHe ? style.descHe : style.descEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

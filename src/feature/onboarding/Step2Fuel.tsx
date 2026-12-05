import { useMemo } from 'react';
import type { LanguageCode } from '../../core/model/types';
import { calculateNutritionTargets } from '../../core/onboarding/nutritionCalc';
import type {
  DietaryPrefId,
  NutritionGoal,
  NutritionSetupState,
} from '../../core/onboarding/types';

interface Step2FuelProps {
  language: LanguageCode;
  nutrition: NutritionSetupState;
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

export function Step2Fuel({ language, nutrition, onUpdate }: Step2FuelProps) {
  const isHe = language === 'he';
  const targets = useMemo(() => calculateNutritionTargets(nutrition), [nutrition]);

  const goals: { id: NutritionGoal; titleHe: string; titleEn: string; subHe: string; subEn: string }[] = [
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
          {isHe ? 'שלב 2 מתוך 5 · אנרגיה ותזונה' : 'Step 2 of 5 · Fuel & Macros'}
        </div>
        <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
          {isHe ? 'תזונה וקלוריות' : 'Fuel & Calories'}
        </h2>
        <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
          {isHe
            ? 'חישוב חי לפי נוסחת Mifflin-St Jeor — מסונכרן אוטומטית עם ימי האימון שלך.'
            : 'Live Mifflin-St Jeor targets synced directly with your weekly training cadence.'}
        </p>
      </div>

      {/* Live Automatic Targets Strip */}
      <section
        data-testid="live-nutrition-targets"
        className="grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-[#15171E] p-5"
      >
        <div>
          <div className="text-[12px] text-[#9CA3AF]">
            {isHe ? 'יעד קלוריות יומי' : 'Daily Calories'}
          </div>
          <div
            dir="ltr"
            data-testid="target-calories"
            className="mt-1 font-mono-clock text-[26px] font-bold tracking-tight text-[#F3F4F6]"
          >
            {targets.dailyCaloriesKcal.toLocaleString('en-US')}
            <span className="ms-1 text-[12px] font-normal text-[#9CA3AF]">kcal</span>
          </div>
        </div>
        <div className="border-s border-white/8 ps-3">
          <div className="text-[12px] text-[#9CA3AF]">
            {isHe ? 'יעד חלבון יומי' : 'Daily Protein'}
          </div>
          <div
            dir="ltr"
            data-testid="target-protein"
            className="mt-1 font-mono-clock text-[26px] font-bold tracking-tight text-[#F3F4F6]"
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
            className="mt-1 font-mono-clock text-[26px] font-bold tracking-tight text-[#F3F4F6]"
          >
            {targets.waterLiters}
            <span className="ms-1 text-[12px] font-normal text-[#9CA3AF]">L</span>
          </div>
        </div>
      </section>

      {/* Goal Selector Cards */}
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

      {/* Compact Biometrics Inputs */}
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

      {/* Dietary Preferences + Meal Cadence */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2 rounded-2xl border border-white/8 bg-[#15171E] p-5">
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
    </div>
  );
}

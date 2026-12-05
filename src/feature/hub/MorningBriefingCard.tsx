import { Dumbbell, Flame, RefreshCw, Shield, Shirt, Sun } from 'lucide-react';
import type { LanguageCode, ShadeTaskItem } from '../../core/model/types';
import {
  TRAINING_DAY_CALORIE_BOOST,
  TRAINING_DAY_PROTEIN_BOOST,
  type DailyOutfitSuggestion,
} from '../../core/daily/dailyScore';

interface MorningBriefingCardProps {
  language: LanguageCode;
  compact?: boolean;
  modules: {
    focus: boolean;
    nutrition: boolean;
    wardrobe: boolean;
  };
  outfit: DailyOutfitSuggestion;
  outfitConfirmed: boolean;
  trainingDay: boolean;
  targetCalories: number;
  targetProteinG: number;
  waterLiters: number;
  nutritionSimpleMode: boolean;
  dailyBudgetMinutes: number;
  activeScheduleSummary: string;
  tasks: ShadeTaskItem[];
  onConfirmOutfit: () => void;
  onShuffleOutfit: () => void;
  onToggleTrainingDay: () => void;
  onDismiss: () => void;
}

export function MorningBriefingCard({
  language,
  compact = false,
  modules,
  outfit,
  outfitConfirmed,
  trainingDay,
  targetCalories,
  targetProteinG,
  waterLiters,
  nutritionSimpleMode,
  dailyBudgetMinutes,
  activeScheduleSummary,
  tasks,
  onConfirmOutfit,
  onShuffleOutfit,
  onToggleTrainingDay,
  onDismiss,
}: MorningBriefingCardProps) {
  const isHe = language === 'he';
  const topTasks = tasks.slice(0, 3);

  return (
    <section
      data-testid="morning-briefing-card"
      aria-label={isHe ? 'תדריך הבוקר של Redline' : 'Redline Morning Briefing'}
      className={`rounded-2xl border border-white/10 bg-[#15171E] ${
        compact ? 'p-3.5' : 'p-5'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E53935]/15 text-[#E53935]">
            <Sun size={15} aria-hidden="true" />
          </span>
          <div>
            <h2 className={`${compact ? 'text-[14px]' : 'text-[16px]'} font-bold text-[#F3F4F6]`}>
              {isHe ? 'תדריך הבוקר של Redline' : 'Redline Morning Briefing'}
            </h2>
            <p className="text-[11px] text-[#9CA3AF]">{outfit.weatherLine}</p>
          </div>
        </div>

        {modules.nutrition && (
          <button
            type="button"
            data-testid="briefing-training-day-toggle"
            aria-pressed={trainingDay}
            onClick={onToggleTrainingDay}
            className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-3 text-[11px] font-semibold transition-colors ${
              trainingDay
                ? 'border-[#E53935] bg-[#E53935]/15 text-[#F3F4F6]'
                : 'border-white/10 bg-[#0D0E12] text-[#9CA3AF] hover:text-[#F3F4F6]'
            }`}
          >
            <Dumbbell size={13} className={trainingDay ? 'text-[#E53935]' : ''} aria-hidden="true" />
            <span>{isHe ? 'יום אימון' : 'Training Day'}</span>
            {trainingDay && (
              <span dir="ltr" className="font-mono-clock text-[10px] text-[#E53935]">
                +{TRAINING_DAY_CALORIE_BOOST}
              </span>
            )}
          </button>
        )}
      </div>

      {/* 3 Scannable Module Lines (strictly only enabled modules) */}
      <div className="mt-3 flex flex-col divide-y divide-white/8">
        {/* 1. Wardrobe (Only if enabled) */}
        {modules.wardrobe && (
          <div data-testid="briefing-wardrobe-row" className="py-3 first:pt-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-2.5">
                <Shirt
                  size={15}
                  className="mt-0.5 shrink-0 text-[#9CA3AF]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-semibold text-[#F3F4F6]">
                    <span>{isHe ? 'לבוש היום' : "Today's Outfit"}</span>
                    {outfit.isAthleticMode && (
                      <span className="rounded-md bg-white/8 px-1.5 py-0.5 text-[10px] font-medium text-[#9CA3AF]">
                        {isHe ? 'נוח לאימון' : 'Athletic'}
                      </span>
                    )}
                  </div>
                  <p
                    data-testid="briefing-outfit-text"
                    className="mt-0.5 text-[12px] leading-relaxed text-[#9CA3AF]"
                  >
                    {outfit.labels.join(' · ')}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="briefing-confirm-outfit-btn"
                onClick={onConfirmOutfit}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[11px] font-semibold transition-colors ${
                  outfitConfirmed
                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border border-white/12 bg-[#1C1F27] text-[#F3F4F6] hover:border-white/25'
                }`}
              >
                <span>
                  {outfitConfirmed
                    ? isHe
                      ? 'נרשם להיום ✓'
                      : 'Logged Today ✓'
                    : isHe
                      ? 'לבשתי היום ✓'
                      : 'Wore Today ✓'}
                </span>
              </button>

              <button
                type="button"
                data-testid="briefing-shuffle-outfit-btn"
                onClick={onShuffleOutfit}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/8 bg-[#0D0E12] px-2.5 text-[11px] font-medium text-[#9CA3AF] transition-colors hover:text-[#F3F4F6]"
              >
                <RefreshCw size={11} aria-hidden="true" />
                <span>{isHe ? 'החלף הצעה' : 'Shuffle'}</span>
              </button>
            </div>
          </div>
        )}

        {/* 2. Fuel (Only if enabled) */}
        {modules.nutrition && (
          <div data-testid="briefing-fuel-row" className="py-3">
            <div className="flex items-start gap-2.5">
              <Flame
                size={15}
                className="mt-0.5 shrink-0 text-[#E53935]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="text-[12px] font-semibold text-[#F3F4F6]">
                  {isHe ? 'יעד הדלק להיום' : "Today's Fuel Target"}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#9CA3AF]">
                  <span
                    dir="ltr"
                    data-testid="briefing-kcal-target"
                    className="font-mono-clock font-semibold text-[#F3F4F6]"
                  >
                    {targetCalories.toLocaleString()} kcal
                  </span>
                  <span
                    dir="ltr"
                    data-testid="briefing-protein-target"
                    className="font-mono-clock font-semibold text-[#F3F4F6]"
                  >
                    {targetProteinG}g P
                  </span>
                  <span dir="ltr" className="font-mono-clock text-[#9CA3AF]">
                    {waterLiters}L H2O
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#9CA3AF]">
                  {trainingDay
                    ? isHe
                      ? `מותאם ליום אימון (+${TRAINING_DAY_CALORIE_BOOST} קק״ל ו-+${TRAINING_DAY_PROTEIN_BOOST}ג חלבון אוטומטית).`
                      : `Training day boost active (+${TRAINING_DAY_CALORIE_BOOST} kcal, +${TRAINING_DAY_PROTEIN_BOOST}g protein).`
                    : nutritionSimpleMode
                      ? isHe
                        ? 'מצב פשוט — רשום ארוחות בלחיצה אחת או בשורה אחת.'
                        : 'Simple mode — log meals in 1 tap or a single line.'
                      : isHe
                        ? 'חישוב יומי מדויק — לחץ "יום אימון" להעלאה אוטומטית.'
                        : 'Exact daily target — toggle Training Day for an automatic boost.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 3. Focus & Top Tasks (Always On) */}
        <div data-testid="briefing-focus-row" className="py-3 last:pb-0">
          <div className="flex items-start gap-2.5">
            <Shield
              size={15}
              className="mt-0.5 shrink-0 text-[#E53935]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-[#F3F4F6]">
                  {isHe ? 'הקו האדום והמשימות' : 'Redline & Top Tasks'}
                </span>
                <span dir="ltr" className="font-mono-clock text-[11px] text-[#9CA3AF]">
                  {dailyBudgetMinutes}m · {activeScheduleSummary}
                </span>
              </div>

              {topTasks.length > 0 && (
                <ul className="mt-1.5 space-y-1 text-[12px] text-[#9CA3AF]">
                  {topTasks.map((t) => (
                    <li key={t.id} className="flex items-center gap-1.5">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          t.done ? 'bg-emerald-400' : 'bg-white/35'
                        }`}
                        aria-hidden="true"
                      />
                      <span className={`truncate ${t.done ? 'line-through opacity-60' : ''}`}>
                        {isHe ? t.titleHe : t.titleEn}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Single Calm CTA */}
      <button
        type="button"
        data-testid="dismiss-morning-briefing-btn"
        onClick={onDismiss}
        className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#E53935] text-[13px] font-semibold text-white transition-opacity hover:opacity-95"
      >
        <span>{isHe ? 'מתחילים את היום ✓' : 'Start the Day ✓'}</span>
      </button>
    </section>
  );
}

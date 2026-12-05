import { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  Dumbbell,
  Flame,
  Moon,
  Plus,
  RefreshCw,
  ScanBarcode,
  Shield,
  Shirt,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { LanguageCode, ShadeTaskItem } from '../../core/model/types';
import type { WorkoutStyleId } from '../../core/onboarding/types';
import type { MealPresetItem } from '../../core/daily/mealParser';
import type { LoggedMealEntry } from '../../core/daily/dailyStore';
import type { WorkoutExerciseItem } from '../../core/daily/training';
import {
  TRAINING_DAY_CALORIE_BOOST,
  TRAINING_DAY_PROTEIN_BOOST,
  type DailyOutfitSuggestion,
  type DailyScoreBreakdown,
  type StreakDay,
} from '../../core/daily/dailyScore';
import { TrainingDailyCard } from './TrainingDailyCard';

interface RedlineDailyHubProps {
  language: LanguageCode;
  compact?: boolean;
  modules: {
    focus: boolean;
    nutrition: boolean;
    wardrobe: boolean;
  };
  trainingDay: boolean;
  workoutStyle: WorkoutStyleId;
  pushUpsDone: number;
  pushUpsGoal: number;
  canUndoPushUps: boolean;
  workoutExercises: WorkoutExerciseItem[];
  workoutCompleted: boolean;
  dailyBudgetMinutes: number;
  usedScreenMinutes: number;
  nightLockTime: string;
  baseCalories: number;
  baseProteinG: number;
  meals: LoggedMealEntry[];
  mealPresets: MealPresetItem[];
  outfit: DailyOutfitSuggestion;
  outfitConfirmed: boolean;
  tasks: ShadeTaskItem[];
  scoreBreakdown: DailyScoreBreakdown;
  streakDays: StreakDay[];
  onToggleTrainingDay: () => void;
  onAddPushUps: (amount: number) => void;
  onUndoPushUps: () => void;
  onToggleWorkoutExercise: (id: string) => void;
  onAddCustomExercise: (title: string) => void;
  onDeleteWorkoutExercise: (id: string) => void;
  onToggleCompleteWorkout: () => void;
  onLogMealText: (text: string) => void;
  onLogMealPreset: (preset: MealPresetItem) => void;
  onDeleteMeal: (mealId: string) => void;
  onSaveMealPreset: (meal: LoggedMealEntry) => void;
  onConfirmOutfit: () => void;
  onShuffleOutfit: () => void;
  onAddTask: (title: string) => void;
  onToggleTaskDone: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export function RedlineDailyHub({
  language,
  compact = false,
  modules,
  trainingDay,
  workoutStyle,
  pushUpsDone,
  pushUpsGoal,
  canUndoPushUps,
  workoutExercises,
  workoutCompleted,
  dailyBudgetMinutes,
  usedScreenMinutes,
  nightLockTime,
  baseCalories,
  baseProteinG,
  meals,
  mealPresets,
  outfit,
  outfitConfirmed,
  tasks,
  scoreBreakdown,
  streakDays,
  onToggleTrainingDay,
  onAddPushUps,
  onUndoPushUps,
  onToggleWorkoutExercise,
  onAddCustomExercise,
  onDeleteWorkoutExercise,
  onToggleCompleteWorkout,
  onLogMealText,
  onLogMealPreset,
  onDeleteMeal,
  onSaveMealPreset,
  onConfirmOutfit,
  onShuffleOutfit,
  onAddTask,
  onToggleTaskDone,
  onDeleteTask,
}: RedlineDailyHubProps) {
  const isHe = language === 'he';
  const [mealInput, setMealInput] = useState('');
  const [taskInput, setTaskInput] = useState('');
  const [lastDeletedMeal, setLastDeletedMeal] = useState<LoggedMealEntry | null>(null);

  const targetCalories = baseCalories + (trainingDay ? TRAINING_DAY_CALORIE_BOOST : 0);
  const targetProteinG = baseProteinG + (trainingDay ? TRAINING_DAY_PROTEIN_BOOST : 0);
  const consumedCalories = meals.reduce((sum, m) => sum + m.kcal, 0);
  const consumedProteinG = meals.reduce((sum, m) => sum + m.proteinG, 0);
  const remainingCalories = targetCalories - consumedCalories;
  const remainingProteinG = Math.max(0, targetProteinG - consumedProteinG);
  const calPct = Math.min(100, Math.round((consumedCalories / Math.max(1, targetCalories)) * 100));
  const overCalories = remainingCalories < 0;

  const activeTasksCount = tasks.filter((t) => !t.done).length;
  const disciplinedDaysCount = streakDays.filter((d) => d.status === 'disciplined').length;

  const handleSubmitMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealInput.trim()) return;
    onLogMealText(mealInput);
    setMealInput('');
    setLastDeletedMeal(null);
  };

  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    onAddTask(taskInput);
    setTaskInput('');
  };

  const handleDeleteWithUndo = (meal: LoggedMealEntry) => {
    setLastDeletedMeal(meal);
    onDeleteMeal(meal.id);
  };

  const handleUndoDelete = () => {
    if (!lastDeletedMeal) return;
    onLogMealPreset({
      id: `undo_${Date.now()}`,
      labelHe: lastDeletedMeal.title,
      labelEn: lastDeletedMeal.title,
      kcal: lastDeletedMeal.kcal,
      proteinG: lastDeletedMeal.proteinG,
    });
    setLastDeletedMeal(null);
  };

  return (
    <div
      data-testid="redline-daily-hub"
      className={
        compact
          ? 'flex flex-col gap-3.5 px-3.5 py-3.5'
          : 'mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-6 sm:px-6 lg:py-8'
      }
    >
      {/* ==================== 1. DAILY REDLINE SCORE + 7-DAY STREAK ==================== */}
      <section
        data-testid="daily-redline-score-card"
        className={`rounded-2xl border border-white/8 bg-[#15171E] ${compact ? 'p-3.5' : 'p-5'}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {/* Minimalist Score Ring */}
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
              <svg viewBox="0 0 44 44" className="h-14 w-14 -rotate-90" aria-hidden="true">
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke={scoreBreakdown.hasRedlineBreach ? '#E53935' : '#F3F4F6'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={113.1}
                  strokeDashoffset={113.1 * (1 - scoreBreakdown.score / 100)}
                />
              </svg>
              <span
                dir="ltr"
                data-testid="daily-redline-score-value"
                className="font-mono-clock absolute text-[14px] font-bold text-[#F3F4F6]"
              >
                {scoreBreakdown.score}%
              </span>
            </div>

            <div>
              <div className="text-[11px] font-semibold tracking-wider text-[#9CA3AF]">
                {isHe ? 'מדד המשמעת היומי' : 'DAILY REDLINE SCORE'}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px] text-[#9CA3AF]">
                <span className="inline-flex items-center gap-1">
                  <Shield
                    size={12}
                    className={scoreBreakdown.focusOnTrack ? 'text-emerald-400' : 'text-[#E53935]'}
                    aria-hidden="true"
                  />
                  <span dir="ltr" className="font-mono-clock">
                    {usedScreenMinutes}/{dailyBudgetMinutes}m
                  </span>
                </span>
                {modules.nutrition && (
                  <span className="inline-flex items-center gap-1">
                    <Flame
                      size={12}
                      className={overCalories ? 'text-[#E53935]' : 'text-[#F3F4F6]'}
                      aria-hidden="true"
                    />
                    <span dir="ltr" className="font-mono-clock">
                      {consumedCalories}/{targetCalories}
                    </span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Dumbbell
                    size={12}
                    className={scoreBreakdown.trainingOnTrack ? 'text-emerald-400' : 'text-[#9CA3AF]'}
                    aria-hidden="true"
                  />
                  <span dir="ltr" className="font-mono-clock">
                    {pushUpsDone}/{pushUpsGoal}
                  </span>
                </span>
                {modules.wardrobe && (
                  <span className="inline-flex items-center gap-1">
                    <Shirt
                      size={12}
                      className={outfitConfirmed ? 'text-emerald-400' : 'text-[#9CA3AF]'}
                      aria-hidden="true"
                    />
                    <span>{outfitConfirmed ? (isHe ? 'לבוש ✓' : 'Outfit ✓') : (isHe ? 'ממתין' : 'Pending')}</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 7-Day Monochrome Streak Bar */}
        <div
          data-testid="seven-day-streak-bar"
          className="mt-4 border-t border-white/8 pt-3.5"
        >
          <div className="mb-2 flex items-center justify-between text-[11px] text-[#9CA3AF]">
            <span>{isHe ? 'רצף 7 ימים אחרונים' : '7-Day Discipline Streak'}</span>
            <span className="font-mono-clock text-[#F3F4F6]">
              {disciplinedDaysCount}/7 {isHe ? 'ימים נקיים' : 'clean'}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {streakDays.map((day, idx) => {
              const isToday = idx === streakDays.length - 1;
              const isBreach = day.status === 'breach';
              const isClean = day.status === 'disciplined';
              return (
                <div
                  key={day.dateKey}
                  data-testid={`streak-day-${idx}`}
                  data-status={day.status}
                  className={`flex flex-col items-center justify-center rounded-xl border py-2 ${
                    isBreach
                      ? 'border-[#E53935]/50 bg-[#E53935]/12 text-[#E53935]'
                      : isClean
                        ? 'border-white/10 bg-[#1C1F27] text-[#F3F4F6]'
                        : 'border-white/8 bg-[#0D0E12] text-[#9CA3AF]'
                  } ${isToday ? 'ring-1 ring-white/25' : ''}`}
                >
                  <span className="text-[10px] opacity-80">
                    {isHe ? day.dayLabelHe : day.dayLabelEn}
                  </span>
                  <span className="mt-1 flex h-4 w-4 items-center justify-center">
                    {isBreach ? (
                      <span className="h-2 w-2 rounded-full bg-[#E53935]" aria-hidden="true" />
                    ) : isClean ? (
                      <Check size={12} className="text-emerald-400" strokeWidth={2.5} aria-hidden="true" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-white/40" aria-hidden="true" />
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 2. TRAINING & PUSH-UPS ==================== */}
      <TrainingDailyCard
        language={language}
        compact={compact}
        workoutStyle={workoutStyle}
        pushUpsDone={pushUpsDone}
        pushUpsGoal={pushUpsGoal}
        canUndoPushUps={canUndoPushUps}
        exercises={workoutExercises}
        workoutCompleted={workoutCompleted}
        trainingDayActive={trainingDay}
        onAddPushUps={onAddPushUps}
        onUndoPushUps={onUndoPushUps}
        onToggleExercise={onToggleWorkoutExercise}
        onAddCustomExercise={onAddCustomExercise}
        onDeleteExercise={onDeleteWorkoutExercise}
        onToggleCompleteWorkout={onToggleCompleteWorkout}
      />

      {/* ==================== 3. FUEL — 3-SECOND MEAL QUICK LOG ==================== */}
      {modules.nutrition && (
        <section
          data-testid="fuel-quick-log-card"
          className={`rounded-2xl border border-white/8 bg-[#15171E] ${compact ? 'p-3.5' : 'p-5'}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flame size={16} className="text-[#E53935]" aria-hidden="true" />
              <h3 className="text-[14px] font-semibold text-[#F3F4F6]">
                {isHe ? 'דלק וקלוריות · רישום ב-3 שניות' : 'Fuel & Macros · 3-Second Log'}
              </h3>
            </div>

            <button
              type="button"
              data-testid="hub-training-day-toggle"
              aria-pressed={trainingDay}
              onClick={onToggleTrainingDay}
              className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-semibold transition-colors ${
                trainingDay
                  ? 'border-[#E53935] bg-[#E53935]/15 text-[#F3F4F6]'
                  : 'border-white/10 bg-[#0D0E12] text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              <Dumbbell size={12} className={trainingDay ? 'text-[#E53935]' : ''} aria-hidden="true" />
              <span>{isHe ? 'יום אימון' : 'Training Day'}</span>
            </button>
          </div>

          {/* Single Ultra-Clean Fuel Progress Bar */}
          <div className="mt-3.5 rounded-xl border border-white/8 bg-[#0D0E12]/80 p-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span
                  dir="ltr"
                  data-testid="fuel-remaining-kcal"
                  className={`font-mono-clock text-[20px] font-bold ${
                    overCalories ? 'text-[#E53935]' : 'text-[#F3F4F6]'
                  }`}
                >
                  {overCalories
                    ? `+${Math.abs(remainingCalories).toLocaleString()}`
                    : remainingCalories.toLocaleString()}
                </span>
                <span className="text-[12px] text-[#9CA3AF]">
                  {overCalories
                    ? isHe
                      ? 'קק״ל מעל היעד'
                      : 'kcal over target'
                    : isHe
                      ? 'קק״ל נותרו להיום'
                      : 'kcal left today'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#9CA3AF]">
                <span dir="ltr" className="font-mono-clock font-semibold text-[#F3F4F6]">
                  {remainingProteinG}g
                </span>
                <span>{isHe ? 'חלבון נותר' : 'protein left'}</span>
                <span aria-hidden="true">·</span>
                <span dir="ltr" className="font-mono-clock">
                  {consumedCalories}/{targetCalories}
                </span>
              </div>
            </div>

            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${calPct}%`,
                  backgroundColor: overCalories ? '#E53935' : '#F3F4F6',
                }}
              />
            </div>
          </div>

          {/* 1-Line Instant Meal Parser Input (0ms local dictionary) */}
          <form onSubmit={handleSubmitMeal} className="mt-3.5 flex items-center gap-2">
            <input
              type="text"
              data-testid="meal-quick-input"
              value={mealInput}
              onChange={(e) => setMealInput(e.target.value)}
              placeholder={
                isHe
                  ? 'לדוגמה: 200ג חזה עוף ואורז / שייק חלבון ובננה...'
                  : 'e.g. 200g chicken breast and rice / protein shake...'
              }
              aria-label={isHe ? 'הזן ארוחה בשורה אחת' : 'Log a meal in one line'}
              className="h-10 flex-1 rounded-xl border border-white/10 bg-[#0D0E12] px-3.5 text-[13px] text-[#F3F4F6] placeholder:text-[#9CA3AF] outline-none focus:border-[#E53935]"
            />
            <button
              type="submit"
              data-testid="meal-quick-submit"
              disabled={!mealInput.trim()}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#E53935] px-4 text-[12px] font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-40"
            >
              <Plus size={14} aria-hidden="true" />
              <span>{isHe ? 'רשום' : 'Log'}</span>
            </button>
          </form>

          {/* 4+ Fast 1-Tap Meal Preset Chips */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {mealPresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                data-testid={`meal-preset-${preset.id}`}
                onClick={() => {
                  onLogMealPreset(preset);
                  setLastDeletedMeal(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#1C1F27] px-2.5 py-1.5 text-[11px] font-medium text-[#F3F4F6] transition-colors hover:border-white/25"
              >
                <span>{isHe ? preset.labelHe : preset.labelEn}</span>
                <span dir="ltr" className="font-mono-clock text-[10px] text-[#9CA3AF]">
                  {preset.kcal} · {preset.proteinG}g
                </span>
              </button>
            ))}
          </div>

          {/* Undo Bar after Delete */}
          {lastDeletedMeal && (
            <div className="mt-2.5 flex items-center justify-between rounded-xl border border-white/10 bg-[#0D0E12] px-3 py-2 text-[11px] text-[#9CA3AF]">
              <span>
                {isHe ? `הוסר: ${lastDeletedMeal.title}` : `Removed: ${lastDeletedMeal.title}`}
              </span>
              <button
                type="button"
                data-testid="undo-delete-meal-btn"
                onClick={handleUndoDelete}
                className="inline-flex items-center gap-1 font-semibold text-[#F3F4F6] hover:underline"
              >
                <Undo2 size={12} aria-hidden="true" />
                <span>{isHe ? 'בטל מחיקה' : 'Undo'}</span>
              </button>
            </div>
          )}

          {/* Today's Logged Meals List */}
          {meals.length > 0 && (
            <div data-testid="logged-meals-list" className="mt-3 flex flex-col gap-1.5">
              {meals.map((meal) => (
                <div
                  key={meal.id}
                  data-testid="logged-meal-row"
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/6 bg-[#0D0E12]/70 px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[12px] font-medium text-[#F3F4F6]">
                      {meal.title}
                    </div>
                    <div dir="ltr" className="font-mono-clock text-[11px] text-[#9CA3AF]">
                      {meal.kcal} kcal · {meal.proteinG}g P
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSaveMealPreset(meal)}
                      title={isHe ? 'שמור כארוחה קבועה' : 'Pin as 1-tap preset'}
                      aria-label={
                        isHe
                          ? `שמור ${meal.title} כארוחה קבועה`
                          : `Save ${meal.title} as preset`
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9CA3AF] transition-colors hover:bg-white/6 hover:text-[#F3F4F6]"
                    >
                      <BookmarkPlus size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      data-testid="delete-meal-btn"
                      onClick={() => handleDeleteWithUndo(meal)}
                      aria-label={isHe ? `מחק ${meal.title}` : `Delete ${meal.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9CA3AF] transition-colors hover:bg-[#E53935]/15 hover:text-[#E53935]"
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Calm Footer: Night Lock Closure + Android Open Food Facts Note */}
          <div className="mt-3 flex flex-col gap-1 border-t border-white/6 pt-2.5 text-[11px] text-[#9CA3AF]">
            <div className="flex items-center gap-1.5">
              <Moon size={11} className="shrink-0 text-[#9CA3AF]" aria-hidden="true" />
              <span>
                {isHe
                  ? `סגירת יום תזונתי בחסימת הלילה (${nightLockTime}) — מאפס אוטומטית בחצות.`
                  : `Fuel day closes with Night Redline (${nightLockTime}) — resets automatically at midnight.`}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <ScanBarcode size={11} className="shrink-0 text-[#9CA3AF]" aria-hidden="true" />
              <span>
                {isHe
                  ? 'באנדרואיד: גם סריקת ברקוד חינמית (Open Food Facts) וצילום צלחת רק למסעדות.'
                  : 'On Android: free Open Food Facts barcode scan + AI plate photo only for complex restaurant meals.'}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* ==================== 4. WARDROBE — 1-TAP OUTFIT LOG ==================== */}
      {modules.wardrobe && (
        <section
          data-testid="wardrobe-daily-card"
          className={`rounded-2xl border border-white/8 bg-[#15171E] ${compact ? 'p-3.5' : 'p-5'}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Shirt size={16} className="text-[#9CA3AF]" aria-hidden="true" />
              <h3 className="text-[14px] font-semibold text-[#F3F4F6]">
                {isHe ? 'לבוש היום · מהארון שלך' : "Today's Outfit · Your Wardrobe"}
              </h3>
            </div>
            <span className="text-[11px] text-[#9CA3AF]">{outfit.weatherLine}</span>
          </div>

          <div
            data-testid="hub-outfit-items"
            className="mt-3 flex flex-wrap gap-1.5"
          >
            {outfit.labels.map((label, idx) => (
              <span
                key={`${label}_${idx}`}
                className="rounded-xl border border-white/8 bg-[#0D0E12] px-3 py-1.5 text-[12px] text-[#F3F4F6]"
              >
                {label}
              </span>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="hub-confirm-outfit-btn"
              onClick={onConfirmOutfit}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-[12px] font-semibold transition-colors ${
                outfitConfirmed
                  ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'bg-[#1C1F27] text-[#F3F4F6] hover:bg-white/12'
              }`}
            >
              <span>
                {outfitConfirmed
                  ? isHe
                    ? 'לבוש היום אושר ✓'
                    : "Today's Outfit Confirmed ✓"
                  : isHe
                    ? 'בחר לבוש היום ✓'
                    : "Confirm Today's Outfit ✓"}
              </span>
            </button>

            <button
              type="button"
              data-testid="hub-shuffle-outfit-btn"
              onClick={onShuffleOutfit}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-[#0D0E12] px-3 text-[12px] font-medium text-[#9CA3AF] transition-colors hover:text-[#F3F4F6]"
            >
              <RefreshCw size={12} aria-hidden="true" />
              <span>{isHe ? 'החלף הצעה' : 'Shuffle Outfit'}</span>
            </button>
          </div>
        </section>
      )}

      {/* ==================== 5. FAST TASKS (LIVE-SYNCED WITH NOTIFICATION SHADE) ==================== */}
      <section
        data-testid="hub-tasks-card"
        className={`rounded-2xl border border-white/8 bg-[#15171E] ${compact ? 'p-3.5' : 'p-5'}`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-[#E53935]" aria-hidden="true" />
            <h3 className="text-[14px] font-semibold text-[#F3F4F6]">
              {isHe ? 'משימות מהירות (מסונכרן עם הווילון)' : 'Fast Tasks (Synced with Shade)'}
            </h3>
          </div>
          <span className="font-mono-clock text-[11px] text-[#9CA3AF]">
            {activeTasksCount} {isHe ? 'נותרו' : 'left'}
          </span>
        </div>

        <form onSubmit={handleSubmitTask} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            data-testid="hub-task-input"
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            placeholder={isHe ? 'הוסף משימה...' : 'Add a task...'}
            aria-label={isHe ? 'הוסף משימה' : 'Add a task'}
            className="h-10 flex-1 rounded-xl border border-white/10 bg-[#0D0E12] px-3.5 text-[13px] text-[#F3F4F6] placeholder:text-[#9CA3AF] outline-none focus:border-[#E53935]"
          />
          <button
            type="submit"
            data-testid="hub-task-submit"
            disabled={!taskInput.trim()}
            className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border border-white/12 bg-[#1C1F27] px-3.5 text-[12px] font-semibold text-[#F3F4F6] transition-colors hover:border-white/25 disabled:opacity-40"
          >
            <Plus size={14} aria-hidden="true" />
            <span>{isHe ? 'הוסף' : 'Add'}</span>
          </button>
        </form>

        <div className="mt-3 flex flex-col gap-1.5">
          {tasks.map((task) => (
            <div
              key={task.id}
              data-testid={`hub-task-${task.id}`}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/6 bg-[#0D0E12]/70 px-3 py-2"
            >
              <button
                type="button"
                data-testid={`hub-task-toggle-${task.id}`}
                onClick={() => onToggleTaskDone(task.id)}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-start"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-md border ${
                    task.done
                      ? 'border-emerald-400 bg-emerald-400/20 text-emerald-300'
                      : 'border-white/25 bg-transparent'
                  }`}
                >
                  {task.done && <Check size={11} strokeWidth={2.5} aria-hidden="true" />}
                </span>
                <span
                  className={`truncate text-[13px] ${
                    task.done ? 'text-[#9CA3AF] line-through' : 'text-[#F3F4F6]'
                  }`}
                >
                  {isHe ? task.titleHe : task.titleEn}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onDeleteTask(task.id)}
                aria-label={
                  isHe
                    ? `מחק משימה ${task.titleHe}`
                    : `Delete task ${task.titleEn}`
                }
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#9CA3AF] hover:bg-white/6 hover:text-[#E53935]"
              >
                <Trash2 size={12} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

import { useState } from 'react';
import { Check, Dumbbell, Flame, Plus, Trash2, Undo2 } from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';
import type { WorkoutStyleId } from '../../core/onboarding/types';
import {
  evaluateTrainingProgress,
  getWorkoutStyleMeta,
  type WorkoutExerciseItem,
} from '../../core/daily/training';

interface TrainingDailyCardProps {
  language: LanguageCode;
  compact?: boolean;
  workoutStyle: WorkoutStyleId;
  pushUpsDone: number;
  pushUpsGoal: number;
  canUndoPushUps: boolean;
  exercises: WorkoutExerciseItem[];
  workoutCompleted: boolean;
  trainingDayActive: boolean;
  onAddPushUps: (amount: number) => void;
  onUndoPushUps: () => void;
  onToggleExercise: (id: string) => void;
  onAddCustomExercise: (title: string) => void;
  onDeleteExercise: (id: string) => void;
  onToggleCompleteWorkout: () => void;
}

export function TrainingDailyCard({
  language,
  compact = false,
  workoutStyle,
  pushUpsDone,
  pushUpsGoal,
  canUndoPushUps,
  exercises,
  workoutCompleted,
  trainingDayActive,
  onAddPushUps,
  onUndoPushUps,
  onToggleExercise,
  onAddCustomExercise,
  onDeleteExercise,
  onToggleCompleteWorkout,
}: TrainingDailyCardProps) {
  const isHe = language === 'he';
  const [showCustomPushUps, setShowCustomPushUps] = useState(false);
  const [customPushUpsText, setCustomPushUpsText] = useState('15');
  const [customExerciseInput, setCustomExerciseInput] = useState('');

  const styleMeta = getWorkoutStyleMeta(workoutStyle);
  const exercisesDone = exercises.filter((ex) => ex.done).length;
  const progress = evaluateTrainingProgress({
    pushUpsDone,
    pushUpsGoal,
    exercisesDone,
    exercisesTotal: exercises.length,
    workoutCompleted,
  });

  const handleSubmitCustomPushUps = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.round(Number(customPushUpsText));
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onAddPushUps(Math.min(500, parsed));
    setShowCustomPushUps(false);
  };

  const handleSubmitCustomExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customExerciseInput.trim()) return;
    onAddCustomExercise(customExerciseInput);
    setCustomExerciseInput('');
  };

  return (
    <section
      data-testid="training-daily-card"
      className={`rounded-2xl border border-white/8 bg-[#15171E] ${compact ? 'p-3.5' : 'p-5'}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Dumbbell size={16} className="text-[#E53935]" aria-hidden="true" />
          <h3 className="text-[14px] font-semibold text-[#F3F4F6]">
            {isHe ? 'אימון ושכיבות סמיכה' : 'Training & Push-Ups'}
          </h3>
        </div>
        <span
          data-testid="training-style-badge"
          className="rounded-lg border border-white/8 bg-[#0D0E12] px-2 py-0.5 text-[11px] font-medium text-[#9CA3AF]"
        >
          {isHe ? styleMeta.labelHe : styleMeta.labelEn}
        </span>
      </div>

      {/* a) Push-Ups Quick Counter */}
      <div className="mt-3.5 rounded-xl border border-white/8 bg-[#0D0E12]/80 p-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span
              dir="ltr"
              data-testid="pushups-count"
              className="font-mono-clock text-[19px] font-bold text-[#F3F4F6]"
            >
              {pushUpsDone} / {pushUpsGoal}
            </span>
            <span className="text-[12px] text-[#9CA3AF]">
              {isHe ? 'שכיבות סמיכה' : 'push-ups'}
            </span>
          </div>

          <span
            dir="ltr"
            data-testid="pushups-status"
            className={`font-mono-clock text-[11px] font-semibold ${
              progress.pushUpsGoalMet ? 'text-emerald-400' : 'text-[#9CA3AF]'
            }`}
          >
            {progress.pushUpsGoalMet
              ? isHe
                ? 'יעד הושלם ✓'
                : 'Goal Hit ✓'
              : `${progress.pushUpsPct}%`}
          </span>
        </div>

        {/* Thin Progress Bar */}
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
          <div
            data-testid="pushups-progress-bar"
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progress.pushUpsPct}%`,
              backgroundColor: progress.pushUpsGoalMet ? '#34D399' : '#F3F4F6',
            }}
          />
        </div>

        {/* Fast 1-Tap Increment Row */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {([10, 20, 25] as const).map((inc) => (
            <button
              key={inc}
              type="button"
              data-testid={`pushups-add-${inc}`}
              onClick={() => onAddPushUps(inc)}
              className="font-mono-clock inline-flex h-8 items-center justify-center rounded-xl border border-white/10 bg-[#1C1F27] px-2.5 text-[12px] font-semibold text-[#F3F4F6] transition-colors hover:border-[#E53935]/60 hover:bg-[#1C1F27]/80"
            >
              +{inc}
            </button>
          ))}

          <button
            type="button"
            data-testid="pushups-custom-toggle"
            aria-expanded={showCustomPushUps}
            onClick={() => setShowCustomPushUps((v) => !v)}
            className={`inline-flex h-8 items-center justify-center rounded-xl border px-2.5 text-[11px] font-semibold transition-colors ${
              showCustomPushUps
                ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                : 'border-white/10 bg-[#0D0E12] text-[#9CA3AF] hover:text-[#F3F4F6]'
            }`}
          >
            {isHe ? '+מותאם' : '+Custom'}
          </button>

          <button
            type="button"
            data-testid="pushups-undo-btn"
            disabled={!canUndoPushUps}
            onClick={onUndoPushUps}
            aria-label={isHe ? 'בטל תוספת שכיבות סמיכה' : 'Undo last push-ups'}
            className="ms-auto inline-flex h-8 items-center gap-1 rounded-xl border border-white/10 bg-[#0D0E12] px-2.5 text-[11px] font-medium text-[#9CA3AF] transition-colors hover:text-[#F3F4F6] disabled:opacity-35"
          >
            <Undo2 size={12} aria-hidden="true" />
            <span>{isHe ? 'בטל' : 'Undo'}</span>
          </button>
        </div>

        {/* Inline Custom Rep Adder */}
        {showCustomPushUps && (
          <form
            onSubmit={handleSubmitCustomPushUps}
            className="mt-2.5 flex items-center gap-2 border-t border-white/8 pt-2.5"
          >
            <input
              type="number"
              min={1}
              max={500}
              data-testid="pushups-custom-input"
              value={customPushUpsText}
              onChange={(e) => setCustomPushUpsText(e.target.value)}
              aria-label={isHe ? 'מספר חזרות מותאם' : 'Custom push-up reps'}
              className="font-mono-clock h-8 w-20 rounded-lg border border-white/10 bg-[#15171E] px-2.5 text-[12px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
            />
            <button
              type="submit"
              data-testid="pushups-custom-submit"
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#E53935] px-3 text-[11px] font-semibold text-white transition-opacity hover:opacity-95"
            >
              <Plus size={12} aria-hidden="true" />
              <span>{isHe ? 'הוסף חזרות' : 'Add Reps'}</span>
            </button>
          </form>
        )}
      </div>

      {/* b) Daily Workout Checklist */}
      <div className="mt-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-[#F3F4F6]">
            {isHe ? 'צ׳קליסט אימון יומי' : 'Daily Workout Checklist'}
          </span>
          <span
            dir="ltr"
            data-testid="workout-checklist-progress"
            className="font-mono-clock text-[11px] text-[#9CA3AF]"
          >
            {exercisesDone}/{exercises.length}
          </span>
        </div>

        <div className="mt-2 flex flex-col gap-1.5">
          {exercises.map((ex) => (
            <div
              key={ex.id}
              data-testid={`workout-ex-${ex.id}`}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/6 bg-[#0D0E12]/70 px-3 py-2"
            >
              <button
                type="button"
                data-testid={`workout-ex-toggle-${ex.id}`}
                onClick={() => onToggleExercise(ex.id)}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-start"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-md border ${
                    ex.done
                      ? 'border-emerald-400 bg-emerald-400/20 text-emerald-300'
                      : 'border-white/25 bg-transparent'
                  }`}
                >
                  {ex.done && <Check size={11} strokeWidth={2.5} aria-hidden="true" />}
                </span>
                <div className="min-w-0">
                  <div
                    className={`truncate text-[12px] font-medium ${
                      ex.done ? 'text-[#9CA3AF] line-through' : 'text-[#F3F4F6]'
                    }`}
                  >
                    {isHe ? ex.titleHe : ex.titleEn}
                  </div>
                  <div className="font-mono-clock text-[10px] text-[#9CA3AF]">
                    {isHe ? ex.detailHe : ex.detailEn}
                  </div>
                </div>
              </button>

              {ex.isCustom && (
                <button
                  type="button"
                  onClick={() => onDeleteExercise(ex.id)}
                  aria-label={isHe ? `מחק ${ex.titleHe}` : `Delete ${ex.titleEn}`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#9CA3AF] hover:bg-white/6 hover:text-[#E53935]"
                >
                  <Trash2 size={12} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Add Custom Exercise */}
        <form onSubmit={handleSubmitCustomExercise} className="mt-2.5 flex items-center gap-2">
          <input
            type="text"
            data-testid="custom-exercise-input"
            value={customExerciseInput}
            onChange={(e) => setCustomExerciseInput(e.target.value)}
            placeholder={isHe ? 'הוסף תרגיל מותאם...' : 'Add custom exercise...'}
            aria-label={isHe ? 'הוסף תרגיל מותאם' : 'Add custom exercise'}
            className="h-9 flex-1 rounded-xl border border-white/10 bg-[#0D0E12] px-3 text-[12px] text-[#F3F4F6] placeholder:text-[#9CA3AF] outline-none focus:border-[#E53935]"
          />
          <button
            type="submit"
            data-testid="custom-exercise-submit"
            disabled={!customExerciseInput.trim()}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-white/12 bg-[#1C1F27] px-3 text-[11px] font-semibold text-[#F3F4F6] transition-colors hover:border-white/25 disabled:opacity-40"
          >
            <Plus size={13} aria-hidden="true" />
            <span>{isHe ? 'הוסף' : 'Add'}</span>
          </button>
        </form>

        {/* Complete Workout CTA */}
        <button
          type="button"
          data-testid="complete-workout-btn"
          aria-pressed={workoutCompleted}
          onClick={onToggleCompleteWorkout}
          className={`mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl border text-[12px] font-semibold transition-colors ${
            workoutCompleted
              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              : 'border-white/12 bg-[#1C1F27] text-[#F3F4F6] hover:border-[#E53935]/60'
          }`}
        >
          <span>
            {workoutCompleted
              ? isHe
                ? 'האימון הושלם ✓'
                : 'Workout Completed ✓'
              : isHe
                ? 'סיים אימון ✓'
                : 'Complete Workout ✓'}
          </span>
        </button>

        {/* Cross-System Unified Fuel Link Notice */}
        <div
          data-testid="training-fuel-sync-note"
          className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[#9CA3AF]"
        >
          <Flame
            size={11}
            className={trainingDayActive ? 'shrink-0 text-[#E53935]' : 'shrink-0 text-[#9CA3AF]'}
            aria-hidden="true"
          />
          <span>
            {trainingDayActive
              ? isHe
                ? 'יום אימון פעיל — Fuel עודכן אוטומטית (+250 קק״ל · +20g חלבון).'
                : 'Training Day active — Fuel auto-boosted (+250 kcal · +20g protein).'
              : isHe
                ? 'השלמת יעד שכיבות סמיכה או האימון תפעיל אוטומטית יום אימון (+250 קק״ל · +20g חלבון).'
                : 'Hitting your push-ups goal or completing workout auto-enables Training Day (+250 kcal · +20g protein).'}
          </span>
        </div>
      </div>
    </section>
  );
}

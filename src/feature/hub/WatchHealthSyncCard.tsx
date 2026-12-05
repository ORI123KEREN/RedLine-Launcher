import { Activity, Check, Flame, Footprints, Heart, Moon, RefreshCw, Watch } from 'lucide-react';
import type { HealthSyncSetupState } from '../../core/onboarding/types';
import {
  WATCH_PREVIEW_SCENARIOS,
  type WatchCoordinationResult,
  type WatchHealthSnapshot,
  type WatchPreviewScenarioId,
} from '../../core/daily/healthSync';

interface WatchHealthSyncCardProps {
  compact?: boolean;
  healthSync: HealthSyncSetupState;
  snapshot: WatchHealthSnapshot;
  coordination: WatchCoordinationResult;
  activeScenario: WatchPreviewScenarioId;
  nightLockTime: string;
  nightScheduleTightened: boolean;
  onSelectScenario: (id: WatchPreviewScenarioId) => void;
  onSyncNow: () => void;
  onEnableHealthConnect: () => void;
  onTightenNightSchedule: (targetTime: string) => void;
}

export function WatchHealthSyncCard({
  compact = false,
  healthSync,
  snapshot,
  coordination,
  activeScenario,
  nightLockTime,
  nightScheduleTightened,
  onSelectScenario,
  onSyncNow,
  onEnableHealthConnect,
  onTightenNightSchedule,
}: WatchHealthSyncCardProps) {
  const sourceLabel =
    healthSync.source === 'health_connect'
      ? 'Health Connect'
      : healthSync.source === 'google_fit'
        ? 'Google Fit'
        : 'Phone Only';

  const hasMetric = (id: HealthSyncSetupState['metrics'][number]) =>
    healthSync.metrics.includes(id);

  return (
    <div className="flex flex-col gap-3">
      {/* Compact Watch & Health Sync Bar */}
      <section
        data-testid="watch-health-sync-card"
        className={`rounded-2xl border border-white/8 bg-[#15171E] ${compact ? 'p-3.5' : 'p-5'}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Watch size={15} className="shrink-0 text-[#E53935]" aria-hidden="true" />
              <h3 className="truncate text-[13px] font-semibold text-[#F3F4F6]">
                Watch & Health Sync
              </h3>
            </div>
            <div
              data-testid="hub-health-source-badge"
              className="font-mono-clock mt-0.5 text-[10px] text-[#9CA3AF]"
            >
              {coordination.isConnected
                ? `${sourceLabel} · ${snapshot.lastSyncedLabel}`
                : sourceLabel}
            </div>
          </div>

          {coordination.isConnected ? (
            <button
              type="button"
              data-testid="hub-watch-sync-now"
              onClick={onSyncNow}
              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-[#0D0E12] px-2.5 text-[11px] font-medium text-[#9CA3AF] transition-colors hover:text-[#F3F4F6]"
            >
              <RefreshCw size={11} aria-hidden="true" />
              <span>Sync</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="hub-enable-health-connect"
              onClick={onEnableHealthConnect}
              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg bg-[#E53935] px-2.5 text-[11px] font-semibold text-white transition-opacity hover:opacity-95"
            >
              <span>Connect</span>
            </button>
          )}
        </div>

        {coordination.isConnected ? (
          <>
            {/* Interactive Preview Scenario Switcher */}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-[#9CA3AF]">Preview:</span>
              {WATCH_PREVIEW_SCENARIOS.map((sc) => {
                const active = activeScenario === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    aria-pressed={active}
                    data-testid={`watch-scenario-${sc.id}`}
                    onClick={() => onSelectScenario(sc.id)}
                    className={`rounded-lg border px-2 py-1 text-[10px] font-medium transition-colors ${
                      active
                        ? 'border-[#E53935] bg-[#1C1F27] text-[#F3F4F6]'
                        : 'border-white/8 bg-[#0D0E12] text-[#9CA3AF] hover:text-[#F3F4F6]'
                    }`}
                  >
                    {sc.label}
                  </button>
                );
              })}
            </div>

            {/* Steps Progress Row */}
            {hasMetric('steps') && (
              <div className="mt-3 rounded-xl border border-white/8 bg-[#0D0E12]/80 p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Footprints size={13} className="text-[#9CA3AF]" aria-hidden="true" />
                    <span
                      data-testid="hub-watch-steps"
                      className="font-mono-clock text-[14px] font-semibold text-[#F3F4F6]"
                    >
                      {snapshot.steps.toLocaleString('en-US')}
                    </span>
                    <span className="font-mono-clock text-[11px] text-[#9CA3AF]">
                      / {healthSync.dailyStepsGoal.toLocaleString('en-US')} steps
                    </span>
                  </div>
                  <span
                    className={`font-mono-clock text-[11px] font-semibold ${
                      coordination.stepsGoalMet ? 'text-emerald-400' : 'text-[#9CA3AF]'
                    }`}
                  >
                    {coordination.stepsGoalMet ? 'Goal Hit ✓' : `${coordination.stepsPct}%`}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${coordination.stepsPct}%`,
                      backgroundColor: coordination.stepsGoalMet ? '#34D399' : '#F3F4F6',
                    }}
                  />
                </div>
              </div>
            )}

            {/* 3 Compact Watch Telemetry Tiles */}
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {hasMetric('active_calories') && (
                <div className="rounded-xl border border-white/6 bg-[#0D0E12]/70 px-2.5 py-2">
                  <div className="flex items-center gap-1 text-[10px] text-[#9CA3AF]">
                    <Flame size={10} className="text-[#E53935]" aria-hidden="true" />
                    <span>Active</span>
                  </div>
                  <div
                    data-testid="hub-watch-active-kcal"
                    className="font-mono-clock mt-0.5 text-[13px] font-semibold text-[#F3F4F6]"
                  >
                    {snapshot.activeBurnedKcal} kcal
                  </div>
                </div>
              )}

              {hasMetric('sleep') && (
                <div
                  className={`rounded-xl border px-2.5 py-2 ${
                    coordination.sleepRecoveryNeeded
                      ? 'border-[#E53935]/50 bg-[#E53935]/10'
                      : 'border-white/6 bg-[#0D0E12]/70'
                  }`}
                >
                  <div className="flex items-center gap-1 text-[10px] text-[#9CA3AF]">
                    <Moon
                      size={10}
                      className={coordination.sleepRecoveryNeeded ? 'text-[#E53935]' : 'text-[#9CA3AF]'}
                      aria-hidden="true"
                    />
                    <span>Sleep</span>
                  </div>
                  <div
                    data-testid="hub-watch-sleep"
                    className={`font-mono-clock mt-0.5 text-[13px] font-semibold ${
                      coordination.sleepRecoveryNeeded ? 'text-[#E53935]' : 'text-[#F3F4F6]'
                    }`}
                  >
                    {snapshot.sleepHours.toFixed(1)}h
                  </div>
                </div>
              )}

              {hasMetric('heart_rate') && (
                <div className="rounded-xl border border-white/6 bg-[#0D0E12]/70 px-2.5 py-2">
                  <div className="flex items-center gap-1 text-[10px] text-[#9CA3AF]">
                    <Heart size={10} className="text-[#9CA3AF]" aria-hidden="true" />
                    <span>Rest HR</span>
                  </div>
                  <div
                    data-testid="hub-watch-hr"
                    className="font-mono-clock mt-0.5 text-[13px] font-semibold text-[#F3F4F6]"
                  >
                    {snapshot.restingHrBpm} bpm
                  </div>
                </div>
              )}
            </div>

            {/* Auto-Synced Watch Workout Confirmation */}
            {coordination.autoWorkoutDetected && snapshot.syncedWorkoutTitle && (
              <div
                data-testid="hub-watch-workout-sync-note"
                className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-300"
              >
                <Activity size={12} className="shrink-0" aria-hidden="true" />
                <span>
                  Synced: {snapshot.syncedWorkoutTitle} → Workout completed &amp; Fuel boosted (+
                  {coordination.fuelBonusKcal} kcal · +{coordination.fuelBonusProteinG}g P)
                </span>
              </div>
            )}
          </>
        ) : (
          <p className="mt-2 text-[11px] text-[#9CA3AF]">
            Watch sync is paused. Connect Google Health Connect on Android to bridge Google Fit,
            Samsung, Xiaomi, Pixel, or Garmin metrics automatically.
          </p>
        )}
      </section>

      {/* Conditional Sleep Recovery Banner (ONLY shown when sleep < 6.5h) */}
      {coordination.sleepRecoveryNeeded && (
        <section
          data-testid="sleep-recovery-banner"
          className="flex flex-col gap-2.5 rounded-2xl border border-[#E53935]/45 bg-[#1C1F27] p-3.5"
        >
          <div className="flex items-start gap-2.5">
            <Moon size={15} className="mt-0.5 shrink-0 text-[#E53935]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-semibold text-[#F3F4F6]">
                Redline Recovery Alert · {snapshot.sleepHours.toFixed(1)}h Sleep
              </div>
              <p className="mt-0.5 text-[11px] leading-snug text-[#9CA3AF]">
                Short sleep detected. Shift tonight&apos;s Night Redline earlier to protect deep
                recovery.
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="tighten-night-schedule-btn"
            disabled={nightScheduleTightened}
            onClick={() => onTightenNightSchedule(coordination.recommendedNightLockTime)}
            className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl px-3 text-[12px] font-semibold transition-colors ${
              nightScheduleTightened
                ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'bg-[#E53935] text-white hover:opacity-95'
            }`}
          >
            {nightScheduleTightened ? (
              <>
                <Check size={13} aria-hidden="true" />
                <span>Night Redline shifted to {nightLockTime} ✓</span>
              </>
            ) : (
              <span>
                Tighten Night Schedule ({nightLockTime} → {coordination.recommendedNightLockTime})
              </span>
            )}
          </button>
        </section>
      )}
    </div>
  );
}

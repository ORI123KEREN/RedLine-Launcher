import { useCallback, useMemo, useState } from 'react';
import {
  Brain,
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  Code2,
  Copy,
  Dumbbell,
  FileJson,
  Flame,
  Loader2,
  Send,
  Shield,
  Shirt,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  buildLocalAdvisorReply,
  buildLocalFallbackBlueprint,
  buildRedlineExportProfile,
} from '../../core/onboarding/profileExport';
import {
  APP_LANGUAGE_OPTIONS,
  type AiConfigState,
  type AiTone,
  type OnboardingState,
  type OnboardingStepId,
  type RedlineDailyBlueprint,
} from '../../core/onboarding/types';
import { AndroidDownloadGuide } from './AndroidDownloadGuide';

interface Step5BlueprintProps {
  state: OnboardingState;
  stepIndex?: number;
  totalSteps?: number;
  onUpdateAiConfig: (patch: Partial<AiConfigState>) => void;
  onEditStep: (step: OnboardingStepId) => void;
  onApplyAndTryLauncher: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const AI_TONE_OPTIONS: { id: AiTone; title: string; desc: string }[] = [
  {
    id: 'tactical_direct',
    title: 'Tactical & Direct',
    desc: 'Zero fluff. Crisp numbers, clear actions, fast course-corrections.',
  },
  {
    id: 'calm_coach',
    title: 'Calm Analytical Coach',
    desc: 'Composed guidance focused on sustainable consistency and recovery.',
  },
  {
    id: 'strict_accountability',
    title: 'Strict Accountability',
    desc: 'High-standard enforcement when screen limits or workouts slip.',
  },
];

const QUICK_PROMPTS = [
  'Heading to train at 18:00 and it is cool outside — what should I wear and eat after?',
  'I went 300 kcal over and lost time on YouTube — how do I reset today?',
  'How should I split my daily push-ups around my focus blocks?',
];

export function Step5Blueprint({
  state,
  stepIndex = 6,
  totalSteps = 6,
  onUpdateAiConfig,
  onEditStep,
  onApplyAndTryLauncher,
}: Step5BlueprintProps) {
  const exportProfile = useMemo(() => buildRedlineExportProfile(state), [state]);
  const setupCode = exportProfile.setupCode;
  const exportJsonString = useMemo(
    () => JSON.stringify(exportProfile, null, 2),
    [exportProfile]
  );

  // Instant, zero-cost client-side Unified Personal OS Blueprint
  const localBlueprint = useMemo(() => buildLocalFallbackBlueprint(state), [state]);
  const [aiEnhancedBlueprint, setAiEnhancedBlueprint] = useState<RedlineDailyBlueprint | null>(
    null
  );
  const [aiEnhancing, setAiEnhancing] = useState(false);
  const [aiEnhancementNote, setAiEnhancementNote] = useState<string | null>(null);

  const blueprint = aiEnhancedBlueprint ?? localBlueprint;

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [showJsonPreview, setShowJsonPreview] = useState(false);

  const handleOptionalAiEnhance = useCallback(async () => {
    if (aiEnhancing) return;
    setAiEnhancing(true);
    setAiEnhancementNote(null);

    try {
      const res = await fetch('/api/redline/blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: exportProfile, language: 'en' }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.blueprint) {
        setAiEnhancedBlueprint({
          ...localBlueprint,
          ...(data.blueprint as Partial<RedlineDailyBlueprint>),
        });
        setAiEnhancementNote('Refined with live Redline AI.');
      } else {
        setAiEnhancementNote(
          'Your instant local Blueprint is active and tailored to your full 6-step profile.'
        );
      }
    } catch {
      setAiEnhancementNote(
        'Your instant local Blueprint is active and tailored to your full 6-step profile.'
      );
    } finally {
      setAiEnhancing(false);
    }
  }, [aiEnhancing, exportProfile, localBlueprint]);

  const sendChatMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || chatLoading) return;

      const userMsg: ChatMessage = {
        id: `u_${Date.now()}`,
        role: 'user',
        text: trimmed,
      };
      setChatMessages((prev) => [...prev, userMsg]);
      setChatInput('');
      setChatLoading(true);

      window.setTimeout(() => {
        const reply = buildLocalAdvisorReply(state, trimmed);
        setChatMessages((prev) => [
          ...prev,
          {
            id: `m_${Date.now()}`,
            role: 'model',
            text: reply,
          },
        ]);
        setChatLoading(false);
      }, 200);
    },
    [chatLoading, state]
  );

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(setupCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportJsonString);
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleExportJsonFile = () => {
    const blob = new Blob([exportJsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'redline_profile.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const appLangOption =
    APP_LANGUAGE_OPTIONS.find((l) => l.id === state.identity.preferredAppLanguage) ??
    APP_LANGUAGE_OPTIONS[0];

  const toneLabel =
    AI_TONE_OPTIONS.find((t) => t.id === state.aiConfig.tone)?.title ?? 'Tactical & Direct';

  return (
    <div className="flex flex-col gap-7" data-testid="step-6-blueprint">
      {/* Header + Auto-Apply Primary Action */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#9CA3AF]">
            Step {stepIndex} of {totalSteps} · AI Personality & Unified OS Blueprint
          </div>
          <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
            Your Redline 2.0 Personal OS Is Ready
          </h2>
          <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
            Every setting is synced directly to your interactive Launcher and Daily Hub — pick your
            AI coach style below, launch the live preview, or install on Android.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onApplyAndTryLauncher}
            data-testid="try-configured-launcher-btn"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#E53935] px-5 text-[14px] font-semibold text-white transition-opacity hover:opacity-95"
          >
            <Smartphone size={16} aria-hidden="true" />
            <span>Open Interactive Launcher</span>
          </button>

          <button
            type="button"
            onClick={handleOptionalAiEnhance}
            disabled={aiEnhancing}
            data-testid="optional-ai-enhance-btn"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-[#15171E] px-4 text-[13px] font-medium text-[#F3F4F6] transition-colors hover:border-white/20 hover:bg-[#1C1F27] disabled:opacity-50"
          >
            {aiEnhancing ? (
              <Loader2 size={14} className="animate-spin text-[#E53935]" aria-hidden="true" />
            ) : (
              <Sparkles size={14} className="text-[#E53935]" aria-hidden="true" />
            )}
            <span>Refine with AI</span>
          </button>
        </div>
      </div>

      {/* ==================== 1. AI MANAGER PERSONALITY ==================== */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Brain size={16} className="text-[#E53935]" aria-hidden="true" />
            <h3 className="text-[14px] font-semibold text-[#F3F4F6]">AI Coach Personality</h3>
          </div>
          <span className="font-mono-clock text-[11px] text-[#9CA3AF]">
            Android App Language: {appLangOption.label} ({appLangOption.nativeLabel}) ·{' '}
            {state.identity.unitSystem === 'imperial' ? 'Imperial' : 'Metric'} ·{' '}
            {state.identity.clockFormat}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {AI_TONE_OPTIONS.map((opt) => {
            const active = state.aiConfig.tone === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                data-testid={`ai-tone-${opt.id}`}
                onClick={() => {
                  setAiEnhancedBlueprint(null);
                  onUpdateAiConfig({ tone: opt.id });
                }}
                className={`flex flex-col rounded-xl border p-3.5 text-start transition-colors ${
                  active
                    ? 'border-[#E53935] bg-[#1C1F27]'
                    : 'border-white/8 bg-[#0D0E12]/60 hover:border-white/18'
                }`}
              >
                <span className="text-[14px] font-semibold text-[#F3F4F6]">{opt.title}</span>
                <span className="mt-1 text-[12px] leading-snug text-[#9CA3AF]">{opt.desc}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-white/8 pt-4 sm:grid-cols-2">
          <button
            type="button"
            role="switch"
            aria-checked={state.aiConfig.trainingFuelStyleSync}
            onClick={() =>
              onUpdateAiConfig({ trainingFuelStyleSync: !state.aiConfig.trainingFuelStyleSync })
            }
            className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0D0E12]/60 px-3.5 py-2.5 text-start"
          >
            <div>
              <div className="text-[13px] font-medium text-[#F3F4F6]">
                Training + Fuel + Style Sync
              </div>
              <div className="text-[11px] text-[#9CA3AF]">
                Adapt recovery protein & outfit layers on workout days
              </div>
            </div>
            <span
              className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                state.aiConfig.trainingFuelStyleSync ? 'bg-[#E53935]' : 'bg-white/15'
              }`}
            >
              <span
                className="h-4 w-4 rounded-full bg-white"
                style={{ marginLeft: state.aiConfig.trainingFuelStyleSync ? 'auto' : '0' }}
              />
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={state.aiConfig.nightRedlineNutritionSync}
            onClick={() =>
              onUpdateAiConfig({
                nightRedlineNutritionSync: !state.aiConfig.nightRedlineNutritionSync,
              })
            }
            className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0D0E12]/60 px-3.5 py-2.5 text-start"
          >
            <div>
              <div className="text-[13px] font-medium text-[#F3F4F6]">
                Night Redline Nutrition Guard
              </div>
              <div className="text-[11px] text-[#9CA3AF]">
                Close kitchen reminders automatically at bedtime ({state.identity.bedTime})
              </div>
            </div>
            <span
              className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                state.aiConfig.nightRedlineNutritionSync ? 'bg-[#E53935]' : 'bg-white/15'
              }`}
            >
              <span
                className="h-4 w-4 rounded-full bg-white"
                style={{ marginLeft: state.aiConfig.nightRedlineNutritionSync ? 'auto' : '0' }}
              />
            </span>
          </button>
        </div>
      </section>

      {aiEnhancementNote && (
        <div className="rounded-xl border border-white/10 bg-[#15171E] px-4 py-2.5 text-[12px] text-[#9CA3AF]">
          {aiEnhancementNote}
        </div>
      )}

      {/* ==================== 2. 4-PILLAR UNIFIED PERSONAL OS BLUEPRINT ==================== */}
      <div className="flex flex-col gap-4" data-testid="blueprint-cards">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Pillar 1: Focus & Screen-Time */}
          <article className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[12px] font-medium text-[#9CA3AF]">
                  <Shield size={15} className="text-[#E53935]" aria-hidden="true" />
                  <span>Focus & Screen-Time Discipline</span>
                </div>
                <button
                  type="button"
                  onClick={() => onEditStep('focus')}
                  className="text-[11px] text-[#9CA3AF] underline-offset-2 hover:text-[#F3F4F6] hover:underline"
                >
                  Edit
                </button>
              </div>
              <h3 className="mt-2.5 text-[16px] font-semibold text-[#F3F4F6]">
                {blueprint.focusTitle}
              </h3>
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[#9CA3AF]">
                {blueprint.focusBullets.map((bullet, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E53935]"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-white/6 pt-3 font-mono-clock text-[11px] text-[#9CA3AF]">
              <span>Applied daily cap: {state.focus.dailyBudgetMinutes}m</span>
              <span>
                {state.focus.strictness === 'strict_zero_bypass' ? 'Strict Zero-Bypass' : 'Balanced'}
              </span>
            </div>
          </article>

          {/* Pillar 2: Fuel & Nutrition */}
          <article className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[12px] font-medium text-[#9CA3AF]">
                  <Flame size={15} className="text-[#E53935]" aria-hidden="true" />
                  <span>Fuel & Nutrition Targets</span>
                </div>
                <button
                  type="button"
                  onClick={() => onEditStep('fuel')}
                  className="text-[11px] text-[#9CA3AF] underline-offset-2 hover:text-[#F3F4F6] hover:underline"
                >
                  Edit
                </button>
              </div>
              <h3 className="mt-2.5 text-[16px] font-semibold text-[#F3F4F6]">
                {blueprint.nutritionTitle}
              </h3>
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[#9CA3AF]">
                {blueprint.nutritionMeals.map((meal, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/35"
                      aria-hidden="true"
                    />
                    <span>{meal}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-white/6 pt-3 font-mono-clock text-[11px] text-[#9CA3AF]">
              <span>{exportProfile.nutrition.targets.dailyCaloriesKcal} kcal</span>
              <span>{exportProfile.nutrition.targets.dailyProteinG}g protein</span>
              <span>{exportProfile.nutrition.targets.waterLiters}L water</span>
            </div>
          </article>

          {/* Pillar 3: Training & Push-Ups */}
          <article
            data-testid="blueprint-training-card"
            className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[12px] font-medium text-[#9CA3AF]">
                  <Dumbbell size={15} className="text-[#E53935]" aria-hidden="true" />
                  <span>Training & Push-Ups Plan</span>
                </div>
                <button
                  type="button"
                  onClick={() => onEditStep('training')}
                  className="text-[11px] text-[#9CA3AF] underline-offset-2 hover:text-[#F3F4F6] hover:underline"
                >
                  Edit
                </button>
              </div>
              <h3 className="mt-2.5 text-[16px] font-semibold text-[#F3F4F6]">
                {blueprint.trainingTitle}
              </h3>
              <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-[#E53935]/35 bg-[#1C1F27] px-2.5 py-1 font-mono-clock text-[12px] text-[#F3F4F6]">
                <span>Push-Up Sets:</span>
                <span className="font-semibold text-[#E53935]">
                  {blueprint.trainingPushUpsPlan}
                </span>
              </div>
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[#9CA3AF]">
                {blueprint.trainingBullets.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E53935]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/6 pt-3 font-mono-clock text-[11px] text-[#9CA3AF]">
              <span>{state.training.dailyPushUpsGoal} push-ups / day</span>
              <span>
                {state.healthSync.source === 'none'
                  ? `${state.training.weeklyTrainingDays} sessions / wk`
                  : `${state.healthSync.dailyStepsGoal.toLocaleString('en-US')} steps · ${state.healthSync.source === 'health_connect' ? 'Health Connect' : 'Google Fit'}`}
              </span>
            </div>
          </article>

          {/* Pillar 4: Wardrobe & Daily Style */}
          <article className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[12px] font-medium text-[#9CA3AF]">
                  <Shirt size={15} className="text-[#E53935]" aria-hidden="true" />
                  <span>Wardrobe & Daily Style</span>
                </div>
                <button
                  type="button"
                  onClick={() => onEditStep('wardrobe')}
                  className="text-[11px] text-[#9CA3AF] underline-offset-2 hover:text-[#F3F4F6] hover:underline"
                >
                  Edit
                </button>
              </div>
              <h3 className="mt-2.5 text-[16px] font-semibold text-[#F3F4F6]">
                {blueprint.outfitTitle}
              </h3>
              <div className="mt-1 text-[12px] text-[#9CA3AF]">{blueprint.simulatedWeather}</div>
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[#F3F4F6]">
                {blueprint.outfitItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/40"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-4 border-t border-white/6 pt-3 text-[12px] leading-relaxed text-[#9CA3AF]">
              {blueprint.outfitNote}
            </p>
          </article>
        </div>

        {/* Cross-System Insight Highlight */}
        <div className="rounded-2xl border border-[#E53935]/35 bg-[#1C1F27] p-5">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#F3F4F6]">
            <Sparkles size={15} className="text-[#E53935]" aria-hidden="true" />
            <span>Unified Cross-System Insight · {toneLabel}</span>
          </div>
          <p className="mt-2 text-[14px] leading-relaxed text-[#F3F4F6]">
            {blueprint.crossSystemInsight}
          </p>
        </div>
      </div>

      {/* ==================== 3. DIRECT ANDROID APK DOWNLOAD + 3-STEP INSTALL GUIDE ==================== */}
      <AndroidDownloadGuide />

      {/* ==================== 4. GOOGLE SYNC PREVIEW + PROFILE BACKUP ==================== */}
      <section
        data-testid="android-sync-panel"
        className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      >
        <div
          data-testid="google-sync-preview-card"
          className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/6 text-[#F3F4F6]">
                <Cloud size={17} aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-[#F3F4F6]">
                  Google Account Sync & Backup (In-App)
                </h3>
                <div className="text-[11px] text-[#9CA3AF]">Optional · Private & Local-First</div>
              </div>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-[#9CA3AF]">
              Inside the Android app, optionally sign in with Google to back up your favorites,
              focus rules, nutrition targets, training split, and wardrobe across devices with zero
              extra accounts.
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3 text-[12px] text-[#9CA3AF]">
            <span>Available inside Redline Android Settings</span>
            <span className="font-mono-clock text-[11px] text-[#F3F4F6]">Android 12+</span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] text-[#9CA3AF]">Personal Setup Code</div>
              <div
                data-testid="setup-code-value"
                className="font-mono-clock mt-0.5 whitespace-nowrap text-[17px] font-semibold tracking-wider text-[#F3F4F6]"
              >
                {setupCode}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-[#1C1F27] px-3 text-[12px] font-medium text-[#F3F4F6] hover:border-white/20"
            >
              {copiedCode ? (
                <>
                  <Check size={14} className="text-[#E53935]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden="true" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportJsonFile}
              data-testid="export-json-btn"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/12 bg-[#1C1F27] px-3.5 text-[12px] font-medium text-[#F3F4F6] transition-colors hover:border-white/25"
            >
              <FileJson size={15} className="text-[#E53935]" aria-hidden="true" />
              <span>Export redline_profile.json</span>
            </button>

            <button
              type="button"
              onClick={handleCopyJson}
              data-testid="copy-json-btn"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/10 bg-[#0D0E12] px-3.5 text-[12px] font-medium text-[#9CA3AF] transition-colors hover:text-[#F3F4F6]"
            >
              {copiedJson ? (
                <>
                  <Check size={14} className="text-[#E53935]" aria-hidden="true" />
                  <span className="text-[#F3F4F6]">Copied</span>
                </>
              ) : (
                <>
                  <Code2 size={14} aria-hidden="true" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowJsonPreview((v) => !v)}
              className="inline-flex h-10 items-center gap-1 text-[12px] text-[#9CA3AF] hover:text-[#F3F4F6]"
            >
              {showJsonPreview ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              <span>Inspect JSON</span>
            </button>
          </div>

          {showJsonPreview && (
            <pre className="font-mono-clock mt-3 max-h-[200px] overflow-auto rounded-xl border border-white/8 bg-[#0D0E12] p-3 text-[11px] leading-relaxed text-[#9CA3AF]">
              {exportJsonString}
            </pre>
          )}
        </div>
      </section>

      {/* ==================== 5. INSTANT INTERACTIVE "ASK REDLINE" SANDBOX ==================== */}
      <section
        data-testid="ask-redline-sandbox"
        className="rounded-2xl border border-white/8 bg-[#15171E] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-semibold text-[#F3F4F6]">
              Interactive Preview: Ask Redline
            </h3>
            <p className="mt-0.5 text-[13px] text-[#9CA3AF]">
              Test how Redline combines your daily screen cap, fuel targets, push-up plan, and owned
              wardrobe instantaneously.
            </p>
          </div>
          <span className="font-mono-clock text-[11px] text-[#9CA3AF]">Tone: {toneLabel}</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              data-testid="quick-prompt-chip"
              disabled={chatLoading}
              onClick={() => sendChatMessage(prompt)}
              className="rounded-xl border border-white/10 bg-[#1C1F27] px-3.5 py-2 text-start text-[12px] text-[#F3F4F6] transition-colors hover:border-[#E53935]/60 disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {chatMessages.length > 0 && (
          <div className="mt-4 flex max-h-[280px] flex-col gap-3 overflow-y-auto rounded-xl border border-white/6 bg-[#0D0E12] p-4">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                data-testid={`chat-msg-${msg.role}`}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#1C1F27] text-[#F3F4F6]'
                      : 'border border-[#E53935]/30 bg-[#15171E] text-[#F3F4F6]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendChatMessage(chatInput);
          }}
          className="mt-4 flex items-center gap-2"
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask about an outfit, dinner macros, push-ups, or resetting focus..."
            className="h-11 flex-1 rounded-xl border border-white/10 bg-[#0D0E12] px-4 text-[13px] text-[#F3F4F6] placeholder:text-[#9CA3AF] outline-none focus:border-[#E53935]"
          />
          <button
            type="submit"
            disabled={chatLoading || !chatInput.trim()}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#E53935] px-4 text-[13px] font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-45"
          >
            <Send size={14} aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </section>
    </div>
  );
}

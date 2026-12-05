import { useCallback, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  Code2,
  Copy,
  FileJson,
  Flame,
  Loader2,
  Send,
  Shield,
  Shirt,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';
import {
  buildLocalAdvisorReply,
  buildLocalFallbackBlueprint,
  buildRedlineExportProfile,
} from '../../core/onboarding/profileExport';
import type {
  OnboardingState,
  OnboardingStepId,
  RedlineDailyBlueprint,
} from '../../core/onboarding/types';
import { AndroidDownloadGuide } from './AndroidDownloadGuide';

interface Step5BlueprintProps {
  language: LanguageCode;
  state: OnboardingState;
  stepIndex?: number;
  totalSteps?: number;
  onEditStep: (step: OnboardingStepId) => void;
  onApplyAndTryLauncher: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export function Step5Blueprint({
  language,
  state,
  stepIndex = 6,
  totalSteps = 6,
  onEditStep,
  onApplyAndTryLauncher,
}: Step5BlueprintProps) {
  const isHe = language === 'he';

  const exportProfile = useMemo(
    () => buildRedlineExportProfile(state, language),
    [state, language]
  );
  const setupCode = exportProfile.setupCode;
  const exportJsonString = useMemo(
    () => JSON.stringify(exportProfile, null, 2),
    [exportProfile]
  );

  // Instant, zero-cost client-side Blueprint is the primary default!
  const localBlueprint = useMemo(
    () => buildLocalFallbackBlueprint(state, language),
    [state, language]
  );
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

  // Optional rate-limited AI polish (never runs automatically, never shows scary errors)
  const handleOptionalAiEnhance = useCallback(async () => {
    if (aiEnhancing) return;
    setAiEnhancing(true);
    setAiEnhancementNote(null);

    try {
      const res = await fetch('/api/redline/blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: exportProfile, language }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.blueprint) {
        setAiEnhancedBlueprint(data.blueprint as RedlineDailyBlueprint);
        setAiEnhancementNote(
          isHe ? 'עודכן עם ניסוח Redline AI.' : 'Refined with live Redline AI.'
        );
      } else {
        setAiEnhancementNote(
          isHe
            ? 'התכנית המקומית שלך כבר מותאמת ומעודכנת — שדרוג ה-AI יהיה זמין שוב בהמשך.'
            : 'Your instant personalized Blueprint is ready — optional cloud AI polish can be tried again later.'
        );
      }
    } catch {
      setAiEnhancementNote(
        isHe
          ? 'התכנית המקומית שלך כבר מעודכנת ומותאמת אישית.'
          : 'Your instant local Blueprint is active and tailored to your profile.'
      );
    } finally {
      setAiEnhancing(false);
    }
  }, [aiEnhancing, exportProfile, language, isHe]);

  // Instant zero-cost local advisor with optional silent cloud upgrade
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

      // Respond immediately using the local zero-cost profile-aware advisor
      window.setTimeout(() => {
        const reply = buildLocalAdvisorReply(state, trimmed, language);
        setChatMessages((prev) => [
          ...prev,
          {
            id: `m_${Date.now()}`,
            role: 'model',
            text: reply,
          },
        ]);
        setChatLoading(false);
      }, 220);
    },
    [chatLoading, state, language]
  );

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(setupCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportJsonString);
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Clipboard blocked in restricted context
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

  const quickPrompts = isHe
    ? [
        'אני יוצא לאימון ב-18:00 וקר בחוץ, מה ללבוש ומה לאכול אחרי?',
        'חרגתי ב-300 קלוריות והלכתי לאיבוד ביוטיוב, איך מתקנים היום?',
      ]
    : [
        'Heading to train at 18:00 and it is cold outside — what should I wear and eat after?',
        'I went 300 kcal over and lost time on YouTube — how do I reset today?',
      ];

  const activeModuleCount =
    1 + (state.modules.nutrition ? 1 : 0) + (state.modules.wardrobe ? 1 : 0);

  return (
    <div className="flex flex-col gap-7" data-testid="step-5-blueprint">
      {/* Header + Auto-Apply Primary Action */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#9CA3AF]">
            {isHe
              ? `שלב ${stepIndex} מתוך ${totalSteps} · התכנית היומית שלך`
              : `Step ${stepIndex} of ${totalSteps} · Your Redline Daily Blueprint`}
          </div>
          <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
            {isHe ? 'פרופיל Redline 2.0 שלך מוכן והוחל אוטומטית' : 'Your Redline 2.0 Profile Is Ready'}
          </h2>
          <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
            {isHe
              ? 'ההגדרות שלך כבר הוזרמו ישירות לתצוגת ה-Launcher — אפשר לבדוק אותו עכשיו או להוריד לאנדרואיד.'
              : 'Your settings are already applied directly to the interactive Launcher preview — try it now or install on Android.'}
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
            <span>{isHe ? 'נסה את ה-Launcher שלך עכשיו' : 'Try Your Configured Launcher Now'}</span>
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
            <span>{isHe ? 'שדרג ניסוח עם AI' : 'Refine with AI'}</span>
          </button>
        </div>
      </div>

      {aiEnhancementNote && (
        <div className="rounded-xl border border-white/10 bg-[#15171E] px-4 py-2.5 text-[12px] text-[#9CA3AF]">
          {aiEnhancementNote}
        </div>
      )}

      {/* ==================== 1. INSTANT DAILY BLUEPRINT CARDS ==================== */}
      <div className="flex flex-col gap-4" data-testid="blueprint-cards">
        <div
          className={`grid grid-cols-1 gap-4 ${
            activeModuleCount === 3
              ? 'md:grid-cols-3'
              : activeModuleCount === 2
                ? 'md:grid-cols-2'
                : 'md:grid-cols-1'
          }`}
        >
          {/* Focus & Redline Card (Always On) */}
          <article className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[12px] font-medium text-[#9CA3AF]">
                  <Shield size={15} className="text-[#E53935]" aria-hidden="true" />
                  <span>{isHe ? 'פוקוס ומשמעת להיום' : "Today's Focus & Redline"}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onEditStep('focus')}
                  className="text-[11px] text-[#9CA3AF] underline-offset-2 hover:text-[#F3F4F6] hover:underline"
                >
                  {isHe ? 'ערוך' : 'Edit'}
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
            <div className="mt-4 border-t border-white/6 pt-3 text-[11px] text-[#9CA3AF]">
              {isHe ? 'תקציב יומי שהוחל בלאנצ׳ר:' : 'Applied daily cap:'}{' '}
              <span dir="ltr" className="font-mono-clock text-[#F3F4F6]">
                {state.focus.dailyBudgetMinutes}m
              </span>
            </div>
          </article>

          {/* Nutrition & Macros Card (Shown when Fuel module is ON) */}
          {state.modules.nutrition && (
            <article className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[12px] font-medium text-[#9CA3AF]">
                    <Flame size={15} className="text-[#E53935]" aria-hidden="true" />
                    <span>{isHe ? 'דלק ותזונה להיום' : "Today's Fuel & Macros"}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditStep('fuel')}
                    className="text-[11px] text-[#9CA3AF] underline-offset-2 hover:text-[#F3F4F6] hover:underline"
                  >
                    {isHe ? 'ערוך' : 'Edit'}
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
              <div
                dir="ltr"
                className="mt-4 flex items-center justify-between border-t border-white/6 pt-3 font-mono-clock text-[11px] text-[#9CA3AF]"
              >
                <span>{exportProfile.nutrition.targets.dailyCaloriesKcal} kcal</span>
                <span>{exportProfile.nutrition.targets.dailyProteinG}g P</span>
                <span>{exportProfile.nutrition.targets.waterLiters}L H2O</span>
              </div>
            </article>
          )}

          {/* Wardrobe & Outfit Card (Shown when Wardrobe module is ON) */}
          {state.modules.wardrobe && (
            <article className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[12px] font-medium text-[#9CA3AF]">
                    <Shirt size={15} className="text-[#E53935]" aria-hidden="true" />
                    <span>{isHe ? 'אאוטפיט מומלץ להיום' : "Today's Suggested Outfit"}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditStep('wardrobe')}
                    className="text-[11px] text-[#9CA3AF] underline-offset-2 hover:text-[#F3F4F6] hover:underline"
                  >
                    {isHe ? 'ערוך' : 'Edit'}
                  </button>
                </div>
                <h3 className="mt-2.5 text-[16px] font-semibold text-[#F3F4F6]">
                  {blueprint.outfitTitle}
                </h3>
                <div className="mt-1 text-[12px] text-[#9CA3AF]">
                  {blueprint.simulatedWeather}
                </div>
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
          )}
        </div>

        {/* Cross-System Insight Highlight */}
        <div className="rounded-2xl border border-[#E53935]/35 bg-[#1C1F27] p-5">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#F3F4F6]">
            <Sparkles size={15} className="text-[#E53935]" aria-hidden="true" />
            <span>
              {isHe ? 'תובנה בין-מערכתית · Redline' : 'Cross-System Insight · Redline'}
            </span>
          </div>
          <p className="mt-2 text-[14px] leading-relaxed text-[#F3F4F6]">
            {blueprint.crossSystemInsight}
          </p>
        </div>
      </div>

      {/* ==================== 2. DIRECT ANDROID APK DOWNLOAD + 3-STEP INSTALL GUIDE ==================== */}
      <AndroidDownloadGuide language={language} />

      {/* ==================== 3. GOOGLE SYNC PREVIEW + PROFILE SUMMARY & BACKUP ==================== */}
      <section
        data-testid="android-sync-panel"
        className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      >
        {/* Optional Google Account Sync Preview Card */}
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
                  {isHe
                    ? 'סנכרון וגיבוי עם חשבון Google (באפליקציה)'
                    : 'Google Account Sync & Backup (In-App)'}
                </h3>
                <div className="text-[11px] text-[#9CA3AF]">
                  {isHe ? 'אופציונלי · מוצפן ופרטי' : 'Optional · Private & Local-First'}
                </div>
              </div>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-[#9CA3AF]">
              {isHe
                ? 'אחרי התקנת האפליקציה באנדרואיד תוכל לחבר חשבון Google לגיבוי אוטומטי של המועדפים, חוקי זמן המסך, התזונה והארון במעבר בין מכשירים — בלי להקים חשבון חדש.'
                : 'Inside the Android app, optionally sign in with Google to back up your favorites, focus rules, nutrition targets, and wardrobe across phones with zero extra accounts.'}
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3 text-[12px] text-[#9CA3AF]">
            <span>{isHe ? 'זמין ישירות בהגדרות Redline באנדרואיד' : 'Available inside Redline Android Settings'}</span>
            <span dir="ltr" className="font-mono-clock text-[11px] text-[#F3F4F6]">
              Android 12+
            </span>
          </div>
        </div>

        {/* Profile Backup Code & JSON Export */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] text-[#9CA3AF]">
                {isHe ? 'קוד פרופיל אישי' : 'Personal Setup Code'}
              </div>
              <div
                dir="ltr"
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
                  <span>{isHe ? 'הועתק' : 'Copied'}</span>
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden="true" />
                  <span>{isHe ? 'העתק קוד' : 'Copy Code'}</span>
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
              <span>{isHe ? 'שמור גיבוי (redline_profile.json)' : 'Export redline_profile.json'}</span>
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
                  <span className="text-[#F3F4F6]">{isHe ? 'הועתק' : 'Copied'}</span>
                </>
              ) : (
                <>
                  <Code2 size={14} aria-hidden="true" />
                  <span>{isHe ? 'העתק JSON' : 'Copy JSON'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowJsonPreview((v) => !v)}
              className="inline-flex h-10 items-center gap-1 text-[12px] text-[#9CA3AF] hover:text-[#F3F4F6]"
            >
              {showJsonPreview ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              <span>{isHe ? 'הצג JSON' : 'Inspect JSON'}</span>
            </button>
          </div>

          {showJsonPreview && (
            <pre
              dir="ltr"
              className="font-mono-clock mt-3 max-h-[200px] overflow-auto rounded-xl border border-white/8 bg-[#0D0E12] p-3 text-[11px] leading-relaxed text-[#9CA3AF]"
            >
              {exportJsonString}
            </pre>
          )}
        </div>
      </section>

      {/* ==================== 4. INSTANT INTERACTIVE "ASK REDLINE" SANDBOX ==================== */}
      <section
        data-testid="ask-redline-sandbox"
        className="rounded-2xl border border-white/8 bg-[#15171E] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-semibold text-[#F3F4F6]">
              {isHe ? 'נסה עכשיו: שאל את Redline' : 'Interactive Preview: Ask Redline'}
            </h3>
            <p className="mt-0.5 text-[13px] text-[#9CA3AF]">
              {isHe
                ? 'בדוק איך Redline משלב את התקציב היומי, התזונה והפריטים שבארון שלך בתשובה מיידית.'
                : 'See how Redline connects your daily screen cap, fuel targets, and owned clothes instantaneously.'}
            </p>
          </div>
          <span className="font-mono-clock text-[11px] text-[#9CA3AF]">
            {state.aiConfig.tone === 'tactical_direct'
              ? isHe
                ? 'טון: ישיר ותכליתי'
                : 'Tone: Tactical Direct'
              : isHe
                ? 'טון: מאמן רגוע'
                : 'Tone: Calm Coach'}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {quickPrompts.map((prompt) => (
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
            placeholder={
              isHe
                ? 'שאל על אאוטפיט, ארוחת ערב, או תיקון יום...'
                : 'Ask about an outfit, dinner macros, or resetting focus...'
            }
            className="h-11 flex-1 rounded-xl border border-white/10 bg-[#0D0E12] px-4 text-[13px] text-[#F3F4F6] placeholder:text-[#9CA3AF] outline-none focus:border-[#E53935]"
          />
          <button
            type="submit"
            disabled={chatLoading || !chatInput.trim()}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#E53935] px-4 text-[13px] font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-45"
          >
            <Send size={14} aria-hidden="true" />
            <span>{isHe ? 'שלח' : 'Send'}</span>
          </button>
        </form>
      </section>
    </div>
  );
}

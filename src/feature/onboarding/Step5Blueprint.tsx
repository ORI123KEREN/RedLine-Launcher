import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  FileJson,
  Flame,
  Loader2,
  RefreshCw,
  Send,
  Shield,
  Shirt,
  Sparkles,
} from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';
import {
  buildLocalFallbackBlueprint,
  buildRedlineExportProfile,
} from '../../core/onboarding/profileExport';
import {
  APK_DOWNLOAD_URL,
  type OnboardingState,
  type OnboardingStep,
  type RedlineDailyBlueprint,
} from '../../core/onboarding/types';

interface Step5BlueprintProps {
  language: LanguageCode;
  state: OnboardingState;
  onEditStep: (step: OnboardingStep) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export function Step5Blueprint({
  language,
  state,
  onEditStep,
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

  const [blueprint, setBlueprint] = useState<RedlineDailyBlueprint | null>(null);
  const [blueprintSource, setBlueprintSource] = useState<'gemini' | 'local_fallback' | null>(
    null
  );
  const [blueprintLoading, setBlueprintLoading] = useState(true);
  const [blueprintError, setBlueprintError] = useState<string | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [showJsonPreview, setShowJsonPreview] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const generateBlueprint = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setBlueprintLoading(true);
    setBlueprintError(null);

    try {
      const res = await fetch('/api/redline/blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: exportProfile, language }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.blueprint) {
        const errMsg =
          typeof data?.error === 'string' && data.error.trim()
            ? data.error
            : isHe
              ? 'לא ניתן היה להתחבר ל-Gemini API כרגע.'
              : 'Could not reach Gemini API right now.';
        setBlueprintError(errMsg);
        setBlueprint(buildLocalFallbackBlueprint(state, language));
        setBlueprintSource('local_fallback');
        return;
      }

      setBlueprint(data.blueprint as RedlineDailyBlueprint);
      setBlueprintSource('gemini');
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setBlueprintError(
        isHe
          ? 'שגיאת רשת בזמן יצירת התכנית מ-Gemini API.'
          : 'Network error while generating Blueprint from Gemini API.'
      );
      setBlueprint(buildLocalFallbackBlueprint(state, language));
      setBlueprintSource('local_fallback');
    } finally {
      if (!controller.signal.aborted) {
        setBlueprintLoading(false);
      }
    }
  }, [exportProfile, language, state, isHe]);

  useEffect(() => {
    generateBlueprint();
    return () => {
      abortRef.current?.abort();
    };
  }, [generateBlueprint]);

  const sendChatMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || chatLoading) return;

      const userMsg: ChatMessage = {
        id: `u_${Date.now()}`,
        role: 'user',
        text: trimmed,
      };
      const nextHistory = [...chatMessages, userMsg];
      setChatMessages(nextHistory);
      setChatInput('');
      setChatError(null);
      setChatLoading(true);

      try {
        const res = await fetch('/api/redline/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            profile: exportProfile,
            history: chatMessages.map((m) => ({ role: m.role, text: m.text })),
            message: trimmed,
            language,
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok || typeof data?.reply !== 'string') {
          const errMsg =
            typeof data?.error === 'string' && data.error.trim()
              ? data.error
              : isHe
                ? 'שגיאה בקבלת תשובה מ-Redline AI.'
                : 'Failed to receive a reply from Redline AI.';
          setChatError(errMsg);
          return;
        }

        setChatMessages((prev) => [
          ...prev,
          {
            id: `m_${Date.now()}`,
            role: 'model',
            text: data.reply,
          },
        ]);
      } catch {
        setChatError(
          isHe
            ? 'לא ניתן היה לשלוח את ההודעה לשרת Redline AI.'
            : 'Unable to reach the Redline AI chat server.'
        );
      } finally {
        setChatLoading(false);
      }
    },
    [chatLoading, chatMessages, exportProfile, language, isHe]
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

  return (
    <div className="flex flex-col gap-8" data-testid="step-5-blueprint">
      {/* Header + Regenerate */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#9CA3AF]">
            {isHe
              ? 'שלב 5 מתוך 5 · Redline Daily Blueprint & Sync'
              : 'Step 5 of 5 · Redline Daily Blueprint & Sync'}
          </div>
          <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
            {isHe ? 'התכנית היומית האישית שלך מוכנה' : 'Your Redline Daily Blueprint'}
          </h2>
          <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
            {isHe
              ? 'פוקוס, תזונה ואאוטפיט מסונכרנים יחד — מוכנים להעברה ישירה ללאנצ׳ר באנדרואיד.'
              : 'Focus, fuel, and outfit aligned into one daily system — ready to sync to Android.'}
          </p>
        </div>

        <button
          type="button"
          onClick={generateBlueprint}
          disabled={blueprintLoading}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-[#15171E] px-4 text-[13px] font-medium text-[#F3F4F6] transition-colors hover:border-white/20 hover:bg-[#1C1F27] disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            className={blueprintLoading ? 'animate-spin text-[#E53935]' : 'text-[#9CA3AF]'}
            aria-hidden="true"
          />
          <span>{isHe ? 'צור מחדש' : 'Regenerate'}</span>
        </button>
      </div>

      {/* Explicit Status Notice if Gemini API is offline/unconfigured */}
      {blueprintError && (
        <div
          role="status"
          data-testid="blueprint-fallback-notice"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E53935]/40 bg-[#E53935]/10 px-4 py-3 text-[13px] text-[#F3F4F6]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-[#E53935]" aria-hidden="true" />
            <div>
              <div className="font-medium">
                {isHe
                  ? 'תצוגה מקומית (ללא חיבור פעיל ל-Gemini API)'
                  : 'Local Preview (Gemini API offline)'}
              </div>
              <div className="mt-0.5 text-[12px] text-[#9CA3AF]">{blueprintError}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={generateBlueprint}
            className="rounded-lg border border-white/15 bg-[#15171E] px-3 py-1.5 text-[12px] font-medium text-[#F3F4F6] hover:bg-[#1C1F27]"
          >
            {isHe ? 'נסה שוב' : 'Retry'}
          </button>
        </div>
      )}

      {/* ==================== 1. DAILY BLUEPRINT CARDS ==================== */}
      {blueprintLoading ? (
        <div
          data-testid="blueprint-loading"
          className="grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="flex h-[210px] flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5"
            >
              <div className="flex items-center gap-2 text-[13px] text-[#9CA3AF]">
                <Loader2 size={15} className="animate-spin text-[#E53935]" aria-hidden="true" />
                <span>
                  {isHe ? 'מנתח פרופיל Redline...' : 'Synthesizing Redline profile...'}
                </span>
              </div>
              <div className="space-y-2.5">
                <div className="h-3 w-3/4 animate-pulse rounded bg-white/10" />
                <div className="h-3 w-full animate-pulse rounded bg-white/8" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-white/8" />
              </div>
            </div>
          ))}
        </div>
      ) : blueprint ? (
        <div className="flex flex-col gap-4" data-testid="blueprint-cards">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Focus & Redline Card */}
            <article className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[12px] font-medium text-[#9CA3AF]">
                    <Shield size={15} className="text-[#E53935]" aria-hidden="true" />
                    <span>{isHe ? 'פוקוס ומשמעת להיום' : "Today's Focus & Redline"}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditStep(1)}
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
                {isHe ? 'תקציב יומי:' : 'Daily cap:'}{' '}
                <span dir="ltr" className="font-mono-clock text-[#F3F4F6]">
                  {state.focus.dailyBudgetMinutes}m
                </span>
              </div>
            </article>

            {/* Nutrition & Macros Card */}
            <article className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[12px] font-medium text-[#9CA3AF]">
                    <Flame size={15} className="text-[#E53935]" aria-hidden="true" />
                    <span>{isHe ? 'דלק וקלוריות להיום' : "Today's Fuel & Macros"}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditStep(2)}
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

            {/* Wardrobe & Outfit Card */}
            <article className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#15171E] p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[12px] font-medium text-[#9CA3AF]">
                    <Shirt size={15} className="text-[#E53935]" aria-hidden="true" />
                    <span>{isHe ? 'אאוטפיט מומלץ להיום' : "Today's Suggested Outfit"}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditStep(3)}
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
          </div>

          {/* Cross-System Insight Highlight */}
          <div className="rounded-2xl border border-[#E53935]/35 bg-[#1C1F27] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[12px] font-semibold text-[#F3F4F6]">
                <Sparkles size={15} className="text-[#E53935]" aria-hidden="true" />
                <span>
                  {isHe ? 'תובנה בין-מערכתית · Redline AI' : 'Cross-System Insight · Redline AI'}
                </span>
              </div>
              {blueprintSource === 'local_fallback' && (
                <span className="text-[11px] text-[#9CA3AF]">
                  {isHe ? 'מצב תצוגה מקומית' : 'Local preview mode'}
                </span>
              )}
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-[#F3F4F6]">
              {blueprint.crossSystemInsight}
            </p>
          </div>
        </div>
      ) : null}

      {/* ==================== 2. LIVE "ASK REDLINE AI" SANDBOX ==================== */}
      <section
        data-testid="ask-redline-sandbox"
        className="rounded-2xl border border-white/8 bg-[#15171E] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-semibold text-[#F3F4F6]">
              {isHe ? 'נסה עכשיו: שאל את Redline AI' : 'Live Sandbox: Ask Redline AI'}
            </h3>
            <p className="mt-0.5 text-[13px] text-[#9CA3AF]">
              {isHe
                ? 'המוח האישי שלך כבר מכיר את היעדים, החוקים והפריטים שבארון. נסה לשאול אותו שאלה אמיתית.'
                : 'Your personal brain already knows your limits, calories, and owned wardrobe. Test it live.'}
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

        {/* Quick Test Prompts */}
        <div className="mt-4 flex flex-wrap gap-2">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              data-testid="quick-prompt-chip"
              disabled={chatLoading}
              onClick={() => sendChatMessage(prompt)}
              className="rounded-xl border border-white/10 bg-[#1C1F27] px-3.5 py-2 text-start text-[12px] text-[#F3F4F6] transition-colors hover:border-[#E53935]/60 hover:bg-[#1C1F27]/80 disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat Transcript */}
        {chatMessages.length > 0 && (
          <div className="mt-4 flex max-h-[300px] flex-col gap-3 overflow-y-auto rounded-xl border border-white/6 bg-[#0D0E12] p-4">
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
            {chatLoading && (
              <div className="flex items-center gap-2 text-[12px] text-[#9CA3AF]">
                <Loader2 size={14} className="animate-spin text-[#E53935]" aria-hidden="true" />
                <span>{isHe ? 'Redline AI חושב...' : 'Redline AI is responding...'}</span>
              </div>
            )}
          </div>
        )}

        {/* Inline Chat Error */}
        {chatError && (
          <div
            role="alert"
            data-testid="chat-error-banner"
            className="mt-3 flex items-center gap-2 rounded-xl border border-[#E53935]/40 bg-[#E53935]/10 px-3.5 py-2.5 text-[12px] text-[#F3F4F6]"
          >
            <AlertCircle size={14} className="shrink-0 text-[#E53935]" aria-hidden="true" />
            <span>{chatError}</span>
          </div>
        )}

        {/* Chat Input Form */}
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

      {/* ==================== 3. DOWNLOAD & SYNC TO ANDROID LAUNCHER ==================== */}
      <section
        data-testid="android-sync-panel"
        className="rounded-2xl border border-white/10 bg-[#15171E] p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h3 className="text-[18px] font-bold text-[#F3F4F6]">
              {isHe ? 'הורדה וסנכרון ל-Redline 2.0 באנדרואיד' : 'Download & Sync to Android Launcher'}
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#9CA3AF]">
              {isHe
                ? 'הורד את קובץ ההתקנה (APK) וייבא את קובץ ההגדרות redline_profile.json או הזן את קוד הסנכרון בלחיצה אחת בתוך הלאנצ׳ר.'
                : 'Download the Android APK, then import redline_profile.json or paste your Setup Code inside Redline 2.0 for 1-tap provisioning.'}
            </p>
          </div>

          {/* Setup Code Box */}
          <div className="flex shrink-0 items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0D0E12] px-4 py-3">
            <div>
              <div className="whitespace-nowrap text-[11px] text-[#9CA3AF]">
                {isHe ? 'קוד סנכרון אישי' : 'Personal Setup Code'}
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
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={APK_DOWNLOAD_URL}
            download="redline-2.0-stage1.apk"
            data-testid="download-apk-btn"
            className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[#E53935] px-5 text-[14px] font-semibold text-white transition-opacity hover:opacity-95"
          >
            <Download size={16} aria-hidden="true" />
            <span>{isHe ? 'הורד את Redline 2.0 (APK)' : 'Download Redline 2.0 (APK)'}</span>
          </a>

          <button
            type="button"
            onClick={handleExportJsonFile}
            data-testid="export-json-btn"
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/12 bg-[#1C1F27] px-5 text-[14px] font-medium text-[#F3F4F6] transition-colors hover:border-white/25"
          >
            <FileJson size={16} className="text-[#E53935]" aria-hidden="true" />
            <span>
              {isHe
                ? 'ייצוא קובץ הגדרות (redline_profile.json)'
                : 'Export Profile (redline_profile.json)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopyJson}
            data-testid="copy-json-btn"
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/10 bg-[#0D0E12] px-4 text-[13px] font-medium text-[#9CA3AF] transition-colors hover:text-[#F3F4F6]"
          >
            {copiedJson ? (
              <>
                <Check size={15} className="text-[#E53935]" aria-hidden="true" />
                <span className="text-[#F3F4F6]">{isHe ? 'JSON הועתק' : 'JSON Copied'}</span>
              </>
            ) : (
              <>
                <Code2 size={15} aria-hidden="true" />
                <span>{isHe ? 'העתק JSON' : 'Copy JSON'}</span>
              </>
            )}
          </button>
        </div>

        {/* Collapsible JSON Schema Preview */}
        <div className="mt-5 border-t border-white/8 pt-4">
          <button
            type="button"
            onClick={() => setShowJsonPreview((v) => !v)}
            className="inline-flex items-center gap-2 text-[12px] font-medium text-[#9CA3AF] hover:text-[#F3F4F6]"
          >
            {showJsonPreview ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            <span>
              {isHe
                ? 'הצג סכמת redline_profile.json (מוכן ל-Kotlin Serialization)'
                : 'Inspect redline_profile.json schema (Kotlin Serialization ready)'}
            </span>
          </button>

          {showJsonPreview && (
            <pre
              dir="ltr"
              className="font-mono-clock mt-3 max-h-[280px] overflow-auto rounded-xl border border-white/8 bg-[#0D0E12] p-4 text-[11px] leading-relaxed text-[#9CA3AF]"
            >
              {exportJsonString}
            </pre>
          )}
        </div>
      </section>
    </div>
  );
}

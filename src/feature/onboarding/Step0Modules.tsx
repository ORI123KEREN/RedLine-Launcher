import { Flame, Lock, Shield, Shirt } from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';
import type { EnabledModulesState } from '../../core/onboarding/types';

interface Step0ModulesProps {
  language: LanguageCode;
  modules: EnabledModulesState;
  stepIndex: number;
  totalSteps: number;
  onToggleModule: (key: 'nutrition' | 'wardrobe') => void;
}

export function Step0Modules({
  language,
  modules,
  stepIndex,
  totalSteps,
  onToggleModule,
}: Step0ModulesProps) {
  const isHe = language === 'he';

  return (
    <div className="flex flex-col gap-6" data-testid="step-0-modules">
      <div>
        <div className="text-[12px] font-medium text-[#9CA3AF]">
          {isHe
            ? `שלב ${stepIndex} מתוך ${totalSteps} · בחירת מערכות`
            : `Step ${stepIndex} of ${totalSteps} · Pick Your Modules`}
        </div>
        <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
          {isHe ? 'בחר מה מעניין אותך' : 'Pick Your Modules'}
        </h2>
        <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
          {isHe
            ? 'התאם את Redline 2.0 בדיוק לשגרה שלך — שלבים שלא בחרת ידלגו אוטומטית ותמיד ניתן להפעילם אחר כך באפליקציה.'
            : 'Tailor Redline 2.0 to your routine — modules you turn off are skipped automatically and can be enabled anytime later.'}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {/* Core Locked Module: Focus & Redline */}
        <div
          data-testid="module-card-focus"
          className="flex items-start justify-between gap-4 rounded-2xl border border-[#E53935]/45 bg-[#1C1F27] p-5"
        >
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E53935]/15 text-[#E53935]">
              <Shield size={18} aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[15px] font-semibold text-[#F3F4F6]">
                  {isHe ? 'זמן מסך וגבולות (Redline Core)' : 'Focus & Screen-Time Guardrails (Redline Core)'}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#0D0E12] px-2 py-0.5 text-[11px] font-medium text-[#9CA3AF]">
                  <Lock size={10} aria-hidden="true" />
                  <span>{isHe ? 'ליבת המערכת · פעיל תמיד' : 'Core · Always On'}</span>
                </span>
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-[#9CA3AF]">
                {isHe
                  ? 'לאנצ׳ר מינימליסטי לאנדרואיד, תקציב זמן מסך יומי, חסימת Reels/Shorts, מצב Auto-Zen וסינון התראות חכם.'
                  : 'Minimal Android launcher, daily screen-time budget, Reels/Shorts blocker, Auto-Zen focus mode, and smart notification filtering.'}
              </p>
            </div>
          </div>

          <span
            aria-label={isHe ? 'פעיל תמיד' : 'Always enabled'}
            className="flex h-6 w-10 shrink-0 items-center rounded-full bg-[#E53935] p-0.5 opacity-85"
          >
            <span className="h-5 w-5 rounded-full bg-white" style={{ marginInlineStart: 'auto' }} />
          </span>
        </div>

        {/* Toggleable Module: Fuel & Calories */}
        <button
          type="button"
          role="switch"
          aria-checked={modules.nutrition}
          data-testid="module-toggle-nutrition"
          onClick={() => onToggleModule('nutrition')}
          className={`flex items-start justify-between gap-4 rounded-2xl border p-5 text-start transition-colors ${
            modules.nutrition
              ? 'border-[#E53935]/50 bg-[#1C1F27]'
              : 'border-white/8 bg-[#15171E] hover:border-white/15'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                modules.nutrition
                  ? 'bg-[#E53935]/15 text-[#E53935]'
                  : 'bg-white/6 text-[#9CA3AF]'
              }`}
            >
              <Flame size={18} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-[#F3F4F6]">
                {isHe ? 'תזונה וקלוריות (Fuel)' : 'Nutrition & Calories (Fuel)'}
              </h3>
              <p className="mt-1 text-[13px] leading-relaxed text-[#9CA3AF]">
                {isHe
                  ? 'יעדי קלוריות, חלבון ומים — עם אפשרות לחישוב מדויק או למצב פשוט ללא הקלדת משקל.'
                  : 'Daily calorie, protein, and hydration targets — with both exact Mifflin-St Jeor and simple weight-free modes.'}
              </p>
            </div>
          </div>

          <span
            className={`mt-1 flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              modules.nutrition ? 'bg-[#E53935]' : 'bg-white/15'
            }`}
          >
            <span
              className="h-5 w-5 rounded-full bg-white"
              style={{ marginInlineStart: modules.nutrition ? 'auto' : '0' }}
            />
          </span>
        </button>

        {/* Toggleable Module: Wardrobe & Style */}
        <button
          type="button"
          role="switch"
          aria-checked={modules.wardrobe}
          data-testid="module-toggle-wardrobe"
          onClick={() => onToggleModule('wardrobe')}
          className={`flex items-start justify-between gap-4 rounded-2xl border p-5 text-start transition-colors ${
            modules.wardrobe
              ? 'border-[#E53935]/50 bg-[#1C1F27]'
              : 'border-white/8 bg-[#15171E] hover:border-white/15'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                modules.wardrobe
                  ? 'bg-[#E53935]/15 text-[#E53935]'
                  : 'bg-white/6 text-[#9CA3AF]'
              }`}
            >
              <Shirt size={18} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-[#F3F4F6]">
                {isHe ? 'ארון בגדים וסטייל (Wardrobe)' : 'Wardrobe & Daily Style'}
              </h3>
              <p className="mt-1 text-[13px] leading-relaxed text-[#9CA3AF]">
                {isHe
                  ? 'קטלוג רחב (יוניסקס / גברים / נשים) והעלאת תמונות בגדים להמלצת אאוטפיט בוקר לפי מזג האוויר.'
                  : 'Inclusive catalog (Unisex / Men / Women) plus clothing photo capture for weather-matched daily outfits.'}
              </p>
            </div>
          </div>

          <span
            className={`mt-1 flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              modules.wardrobe ? 'bg-[#E53935]' : 'bg-white/15'
            }`}
          >
            <span
              className="h-5 w-5 rounded-full bg-white"
              style={{ marginInlineStart: modules.wardrobe ? 'auto' : '0' }}
            />
          </span>
        </button>
      </div>
    </div>
  );
}

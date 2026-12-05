import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Flame, Shield, Shirt, Smartphone } from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';
import { AndroidDownloadGuide } from './AndroidDownloadGuide';

interface LandingHeroProps {
  language: LanguageCode;
  onStartSetup: () => void;
  onOpenFullLauncher: () => void;
  phonePreview: ReactNode;
}

export function LandingHero({
  language,
  onStartSetup,
  onOpenFullLauncher,
  phonePreview,
}: LandingHeroProps) {
  const isHe = language === 'he';
  const CtaArrow = isHe ? ArrowLeft : ArrowRight;

  const pillars = [
    {
      icon: Shield,
      titleHe: 'פוקוס ומשמעת Redline (ליבה)',
      titleEn: 'Focus & Redline Discipline (Core)',
      descHe: 'תקציב זמן מסך יומי, חסימת Reels/Shorts, מצב Auto-Zen וסינון התראות חכם.',
      descEn: 'Daily screen-time cap, Reels/Shorts blocker, Auto-Zen focus mode, and Quiet Inbox.',
    },
    {
      icon: Flame,
      titleHe: 'דלק, קלוריות וחלבון (מודול אופציונלי)',
      titleEn: 'Fuel, Calories & Macros (Optional)',
      descHe: 'חישוב מדויק או מצב רגוע ללא הקלדת משקל — מותאם לשגרה ולימי האימון שלך.',
      descEn: 'Exact Mifflin-St Jeor targets or weight-free simple mode aligned with your day.',
    },
    {
      icon: Shirt,
      titleHe: 'ארון בגדים וסטייל יומי (מודול אופציונלי)',
      titleEn: 'Wardrobe & Daily Outfits (Optional)',
      descHe: 'קטלוג מלא לכולם + העלאת תמונות בגדים להמלצת אאוטפיט בוקר לפי מזג האוויר.',
      descEn: 'Inclusive Unisex/Men/Women catalog plus photo capture for weather-matched outfits.',
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-5 py-8 lg:px-8 lg:py-12">
      <section
        data-testid="landing-hero"
        className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10"
      >
        {/* Copy & Value Column */}
        <div className="flex flex-col lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold tracking-wider text-[#E53935]">
            {isHe ? (
              <span>
                REDLINE 2.0 · בלעדית ל-
                <span dir="ltr" className="inline-block">
                  Android 12+
                </span>
              </span>
            ) : (
              <span>REDLINE 2.0 · BUILT EXCLUSIVELY FOR ANDROID 12+</span>
            )}
          </div>

          <h1 className="mt-3 text-[34px] font-bold leading-[1.12] tracking-tight text-[#F3F4F6] sm:text-[44px]">
            {isHe
              ? 'Redline 2.0 — ה-Launcher המינימליסטי לאנדרואיד שמשיב לך שליטה.'
              : 'Redline 2.0 — The Minimal Android 12+ Launcher Built for Control.'}
          </h1>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#9CA3AF] sm:text-[16px]">
            {isHe ? (
              <>
                מערכת הפעלה נקייה ומהירה ל-
                <span dir="ltr" className="inline-block">
                  Android 12+
                </span>{' '}
                המאחדת משמעת מסך, משימות בווילון, נגן מדיה שקט, ואופציונלית גם תזונה וארון בגדים.
                התאם את המודולים שלך ב-2 דקות ונסה את ה-Launcher האישי שלך מיד.
              </>
            ) : (
              'A fast, minimal Android 12+ launcher uniting screen-time discipline, shade daily tasks, automatic media controls, and optional fuel & wardrobe modules. Personalize in 2 minutes and test your configured launcher immediately.'
            )}
          </p>

          {/* 3 Connected Pillars */}
          <div className="mt-7 divide-y divide-white/8 border-y border-white/8">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.titleEn} className="flex items-start gap-3.5 py-4">
                  <Icon
                    size={18}
                    className="mt-0.5 shrink-0 text-[#E53935]"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-[14px] font-semibold text-[#F3F4F6]">
                      {isHe ? item.titleHe : item.titleEn}
                    </h2>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-[#9CA3AF]">
                      {isHe ? item.descHe : item.descEn}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Primary & Secondary Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onStartSetup}
              data-testid="start-setup-cta"
              className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[#E53935] px-6 text-[15px] font-semibold text-white transition-opacity hover:opacity-95"
            >
              <span>
                {isHe ? 'התחל התאמה אישית (2 דקות)' : 'Start Personal Setup (2 min)'}
              </span>
              <CtaArrow size={17} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenFullLauncher}
              data-testid="open-full-launcher-btn"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/10 bg-[#15171E] px-5 text-[14px] font-medium text-[#F3F4F6] transition-colors hover:border-white/20 hover:bg-[#1C1F27]"
            >
              <Smartphone size={16} className="text-[#9CA3AF]" aria-hidden="true" />
              <span>{isHe ? 'נסה את הלאנצ׳ר המלא' : 'Explore Full Launcher'}</span>
            </button>
          </div>
        </div>

        {/* Live Interactive Redline 2.0 Stage 3 Phone Preview Column */}
        <div className="flex flex-col items-center lg:col-span-5">
          <div className="w-full max-w-[360px]">{phonePreview}</div>
          <p className="mt-3 text-center text-[12px] text-[#9CA3AF]">
            {isHe
              ? 'תצוגה חיה של Redline 2.0 — החלק למטה לווילון המשימות והתיבה השקטה, או לחץ על אפליקציה'
              : 'Live Redline 2.0 preview — swipe down for Daily Tasks & Quiet Inbox, or tap any app'}
          </p>
        </div>
      </section>

      {/* Direct Android 12+ APK Download + 3-Step Visual Install Guide */}
      <AndroidDownloadGuide language={language} compact />
    </div>
  );
}

import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Flame, Shield, Shirt, Smartphone } from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';

interface LandingHeroProps {
  language: LanguageCode;
  hasStartedSetup: boolean;
  onStartSetup: () => void;
  onOpenFullLauncher: () => void;
  phonePreview: ReactNode;
}

export function LandingHero({
  language,
  hasStartedSetup,
  onStartSetup,
  onOpenFullLauncher,
  phonePreview,
}: LandingHeroProps) {
  const isHe = language === 'he';
  const CtaArrow = isHe ? ArrowLeft : ArrowRight;

  const pillars = [
    {
      icon: Shield,
      titleHe: 'פוקוס ומשמעת Redline',
      titleEn: 'Focus & Redline Discipline',
      descHe: 'תקציב זמן מסך יומי, חסימת Reels/Shorts וחלונות עבודה ולילה ללא הסחות.',
      descEn: 'Daily screen-time cap, Reels/Shorts blocker, and quiet focus schedules.',
    },
    {
      icon: Flame,
      titleHe: 'דלק, קלוריות וחלבון',
      titleEn: 'Fuel, Calories & Macros',
      descHe: 'חישוב מיידי של יעדי קלוריות, חלבון ומים לפי משקל, יעד ותדירות אימונים.',
      descEn: 'Instant Mifflin-St Jeor calorie, protein, and hydration targets.',
    },
    {
      icon: Shirt,
      titleHe: 'ארון בגדים וסטייל יומי',
      titleEn: 'Wardrobe & Daily Outfits',
      descHe: 'בחירת אאוטפיט בבוקר אך ורק מתוך הפריטים שיש לך בארון ובהתאם למזג האוויר.',
      descEn: 'Morning outfit calls built strictly from your own closet and local weather.',
    },
  ];

  return (
    <section
      data-testid="landing-hero"
      className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-5 py-8 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-12"
    >
      {/* Copy & Value Column */}
      <div className="flex flex-col lg:col-span-7">
        <div className="text-[12px] font-semibold tracking-wider text-[#E53935] uppercase">
          {isHe ? 'REDLINE 2.0 · התאמה אישית לפני התקנה' : 'REDLINE 2.0 · PERSONAL OS SETUP'}
        </div>

        <h1 className="mt-3 text-[34px] font-bold leading-[1.12] tracking-tight text-[#F3F4F6] sm:text-[44px]">
          {isHe
            ? 'Redline 2.0 — מערכת הפעלה אחת למשמעת, תזונה וסטייל.'
            : 'Redline 2.0 — One Personal OS for Focus, Fuel & Style.'}
        </h1>

        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#9CA3AF] sm:text-[16px]">
          {isHe
            ? 'במקום להגדיר הכל מאפס אחרי ההורדה — בנה עכשיו בשתי דקות את פרופיל זמן המסך, הקלוריות והארון שלך, קבל תכנית יומית מ-Redline AI, וסנכרן בלחיצה אחת ללאנצ׳ר באנדרואיד.'
            : 'Skip manual setup after install. Configure your screen-time guardrails, nutrition targets, and wardrobe in 2 minutes, preview your AI Daily Blueprint, and sync in one tap to the Android Launcher.'}
        </p>

        {/* 3 Connected Pillars — clean hairline list without card-in-card clutter */}
        <div className="mt-8 divide-y divide-white/8 border-y border-white/8">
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
              {hasStartedSetup
                ? isHe
                  ? 'המשך התאמה אישית'
                  : 'Continue Personal Setup'
                : isHe
                  ? 'התחל התאמה אישית (2 דקות)'
                  : 'Start Personal Setup (2 min)'}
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

      {/* Live Interactive Redline 2.0 Phone Preview Column */}
      <div className="flex flex-col items-center lg:col-span-5">
        <div className="w-full max-w-[360px]">{phonePreview}</div>
        <p className="mt-3 text-center text-[12px] text-[#9CA3AF]">
          {isHe
            ? 'תצוגה חיה ואינטראקטיבית של מסך הבית ב-Redline 2.0 — לחץ על אפליקציה או חפש'
            : 'Live interactive Redline 2.0 Home Screen — tap any app or try universal search'}
        </p>
      </div>
    </section>
  );
}

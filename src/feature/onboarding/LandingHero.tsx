import type { ReactNode } from 'react';
import { ArrowRight, Dumbbell, Flame, Shield, Shirt, Smartphone } from 'lucide-react';
import { AndroidDownloadGuide } from './AndroidDownloadGuide';

interface LandingHeroProps {
  onStartSetup: () => void;
  onOpenFullLauncher: () => void;
  phonePreview: ReactNode;
}

const FEATURES = [
  {
    icon: Shield,
    title: 'Screen Time & Focus',
    desc: 'Set daily limits that actually stick. Block Reels, Shorts, and noisy group chats automatically.',
  },
  {
    icon: Flame,
    title: 'Calories & Meals',
    desc: 'Log what you eat in seconds. Your daily targets adjust automatically when you work out.',
  },
  {
    icon: Dumbbell,
    title: 'Push-Ups & Workouts',
    desc: 'Track daily push-ups and workouts with a single tap — synced straight from your watch.',
  },
  {
    icon: Shirt,
    title: 'Daily Outfits',
    desc: "Simple outfit picks from your own closet, matched to today's weather.",
  },
];

export function LandingHero({
  onStartSetup,
  onOpenFullLauncher,
  phonePreview,
}: LandingHeroProps) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-5 py-8 lg:px-8 lg:py-12">
      <section
        data-testid="landing-hero"
        className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10"
      >
        {/* Copy & Value Column */}
        <div className="flex flex-col lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold tracking-wider text-[#E53935]">
            <span>REDLINE 2.0 • FOR ANDROID</span>
          </div>

          <h1 className="mt-3 text-[36px] font-bold leading-[1.1] tracking-tight text-[#F3F4F6] sm:text-[48px]">
            <span className="block">Redline 2.0.</span>
            <span className="block text-[#F3F4F6]/90">Your phone, finally quiet.</span>
          </h1>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#9CA3AF] sm:text-[17px]">
            A minimal home screen that blocks distractions — and keeps your meals, workouts,
            outfits, and watch stats in one calm place.
          </p>

          {/* 4 Core Features */}
          <div className="mt-7 divide-y divide-white/8 border-y border-white/8">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5 py-3.5">
                  <Icon
                    size={18}
                    className="mt-0.5 shrink-0 text-[#E53935]"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-[14px] font-semibold text-[#F3F4F6]">{item.title}</h2>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-[#9CA3AF]">{item.desc}</p>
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
              <span>Set Up Your Phone</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenFullLauncher}
              data-testid="open-full-launcher-btn"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/10 bg-[#15171E] px-5 text-[14px] font-medium text-[#F3F4F6] transition-colors hover:border-white/20 hover:bg-[#1C1F27]"
            >
              <Smartphone size={16} className="text-[#9CA3AF]" aria-hidden="true" />
              <span>Try the Live Preview</span>
            </button>
          </div>
        </div>

        {/* Live Interactive Redline 2.0 Phone Preview Column */}
        <div className="flex flex-col items-center lg:col-span-5">
          <div className="w-full max-w-[360px]">{phonePreview}</div>
          <p className="mt-3 text-center text-[12px] text-[#9CA3AF]">
            Try it live — swipe down for tasks and quiet notifications, or open Redline Hub.
          </p>
        </div>
      </section>

      {/* Direct Android Download + 3-Step Install Guide */}
      <AndroidDownloadGuide compact />
    </div>
  );
}

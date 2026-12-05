import { Download, ShieldCheck, Smartphone } from 'lucide-react';
import {
  APK_DOWNLOAD_FILENAME,
  APK_DOWNLOAD_URL,
  APP_VERSION_LABEL,
} from '../../core/onboarding/types';

interface AndroidDownloadGuideProps {
  compact?: boolean;
}

const INSTALL_STEPS = [
  {
    num: '1',
    title: 'Download the app',
    desc: 'Save the Redline APK directly to your Android phone.',
  },
  {
    num: '2',
    title: 'Install safely',
    desc: 'Open the file and allow installation from your browser. Free, private, and ad-free.',
  },
  {
    num: '3',
    title: 'Set as your home screen',
    desc: 'Choose Redline as your default Home app and load your setup file or code.',
  },
];

export function AndroidDownloadGuide({ compact = false }: AndroidDownloadGuideProps) {
  return (
    <section
      data-testid="android-apk-install-guide"
      className={`rounded-2xl border border-white/10 bg-[#15171E] ${compact ? 'p-5' : 'p-6'}`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#9CA3AF]">
            <Smartphone size={14} className="text-[#E53935]" aria-hidden="true" />
            <span>For Android 12+ · {APP_VERSION_LABEL} · Free & Ad-Free</span>
          </div>
          <h3 className="mt-1.5 text-[18px] font-bold text-[#F3F4F6]">
            Get Redline 2.0 on Android
          </h3>
        </div>

        <a
          href={APK_DOWNLOAD_URL}
          download={APK_DOWNLOAD_FILENAME}
          data-testid="download-apk-btn"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-[#E53935] px-5 text-[14px] font-semibold text-white transition-opacity hover:opacity-95"
        >
          <Download size={16} aria-hidden="true" />
          <span>Download for Android (APK)</span>
          <span className="font-mono-clock rounded-md bg-black/25 px-1.5 py-0.5 text-[11px] font-medium">
            {APP_VERSION_LABEL}
          </span>
        </a>
      </div>

      {/* 3-Step Install Guide */}
      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        {INSTALL_STEPS.map((step) => (
          <div
            key={step.num}
            className="flex flex-col rounded-xl border border-white/8 bg-[#0D0E12]/70 p-4"
          >
            <div className="flex items-center gap-2.5">
              <span className="font-mono-clock flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E53935]/15 text-[12px] font-bold text-[#E53935]">
                {step.num}
              </span>
              <h4 className="text-[13px] font-semibold text-[#F3F4F6]">{step.title}</h4>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-[#9CA3AF]">{step.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-2 text-[11px] text-[#9CA3AF]">
        <ShieldCheck size={14} className="shrink-0 text-[#9CA3AF]" aria-hidden="true" />
        <span>
          Made for Android 12 and newer. Your data stays private on your phone.
        </span>
      </div>
    </section>
  );
}

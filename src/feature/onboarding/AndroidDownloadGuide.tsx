import { Download, ShieldCheck, Smartphone } from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';
import {
  APK_DOWNLOAD_FILENAME,
  APK_DOWNLOAD_URL,
  APP_VERSION_LABEL,
} from '../../core/onboarding/types';

interface AndroidDownloadGuideProps {
  language: LanguageCode;
  compact?: boolean;
}

export function AndroidDownloadGuide({ language, compact = false }: AndroidDownloadGuideProps) {
  const isHe = language === 'he';

  const steps = [
    {
      num: '1',
      titleHe: 'הורד את הקובץ',
      titleEn: 'Download the APK',
      descHe: 'לחץ להורדת ה-APK ישירות לטלפון האנדרואיד שלך.',
      descEn: 'Tap to download the official Redline APK directly to your Android phone.',
    },
    {
      num: '2',
      titleHe: 'אשר התקנה בטוחה',
      titleEn: 'Allow Safe Install',
      descHe: 'בלחיצה על הקובץ, אשר "התקנה מהדפדפן" (האפליקציה חינמית, מקומית וללא פרסומות).',
      descEn: 'When opening the file, allow "Install from browser" (free, local-first, zero ads).',
    },
    {
      num: '3',
      titleHe: 'הגדר כ-Launcher ועבור את השאלון באפליקציה',
      titleEn: 'Set as Launcher & Run In-App Setup',
      descHe: 'בפתיחה הראשונה, Redline יריץ את השאלון הקצר ויגדיר את כל המערכות אוטומטית.',
      descEn: 'On first launch, Redline runs the quick setup and configures every module automatically.',
    },
  ];

  return (
    <section
      data-testid="android-apk-install-guide"
      className={`rounded-2xl border border-white/10 bg-[#15171E] ${compact ? 'p-5' : 'p-6'}`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#9CA3AF]">
            <Smartphone size={14} className="text-[#E53935]" aria-hidden="true" />
            <span>
              {isHe ? (
                <>
                  <span dir="ltr" className="inline-block">
                    Android 12+
                  </span>{' '}
                  בלבד · גרסה {APP_VERSION_LABEL} · חינמי וללא פרסומות
                </>
              ) : (
                `Android 12+ Only · ${APP_VERSION_LABEL} · Free & Ad-Free`
              )}
            </span>
          </div>
          <h3 className="mt-1.5 text-[18px] font-bold text-[#F3F4F6]">
            {isHe ? 'הורדה והתקנה מהירה באנדרואיד' : 'Direct Android Download & Install'}
          </h3>
        </div>

        <a
          href={APK_DOWNLOAD_URL}
          download={APK_DOWNLOAD_FILENAME}
          data-testid="download-apk-btn"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-[#E53935] px-5 text-[14px] font-semibold text-white transition-opacity hover:opacity-95"
        >
          <Download size={16} aria-hidden="true" />
          <span>
            {isHe
              ? 'הורד את Redline 2.0 לאנדרואיד (APK)'
              : 'Download Redline 2.0 for Android (APK)'}
          </span>
          <span
            dir="ltr"
            className="font-mono-clock rounded-md bg-black/25 px-1.5 py-0.5 text-[11px] font-medium"
          >
            {APP_VERSION_LABEL}
          </span>
        </a>
      </div>

      {/* 3-Step Visual Install Guide */}
      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        {steps.map((step) => (
          <div
            key={step.num}
            className="flex flex-col rounded-xl border border-white/8 bg-[#0D0E12]/70 p-4"
          >
            <div className="flex items-center gap-2.5">
              <span className="font-mono-clock flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E53935]/15 text-[12px] font-bold text-[#E53935]">
                {step.num}
              </span>
              <h4 className="text-[13px] font-semibold text-[#F3F4F6]">
                {isHe ? step.titleHe : step.titleEn}
              </h4>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-[#9CA3AF]">
              {isHe ? step.descHe : step.descEn}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-2 text-[11px] text-[#9CA3AF]">
        <ShieldCheck size={14} className="shrink-0 text-[#9CA3AF]" aria-hidden="true" />
        <span>
          {isHe
            ? 'מותאם בלעדית למכשירי Android 12 ומעלה. כל המידע נשמר מקומית על המכשיר.'
            : 'Built exclusively for Android 12+ devices. All personal data stays local on your phone.'}
        </span>
      </div>
    </section>
  );
}

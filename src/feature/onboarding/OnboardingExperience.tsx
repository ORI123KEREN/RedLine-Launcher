import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';
import { getActiveOnboardingSteps } from '../../core/onboarding/onboardingStore';
import type {
  AiConfigState,
  DistractingAppId,
  FocusSetupState,
  NutritionSetupState,
  OnboardingState,
  OnboardingStepId,
  UploadedWardrobePhoto,
  WardrobeSetupState,
} from '../../core/onboarding/types';
import { LandingHero } from './LandingHero';
import { Step0Modules } from './Step0Modules';
import { Step1Focus } from './Step1Focus';
import { Step2Fuel } from './Step2Fuel';
import { Step3Wardrobe } from './Step3Wardrobe';
import { Step4AiBrain } from './Step4AiBrain';
import { Step5Blueprint } from './Step5Blueprint';

interface OnboardingExperienceProps {
  language: LanguageCode;
  state: OnboardingState;
  phonePreview: ReactNode;
  onSetStep: (step: OnboardingStepId) => void;
  onToggleModule: (key: 'nutrition' | 'wardrobe') => void;
  onUpdateFocus: (patch: Partial<FocusSetupState>) => void;
  onToggleBlockedApp: (id: DistractingAppId, defaultLimit: number) => void;
  onUpdateNutrition: (patch: Partial<NutritionSetupState>) => void;
  onUpdateWardrobe: (patch: Partial<WardrobeSetupState>) => void;
  onAddWardrobePhoto: (photo: UploadedWardrobePhoto) => void;
  onRemoveWardrobePhoto: (id: string) => void;
  onUpdateAiConfig: (patch: Partial<AiConfigState>) => void;
  onResetOnboarding: () => void;
  onApplyProfileToLauncher: () => void;
  onApplyAndOpenLauncher: () => void;
  onOpenFullLauncher: () => void;
}

const STEP_LABELS: Record<Exclude<OnboardingStepId, 'landing'>, { he: string; en: string }> = {
  modules: { he: 'מודולים', en: 'Modules' },
  focus: { he: 'פוקוס', en: 'Focus' },
  fuel: { he: 'תזונה', en: 'Fuel' },
  wardrobe: { he: 'ארון', en: 'Wardrobe' },
  ai: { he: 'Redline AI', en: 'Redline AI' },
  blueprint: { he: 'סיכום והורדה', en: 'Blueprint' },
};

export function OnboardingExperience({
  language,
  state,
  phonePreview,
  onSetStep,
  onToggleModule,
  onUpdateFocus,
  onToggleBlockedApp,
  onUpdateNutrition,
  onUpdateWardrobe,
  onAddWardrobePhoto,
  onRemoveWardrobePhoto,
  onUpdateAiConfig,
  onResetOnboarding,
  onApplyProfileToLauncher,
  onApplyAndOpenLauncher,
  onOpenFullLauncher,
}: OnboardingExperienceProps) {
  const isHe = language === 'he';
  const activeSteps = getActiveOnboardingSteps(state.modules);
  const currentStep = state.step;

  const NextIcon = isHe ? ArrowLeft : ArrowRight;
  const BackIcon = isHe ? ArrowRight : ArrowLeft;

  const goToStep = (next: OnboardingStepId) => {
    if (next === 'blueprint') {
      onApplyProfileToLauncher();
    }
    onSetStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (currentStep === 'landing') {
    return (
      <LandingHero
        language={language}
        onStartSetup={() => goToStep('modules')}
        onOpenFullLauncher={onOpenFullLauncher}
        phonePreview={phonePreview}
      />
    );
  }

  // Ensure currentStep exists in activeSteps (if user toggled a module off)
  const rawIdx = activeSteps.indexOf(currentStep);
  const currentIdx = rawIdx >= 0 ? rawIdx : 0;
  const resolvedStep = activeSteps[currentIdx];
  const stepNumber = currentIdx + 1;
  const totalSteps = activeSteps.length;
  const progressPercent = (stepNumber / totalSteps) * 100;

  const prevStep: OnboardingStepId =
    currentIdx > 0 ? activeSteps[currentIdx - 1] : 'landing';
  const nextStep: OnboardingStepId | null =
    currentIdx < totalSteps - 1 ? activeSteps[currentIdx + 1] : null;

  return (
    <div className="w-full pb-16">
      {/* Sticky Dynamic Redline Progress Header */}
      <div className="sticky top-[57px] z-20 border-b border-white/8 bg-[#0D0E12]/95 backdrop-blur-md">
        <div className="h-[2px] w-full bg-white/8">
          <div
            data-testid="onboarding-progress-bar"
            className="h-full bg-[#E53935] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-3">
          <div className="flex items-center gap-1.5 overflow-x-auto sm:gap-2">
            {activeSteps.map((stepId, idx) => {
              const isCurrent = stepId === resolvedStep;
              const isDone = idx < currentIdx;
              const label = STEP_LABELS[stepId as Exclude<OnboardingStepId, 'landing'>];
              return (
                <button
                  key={stepId}
                  type="button"
                  onClick={() => goToStep(stepId)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
                    isCurrent
                      ? 'bg-[#1C1F27] text-[#F3F4F6]'
                      : isDone
                        ? 'text-[#F3F4F6]/80 hover:bg-white/5'
                        : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  <span
                    className={`font-mono-clock flex h-4 w-4 items-center justify-center rounded text-[10px] ${
                      isCurrent
                        ? 'bg-[#E53935] text-white'
                        : isDone
                          ? 'bg-white/15 text-[#F3F4F6]'
                          : 'bg-white/6 text-[#9CA3AF]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="hidden sm:inline">{isHe ? label.he : label.en}</span>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span
              dir="ltr"
              data-testid="step-counter"
              className="font-mono-clock text-[12px] text-[#9CA3AF]"
            >
              {stepNumber} / {totalSteps}
            </span>
            <button
              type="button"
              onClick={onResetOnboarding}
              title={isHe ? 'איפוס תשובות' : 'Reset answers'}
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] text-[#9CA3AF] hover:bg-white/5 hover:text-[#F3F4F6]"
            >
              <RotateCcw size={12} aria-hidden="true" />
              <span className="hidden sm:inline">{isHe ? 'איפוס' : 'Reset'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Step Body */}
      <div className="mx-auto w-full max-w-4xl px-5 pt-7">
        {resolvedStep === 'modules' && (
          <Step0Modules
            language={language}
            modules={state.modules}
            stepIndex={stepNumber}
            totalSteps={totalSteps}
            onToggleModule={onToggleModule}
          />
        )}

        {resolvedStep === 'focus' && (
          <Step1Focus
            language={language}
            focus={state.focus}
            stepIndex={stepNumber}
            totalSteps={totalSteps}
            onUpdate={onUpdateFocus}
            onToggleApp={onToggleBlockedApp}
          />
        )}

        {resolvedStep === 'fuel' && (
          <Step2Fuel
            language={language}
            nutrition={state.nutrition}
            stepIndex={stepNumber}
            totalSteps={totalSteps}
            onUpdate={onUpdateNutrition}
          />
        )}

        {resolvedStep === 'wardrobe' && (
          <Step3Wardrobe
            language={language}
            wardrobe={state.wardrobe}
            stepIndex={stepNumber}
            totalSteps={totalSteps}
            onUpdate={onUpdateWardrobe}
            onAddPhoto={onAddWardrobePhoto}
            onRemovePhoto={onRemoveWardrobePhoto}
          />
        )}

        {resolvedStep === 'ai' && (
          <Step4AiBrain
            language={language}
            aiConfig={state.aiConfig}
            stepIndex={stepNumber}
            totalSteps={totalSteps}
            onUpdate={onUpdateAiConfig}
          />
        )}

        {resolvedStep === 'blueprint' && (
          <Step5Blueprint
            language={language}
            state={state}
            stepIndex={stepNumber}
            totalSteps={totalSteps}
            onEditStep={goToStep}
            onApplyAndTryLauncher={onApplyAndOpenLauncher}
          />
        )}

        {/* Step Navigation Footer */}
        <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/8 pt-6">
          <button
            type="button"
            onClick={() => goToStep(prevStep)}
            data-testid="step-back-btn"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-[#15171E] px-4 text-[14px] font-medium text-[#F3F4F6] transition-colors hover:border-white/20 hover:bg-[#1C1F27]"
          >
            <BackIcon size={15} aria-hidden="true" />
            <span>
              {currentIdx === 0 ? (isHe ? 'דף הבית' : 'Overview') : isHe ? 'חזור' : 'Back'}
            </span>
          </button>

          {nextStep && nextStep !== 'blueprint' && (
            <button
              type="button"
              onClick={() => goToStep(nextStep)}
              data-testid="step-next-btn"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#E53935] px-6 text-[14px] font-semibold text-white transition-opacity hover:opacity-95"
            >
              <span>{isHe ? 'המשך' : 'Continue'}</span>
              <NextIcon size={15} aria-hidden="true" />
            </button>
          )}

          {nextStep === 'blueprint' && (
            <button
              type="button"
              onClick={() => goToStep('blueprint')}
              data-testid="generate-blueprint-btn"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#E53935] px-6 text-[14px] font-semibold text-white transition-opacity hover:opacity-95"
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>
                {isHe
                  ? 'סיים והפעל את ה-Launcher שלי'
                  : 'Build Blueprint & Apply to Launcher'}
              </span>
            </button>
          )}

          {resolvedStep === 'blueprint' && (
            <button
              type="button"
              onClick={onApplyAndOpenLauncher}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#E53935] px-5 text-[13px] font-semibold text-white transition-opacity hover:opacity-95"
            >
              <span>{isHe ? 'נסה את ה-Launcher שלך עכשיו' : 'Try Your Launcher Now'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

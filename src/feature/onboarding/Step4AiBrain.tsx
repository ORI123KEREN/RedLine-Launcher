import type { LanguageCode } from '../../core/model/types';
import type { AiConfigState, AiTone } from '../../core/onboarding/types';

interface Step4AiBrainProps {
  language: LanguageCode;
  aiConfig: AiConfigState;
  stepIndex?: number;
  totalSteps?: number;
  onUpdate: (patch: Partial<AiConfigState>) => void;
}

export function Step4AiBrain({
  language,
  aiConfig,
  stepIndex = 5,
  totalSteps = 6,
  onUpdate,
}: Step4AiBrainProps) {
  const isHe = language === 'he';

  const tones: { id: AiTone; titleHe: string; titleEn: string; descHe: string; descEn: string; sampleHe: string; sampleEn: string }[] = [
    {
      id: 'tactical_direct',
      titleHe: 'ישיר וחד',
      titleEn: 'Tactical & Direct',
      descHe: 'קצר, ממושמע, אפס מריחות — עובדות ופעולה.',
      descEn: 'Short, disciplined, zero fluff — signal and action.',
      sampleHe: '״עברת 80% מזמן המסך. סגור יוטיוב, קח 40g חלבון וצא לאימון.״',
      sampleEn: '"80% screen budget hit. Close YouTube, hit 40g protein, start training."',
    },
    {
      id: 'calm_coach',
      titleHe: 'מאמן רגוע',
      titleEn: 'Calm Coach',
      descHe: 'תומך, אנליטי ויציב — התאמה הדרגתית ללא לחץ.',
      descEn: 'Supportive, analytical, steady — calm course correction.',
      sampleHe: '״יום עמוס היום — בוא נסדר ארוחת ערב עשירה בחלבון וננעל הסחות ב-22:30.״',
      sampleEn: '"Busy day ahead — let’s keep dinner protein-heavy and wind down screens at 22:30."',
    },
  ];

  const connections: {
    key: 'morningSync' | 'trainingFuelStyleSync' | 'nightRedlineNutritionSync';
    titleHe: string;
    titleEn: string;
    exampleHe: string;
    exampleEn: string;
  }[] = [
    {
      key: 'morningSync',
      titleHe: 'בוקר מאוחד (Morning Sync)',
      titleEn: 'Morning Sync',
      exampleHe: 'תדריך בוקר אחד שמאחד אאוטפיט לפי מזג האוויר + יעד קלוריות וחלבון + לו״ז חלונות הפוקוס.',
      exampleEn: 'One morning brief combining weather-matched outfit, calorie/protein target, and focus blocks.',
    },
    {
      key: 'trainingFuelStyleSync',
      titleHe: 'התאמת אימון ↔ תזונה ↔ סטייל',
      titleEn: 'Training ↔ Fuel ↔ Style',
      exampleHe: 'בימי אימון מעדכן אוטומטית קלוריות וחלבון, מציע לבוש ספורטיבי ונוח ושומר חלון פוקוס לפני האימון.',
      exampleEn: 'On training days, adjusts macros automatically, suggests athletic layers, and protects pre-workout focus.',
    },
    {
      key: 'nightRedlineNutritionSync',
      titleHe: 'הגנת ערב (Night Redline ↔ תזונה)',
      titleEn: 'Night Redline ↔ Nutrition',
      exampleHe: 'כשחלון הלילה מופעל, נועל אפליקציות מסיחות ומונע טריגרים של גלילה ונשנוש מאוחר.',
      exampleEn: 'When Night schedule arms, locks distracting apps and cuts late-night scrolling and snacking triggers.',
    },
  ];

  return (
    <div className="flex flex-col gap-6" data-testid="step-4-ai-brain">
      <div>
        <div className="text-[12px] font-medium text-[#9CA3AF]">
          {isHe
            ? `שלב ${stepIndex} מתוך ${totalSteps} · המוח המאוחד`
            : `Step ${stepIndex} of ${totalSteps} · Unified AI Brain`}
        </div>
        <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
          {isHe ? 'ה-AI שמנהל את הכל' : 'Unified AI Brain Configuration'}
        </h2>
        <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
          {isHe
            ? 'בחר את סגנון התקשורת של Redline AI ואיך 3 המערכות מסתנכרנות ביניהן אוטומטית.'
            : 'Choose how Redline AI speaks to you and how Focus, Fuel, and Wardrobe coordinate automatically.'}
        </p>
      </div>

      {/* Tone Selector */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {tones.map((t) => {
          const active = aiConfig.tone === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              onClick={() => onUpdate({ tone: t.id })}
              className={`flex flex-col justify-between gap-3 rounded-2xl border p-5 text-start transition-colors ${
                active
                  ? 'border-[#E53935] bg-[#1C1F27]'
                  : 'border-white/8 bg-[#15171E] hover:border-white/15'
              }`}
            >
              <div>
                <div className="text-[16px] font-semibold text-[#F3F4F6]">
                  {isHe ? t.titleHe : t.titleEn}
                </div>
                <div className="mt-1 text-[13px] text-[#9CA3AF]">
                  {isHe ? t.descHe : t.descEn}
                </div>
              </div>
              <div className="rounded-xl border border-white/8 bg-[#0D0E12]/70 px-3.5 py-2.5 text-[12px] text-[#F3F4F6]/90">
                {isHe ? t.sampleHe : t.sampleEn}
              </div>
            </button>
          );
        })}
      </section>

      {/* 3 Cross-System Automations */}
      <section className="flex flex-col gap-3">
        <h3 className="text-[14px] font-medium text-[#F3F4F6]">
          {isHe ? 'חיבורים אוטומטיים בין המערכות' : 'Cross-System Automations'}
        </h3>
        {connections.map((conn) => {
          const active = aiConfig[conn.key];
          return (
            <button
              key={conn.key}
              type="button"
              role="switch"
              aria-checked={active}
              onClick={() => onUpdate({ [conn.key]: !active })}
              className={`flex items-start justify-between gap-4 rounded-2xl border p-5 text-start transition-colors ${
                active
                  ? 'border-[#E53935]/55 bg-[#1C1F27]'
                  : 'border-white/8 bg-[#15171E]'
              }`}
            >
              <div>
                <div className="text-[15px] font-semibold text-[#F3F4F6]">
                  {isHe ? conn.titleHe : conn.titleEn}
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-[#9CA3AF]">
                  {isHe ? conn.exampleHe : conn.exampleEn}
                </p>
              </div>
              <span
                className={`mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                  active ? 'bg-[#E53935]' : 'bg-white/15'
                }`}
              >
                <span
                  className="h-5 w-5 rounded-full bg-white"
                  style={{ marginInlineStart: active ? 'auto' : '0' }}
                />
              </span>
            </button>
          );
        })}
      </section>
    </div>
  );
}

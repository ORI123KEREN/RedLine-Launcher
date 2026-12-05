import { useState } from 'react';
import { Check, CloudSun, Plus, X } from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';
import {
  WARDROBE_CATALOG,
  type StyleDirection,
  type WardrobeCategory,
  type WardrobeSetupState,
} from '../../core/onboarding/types';

interface Step3WardrobeProps {
  language: LanguageCode;
  wardrobe: WardrobeSetupState;
  onUpdate: (patch: Partial<WardrobeSetupState>) => void;
}

const STYLE_DIRECTIONS: {
  id: StyleDirection;
  title: string;
  descHe: string;
  descEn: string;
}[] = [
  {
    id: 'minimal_dark',
    title: 'Minimal Dark',
    descHe: 'קווים נקיים, שחור, אפור פחם ואפס רעש',
    descEn: 'Monochrome charcoal, sharp silhouettes',
  },
  {
    id: 'smart_casual',
    title: 'Smart Casual',
    descHe: 'מכופתרת נקייה, מחויט קליל וסניקרס',
    descEn: 'Tailored ease with clean footwear',
  },
  {
    id: 'streetwear_athleisure',
    title: 'Streetwear / Athleisure',
    descHe: 'אוברסייז, הודי, ג׳וגרס ונעלי ריצה',
    descEn: 'Relaxed oversized layers & athletic motion',
  },
  {
    id: 'clean_classic',
    title: 'Clean Classic',
    descHe: 'ג׳ינס כהה, טי-שירט מדויקת ופריטי בסיס על-זמניים',
    descEn: 'Timeless denim, crisp tees, structured outerwear',
  },
];

const CATEGORIES: { id: WardrobeCategory; he: string; en: string }[] = [
  { id: 'tops', he: 'חולצות ועליוניות', en: 'Tops' },
  { id: 'bottoms', he: 'מכנסיים', en: 'Bottoms' },
  { id: 'footwear', he: 'נעליים', en: 'Footwear' },
  { id: 'outerwear', he: 'ז׳קטים ומעילים', en: 'Outerwear' },
];

export function Step3Wardrobe({ language, wardrobe, onUpdate }: Step3WardrobeProps) {
  const isHe = language === 'he';
  const [customDraft, setCustomDraft] = useState('');

  const toggleItem = (id: string) => {
    const exists = wardrobe.ownedItemIds.includes(id);
    onUpdate({
      ownedItemIds: exists
        ? wardrobe.ownedItemIds.filter((x) => x !== id)
        : [...wardrobe.ownedItemIds, id],
    });
  };

  const addCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customDraft.trim();
    if (!cleaned) return;
    onUpdate({ customItems: [...wardrobe.customItems, cleaned] });
    setCustomDraft('');
  };

  const removeCustomItem = (idx: number) => {
    onUpdate({ customItems: wardrobe.customItems.filter((_, i) => i !== idx) });
  };

  const totalOwned = wardrobe.ownedItemIds.length + wardrobe.customItems.length;

  return (
    <div className="flex flex-col gap-6" data-testid="step-3-wardrobe">
      <div>
        <div className="text-[12px] font-medium text-[#9CA3AF]">
          {isHe ? 'שלב 3 מתוך 5 · ארון בגדים וסטייל' : 'Step 3 of 5 · Wardrobe & Daily Style'}
        </div>
        <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
          {isHe ? 'בגדים וסטייל יומי' : 'Wardrobe & Style'}
        </h2>
        <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
          {isHe
            ? 'סמן מה יש לך בארון כדי שה-AI יבנה לך אאוטפיט אמיתי כל בוקר — בלי לבזבז זמן מול הארון.'
            : 'Check the essentials you own so Redline AI builds real daily outfits with zero morning friction.'}
        </p>
      </div>

      {/* Style Direction Cards */}
      <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {STYLE_DIRECTIONS.map((dir) => {
          const active = wardrobe.styleDirection === dir.id;
          return (
            <button
              key={dir.id}
              type="button"
              aria-pressed={active}
              onClick={() => onUpdate({ styleDirection: dir.id })}
              className={`flex flex-col rounded-2xl border p-4 text-start transition-colors ${
                active
                  ? 'border-[#E53935] bg-[#1C1F27]'
                  : 'border-white/8 bg-[#15171E] hover:border-white/15'
              }`}
            >
              <span className="text-[15px] font-semibold text-[#F3F4F6]">{dir.title}</span>
              <span className="mt-1 text-[12px] text-[#9CA3AF]">
                {isHe ? dir.descHe : dir.descEn}
              </span>
            </button>
          );
        })}
      </section>

      {/* Starter Wardrobe Checklist */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-[14px] font-medium text-[#F3F4F6]">
            {isHe ? 'רשימת פריטים בארון שלך' : 'Starter Wardrobe Checklist'}
          </h3>
          <span className="font-mono-clock text-[12px] text-[#9CA3AF]">
            {totalOwned} {isHe ? 'פריטים' : 'items'}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-5">
          {CATEGORIES.map((cat) => {
            const catItems = WARDROBE_CATALOG.filter((i) => i.category === cat.id);
            return (
              <div key={cat.id}>
                <div className="mb-2 text-[12px] font-medium text-[#9CA3AF]">
                  {isHe ? cat.he : cat.en}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {catItems.map((item) => {
                    const checked = wardrobe.ownedItemIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleItem(item.id)}
                        className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-start text-[13px] transition-colors ${
                          checked
                            ? 'border-[#E53935]/55 bg-[#1C1F27] text-[#F3F4F6]'
                            : 'border-white/8 bg-[#0D0E12]/60 text-[#9CA3AF] hover:text-[#F3F4F6]'
                        }`}
                      >
                        <span className="truncate">{isHe ? item.labelHe : item.labelEn}</span>
                        <span
                          className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border ${
                            checked
                              ? 'border-[#E53935] bg-[#E53935] text-white'
                              : 'border-white/20'
                          }`}
                        >
                          {checked && <Check size={11} strokeWidth={2.6} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Item Add */}
        <form onSubmit={addCustomItem} className="mt-5 flex items-center gap-2 border-t border-white/8 pt-4">
          <input
            type="text"
            value={customDraft}
            onChange={(e) => setCustomDraft(e.target.value)}
            placeholder={
              isHe ? 'הוסף פריט אישי נוסף (למשל: מעיל עור)...' : 'Add custom item (e.g., Leather Jacket)...'
            }
            aria-label={isHe ? 'הוסף פריט לבוש' : 'Add custom wardrobe item'}
            className="h-10 flex-1 rounded-xl border border-white/10 bg-[#0D0E12] px-3.5 text-[13px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
          />
          <button
            type="submit"
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-[#1C1F27] px-3.5 text-[13px] font-medium text-[#F3F4F6] hover:border-white/20"
          >
            <Plus size={14} />
            <span>{isHe ? 'הוסף' : 'Add'}</span>
          </button>
        </form>

        {wardrobe.customItems.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {wardrobe.customItems.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#1C1F27] px-2.5 py-1 text-[12px] text-[#F3F4F6]"
              >
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() => removeCustomItem(idx)}
                  aria-label={`${isHe ? 'הסר' : 'Remove'} ${item}`}
                  className="text-[#9CA3AF] hover:text-[#E53935]"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* City & Weather Preference */}
      <section className="flex flex-col gap-3 rounded-2xl border border-white/8 bg-[#15171E] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <label htmlFor="wardrobe-city" className="block text-[13px] font-medium text-[#F3F4F6]">
            {isHe ? 'עיר להתאמת מזג אוויר' : 'City for Daily Weather Matching'}
          </label>
          <input
            id="wardrobe-city"
            type="text"
            value={wardrobe.city}
            onChange={(e) => onUpdate({ city: e.target.value })}
            placeholder={isHe ? 'תל אביב' : 'Tel Aviv'}
            className="mt-2 h-10 w-full max-w-[260px] rounded-xl border border-white/10 bg-[#0D0E12] px-3.5 text-[14px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
          />
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={wardrobe.weatherAwareEnabled}
          onClick={() => onUpdate({ weatherAwareEnabled: !wardrobe.weatherAwareEnabled })}
          className="flex min-h-[48px] items-center gap-3 rounded-xl border border-white/8 bg-[#1C1F27] px-4 py-2.5 text-[13px] font-medium text-[#F3F4F6]"
        >
          <CloudSun size={16} className="text-[#9CA3AF]" />
          <span>{isHe ? 'התאם לטמפרטורה וגשם' : 'Match Temperature & Rain'}</span>
          <span
            className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
              wardrobe.weatherAwareEnabled ? 'bg-[#E53935]' : 'bg-white/15'
            }`}
          >
            <span
              className="h-4 w-4 rounded-full bg-white"
              style={{ marginInlineStart: wardrobe.weatherAwareEnabled ? 'auto' : '0' }}
            />
          </span>
        </button>
      </section>
    </div>
  );
}

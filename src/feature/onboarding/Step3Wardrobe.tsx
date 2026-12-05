import { useRef, useState } from 'react';
import { Camera, Check, CloudSun, Plus, Trash2, X } from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';
import {
  WARDROBE_CATALOG,
  type StyleDirection,
  type UploadedWardrobePhoto,
  type WardrobeAudience,
  type WardrobeCategory,
  type WardrobeSetupState,
} from '../../core/onboarding/types';

interface Step3WardrobeProps {
  language: LanguageCode;
  wardrobe: WardrobeSetupState;
  stepIndex?: number;
  totalSteps?: number;
  onUpdate: (patch: Partial<WardrobeSetupState>) => void;
  onAddPhoto: (photo: UploadedWardrobePhoto) => void;
  onRemovePhoto: (id: string) => void;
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
    descHe: 'מכופתרת נקייה, מחויט קליל ובלייזר או סניקרס',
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

const AUDIENCE_TABS: { id: WardrobeAudience; he: string; en: string }[] = [
  { id: 'unisex', he: 'יוניסקס', en: 'Unisex' },
  { id: 'men', he: 'גברים', en: 'Men' },
  { id: 'women', he: 'נשים', en: 'Women' },
];

const CATEGORIES: { id: WardrobeCategory; he: string; en: string }[] = [
  { id: 'tops', he: 'חולצות ועליוניות', en: 'Tops' },
  { id: 'bottoms', he: 'מכנסיים וחצאיות', en: 'Bottoms' },
  { id: 'footwear', he: 'נעליים', en: 'Footwear' },
  { id: 'outerwear', he: 'ז׳קטים ומעילים', en: 'Outerwear' },
];

export function Step3Wardrobe({
  language,
  wardrobe,
  stepIndex = 4,
  totalSteps = 6,
  onUpdate,
  onAddPhoto,
  onRemovePhoto,
}: Step3WardrobeProps) {
  const isHe = language === 'he';
  const [customDraft, setCustomDraft] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 32);
        onAddPhoto({
          id: `photo_${Date.now()}`,
          name: cleanName || (isHe ? 'פריט מצולם' : 'Captured item'),
          dataUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const uploadedPhotos = wardrobe.uploadedPhotos ?? [];
  const totalOwned =
    wardrobe.ownedItemIds.length + wardrobe.customItems.length + uploadedPhotos.length;

  return (
    <div className="flex flex-col gap-6" data-testid="step-3-wardrobe">
      <div>
        <div className="text-[12px] font-medium text-[#9CA3AF]">
          {isHe
            ? `שלב ${stepIndex} מתוך ${totalSteps} · ארון בגדים וסטייל`
            : `Step ${stepIndex} of ${totalSteps} · Wardrobe & Daily Style`}
        </div>
        <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
          {isHe ? 'בגדים וסטייל יומי' : 'Wardrobe & Style'}
        </h2>
        <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
          {isHe
            ? 'בחר קטגוריה, סמן פריטים מהארון שלך או צלם/העלה פריט — כדי לקבל אאוטפיט אמיתי כל בוקר בלי התלבטות.'
            : 'Filter your closet catalog, check owned items, or upload clothing photos for effortless daily outfits.'}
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

      {/* Starter Wardrobe Checklist with Unisex / Men / Women Filter */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[14px] font-medium text-[#F3F4F6]">
              {isHe ? 'רשימת פריטים בארון שלך' : 'Starter Wardrobe Checklist'}
            </h3>
            <span className="font-mono-clock text-[12px] text-[#9CA3AF]">
              {totalOwned} {isHe ? 'פריטים נבחרו' : 'items selected'}
            </span>
          </div>

          {/* Audience Filter Tabs */}
          <div
            role="tablist"
            aria-label={isHe ? 'סינון קטלוג בגדים' : 'Wardrobe catalog filter'}
            className="flex items-center gap-1 rounded-xl border border-white/8 bg-[#0D0E12] p-1"
          >
            {AUDIENCE_TABS.map((tab) => {
              const active = wardrobe.audienceFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`wardrobe-audience-${tab.id}`}
                  onClick={() => onUpdate({ audienceFilter: tab.id })}
                  className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors ${
                    active
                      ? 'bg-[#1C1F27] text-[#F3F4F6]'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  {isHe ? tab.he : tab.en}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-5">
          {CATEGORIES.map((cat) => {
            const catItems = WARDROBE_CATALOG.filter(
              (i) => i.category === cat.id && i.audience.includes(wardrobe.audienceFilter)
            );
            if (catItems.length === 0) return null;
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

        {/* Visual Photo Capture Preview + Custom Text Item */}
        <div className="mt-5 flex flex-col gap-4 border-t border-white/8 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-medium text-[#F3F4F6]">
                {isHe ? 'צלם / העלה פריט לבוש (תצוגה מקומית)' : 'Snap / Upload Clothing Item'}
              </div>
              <p className="text-[11px] text-[#9CA3AF]">
                {isHe
                  ? 'נשמר מקומית בדפדפן להמחשת סריקת הארון באפליקציה'
                  : 'Kept locally in your browser to preview visual closet capture'}
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              data-testid="wardrobe-photo-input"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              data-testid="wardrobe-photo-btn"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/12 bg-[#1C1F27] px-3.5 text-[12px] font-medium text-[#F3F4F6] transition-colors hover:border-[#E53935]/60"
            >
              <Camera size={14} className="text-[#E53935]" aria-hidden="true" />
              <span>{isHe ? 'צלם / העלה פריט לבוש' : 'Upload Clothing Photo'}</span>
            </button>
          </div>

          {uploadedPhotos.length > 0 && (
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5" data-testid="wardrobe-photo-grid">
              {uploadedPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#0D0E12]"
                >
                  <img
                    src={photo.dataUrl}
                    alt={photo.name}
                    className="h-20 w-full object-cover"
                  />
                  <div className="truncate px-2 py-1 text-[10px] text-[#9CA3AF]">
                    {photo.name}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemovePhoto(photo.id)}
                    aria-label={`${isHe ? 'הסר' : 'Remove'} ${photo.name}`}
                    className="absolute end-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white hover:bg-[#E53935]"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={addCustomItem} className="flex items-center gap-2">
            <input
              type="text"
              value={customDraft}
              onChange={(e) => setCustomDraft(e.target.value)}
              placeholder={
                isHe
                  ? 'הוסף פריט אישי נוסף (למשל: מעיל עור, שמלת סריג)...'
                  : 'Add custom item (e.g., Leather Jacket, Knit Dress)...'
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
            <div className="flex flex-wrap gap-2">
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
        </div>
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

import { useRef, useState } from 'react';
import { Camera, Check, CloudSun, Palette, Plus, Thermometer, Trash2, X } from 'lucide-react';
import {
  WARDROBE_CATALOG,
  type ClimateSensitivity,
  type StyleDirection,
  type UploadedWardrobePhoto,
  type WardrobeAudience,
  type WardrobeCategory,
  type WardrobePalette,
  type WardrobeSetupState,
} from '../../core/onboarding/types';

interface Step3WardrobeProps {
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
  desc: string;
}[] = [
  {
    id: 'minimal_dark',
    title: 'Minimal Dark',
    desc: 'Monochrome charcoal, sharp clean silhouettes',
  },
  {
    id: 'smart_casual',
    title: 'Smart Casual',
    desc: 'Tailored ease with crisp shirts and clean footwear',
  },
  {
    id: 'streetwear_athleisure',
    title: 'Streetwear / Athleisure',
    desc: 'Relaxed oversized layers & athletic motion',
  },
  {
    id: 'clean_classic',
    title: 'Clean Classic',
    desc: 'Timeless denim, crisp tees, structured outerwear',
  },
];

const COLOR_PALETTES: {
  id: WardrobePalette;
  title: string;
  swatches: string[];
}[] = [
  {
    id: 'monochrome_black',
    title: 'Monochrome / All Black',
    swatches: ['#0D0E12', '#262933', '#6B7280', '#F3F4F6'],
  },
  {
    id: 'neutral_denim',
    title: 'Neutral & Denim',
    swatches: ['#1E293B', '#334155', '#94A3B8', '#E2E8F0'],
  },
  {
    id: 'earth_tones',
    title: 'Earth Tones',
    swatches: ['#3F362D', '#5C4D3C', '#7C6A56', '#C8B8A2'],
  },
  {
    id: 'expressive',
    title: 'Expressive Accents',
    swatches: ['#1F2937', '#7F1D1D', '#1D4ED8', '#D97706'],
  },
];

const CLIMATE_OPTIONS: { id: ClimateSensitivity; label: string; note: string }[] = [
  { id: 'runs_cold', label: 'Runs Cold', note: 'Suggests an extra layer early' },
  { id: 'balanced', label: 'Balanced', note: 'Standard temperature matching' },
  { id: 'runs_warm', label: 'Runs Warm', note: 'Prefers lighter breathable fits' },
];

const AUDIENCE_TABS: { id: WardrobeAudience; label: string }[] = [
  { id: 'unisex', label: 'Unisex' },
  { id: 'men', label: 'Men' },
  { id: 'women', label: 'Women' },
];

const CATEGORIES: { id: WardrobeCategory; label: string }[] = [
  { id: 'tops', label: 'Tops' },
  { id: 'bottoms', label: 'Bottoms' },
  { id: 'footwear', label: 'Footwear' },
  { id: 'outerwear', label: 'Outerwear' },
];

export function Step3Wardrobe({
  wardrobe,
  stepIndex = 5,
  totalSteps = 6,
  onUpdate,
  onAddPhoto,
  onRemovePhoto,
}: Step3WardrobeProps) {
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
          name: cleanName || 'Captured item',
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
    <div className="flex flex-col gap-6" data-testid="step-5-wardrobe">
      <div>
        <div className="text-[12px] font-medium text-[#9CA3AF]">
          Step {stepIndex} of {totalSteps} · Wardrobe & Daily Style
        </div>
        <h2 className="mt-1 text-[26px] font-bold tracking-tight text-[#F3F4F6]">
          Wardrobe & Daily Style Profile
        </h2>
        <p className="mt-1.5 text-[14px] text-[#9CA3AF]">
          Choose your style direction, color palette, and owned pieces so Redline picks a sharp,
          weather-matched outfit every morning with zero decision fatigue.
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
              data-testid={`style-dir-${dir.id}`}
              onClick={() => onUpdate({ styleDirection: dir.id })}
              className={`flex flex-col rounded-2xl border p-4 text-start transition-colors ${
                active
                  ? 'border-[#E53935] bg-[#1C1F27]'
                  : 'border-white/8 bg-[#15171E] hover:border-white/15'
              }`}
            >
              <span className="text-[15px] font-semibold text-[#F3F4F6]">{dir.title}</span>
              <span className="mt-1 text-[12px] text-[#9CA3AF]">{dir.desc}</span>
            </button>
          );
        })}
      </section>

      {/* Preferred Color Palette */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex items-center gap-2">
          <Palette size={15} className="text-[#E53935]" aria-hidden="true" />
          <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Preferred Color Palette</h3>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {COLOR_PALETTES.map((pal) => {
            const active = wardrobe.colorPalette === pal.id;
            return (
              <button
                key={pal.id}
                type="button"
                aria-pressed={active}
                data-testid={`palette-${pal.id}`}
                onClick={() => onUpdate({ colorPalette: pal.id })}
                className={`flex flex-col rounded-xl border p-3.5 text-start transition-colors ${
                  active
                    ? 'border-[#E53935] bg-[#1C1F27]'
                    : 'border-white/8 bg-[#0D0E12]/60 hover:border-white/18'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {pal.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="h-4 w-4 rounded-full border border-white/15"
                      style={{ backgroundColor: hex }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <span className="mt-2.5 text-[13px] font-medium text-[#F3F4F6]">{pal.title}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Starter Wardrobe Checklist with Unisex / Men / Women Filter */}
      <section className="rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[14px] font-semibold text-[#F3F4F6]">Starter Closet Checklist</h3>
            <span className="font-mono-clock text-[12px] text-[#9CA3AF]">
              {totalOwned} items selected
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Wardrobe catalog filter"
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
                  {tab.label}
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
                <div className="mb-2 text-[12px] font-medium text-[#9CA3AF]">{cat.label}</div>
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
                        <span className="truncate">{item.labelEn}</span>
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

        {/* Visual Photo Capture + Custom Text Item */}
        <div className="mt-5 flex flex-col gap-4 border-t border-white/8 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-medium text-[#F3F4F6]">
                Upload Clothing Photo (Optional)
              </div>
              <p className="text-[11px] text-[#9CA3AF]">
                Stored locally in your browser to preview visual closet capture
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
              <span>Upload Photo</span>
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
                  <div className="truncate px-2 py-1 text-[10px] text-[#9CA3AF]">{photo.name}</div>
                  <button
                    type="button"
                    onClick={() => onRemovePhoto(photo.id)}
                    aria-label={`Remove ${photo.name}`}
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white hover:bg-[#E53935]"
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
              placeholder="Add custom item (e.g., Leather Jacket, Knit Dress)..."
              aria-label="Add custom wardrobe item"
              className="h-10 flex-1 rounded-xl border border-white/10 bg-[#0D0E12] px-3.5 text-[13px] text-[#F3F4F6] outline-none focus:border-[#E53935]"
            />
            <button
              type="submit"
              className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-[#1C1F27] px-3.5 text-[13px] font-medium text-[#F3F4F6] hover:border-white/20"
            >
              <Plus size={14} />
              <span>Add</span>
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
                    aria-label={`Remove ${item}`}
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

      {/* City Weather & Thermal Sensitivity */}
      <section className="flex flex-col gap-5 rounded-2xl border border-white/8 bg-[#15171E] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <label htmlFor="wardrobe-city" className="block text-[13px] font-medium text-[#F3F4F6]">
              City for Daily Weather Matching
            </label>
            <input
              id="wardrobe-city"
              type="text"
              value={wardrobe.city}
              onChange={(e) => onUpdate({ city: e.target.value })}
              placeholder="New York"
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
            <span>Match Temperature & Rain</span>
            <span
              className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                wardrobe.weatherAwareEnabled ? 'bg-[#E53935]' : 'bg-white/15'
              }`}
            >
              <span
                className="h-4 w-4 rounded-full bg-white"
                style={{ marginLeft: wardrobe.weatherAwareEnabled ? 'auto' : '0' }}
              />
            </span>
          </button>
        </div>

        <div className="border-t border-white/8 pt-4">
          <div className="flex items-center gap-2 text-[13px] font-medium text-[#F3F4F6]">
            <Thermometer size={14} className="text-[#E53935]" aria-hidden="true" />
            <span>Temperature Sensitivity</span>
          </div>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {CLIMATE_OPTIONS.map((opt) => {
              const active = wardrobe.climateSensitivity === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  data-testid={`climate-${opt.id}`}
                  onClick={() => onUpdate({ climateSensitivity: opt.id })}
                  className={`flex flex-col rounded-xl border px-3.5 py-2.5 text-start transition-colors ${
                    active
                      ? 'border-[#E53935] bg-[#1C1F27]'
                      : 'border-white/8 bg-[#0D0E12]/60 hover:border-white/18'
                  }`}
                >
                  <span className="text-[13px] font-semibold text-[#F3F4F6]">{opt.label}</span>
                  <span className="mt-0.5 text-[11px] text-[#9CA3AF]">{opt.note}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

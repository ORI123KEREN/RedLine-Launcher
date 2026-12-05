export type DistractingAppId =
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'chrome'
  | 'x'
  | 'reddit';

export interface ScheduleWindow {
  id: 'morning' | 'work' | 'night';
  enabled: boolean;
  start: string; // HH:MM
  end: string; // HH:MM
}

export interface EnabledModulesState {
  focus: true; // Always ON — locked Redline Core
  nutrition: boolean;
  wardrobe: boolean;
}

export interface FocusSetupState {
  dailyBudgetMinutes: number; // 60 - 300, default 150
  blockedApps: DistractingAppId[];
  perAppLimitsMinutes: Partial<Record<DistractingAppId, number>>;
  blockShortsAndReels: boolean;
  blockDistractingWebsites: boolean;
  syncWithDnd: boolean;
  schedules: ScheduleWindow[];
  awarenessQuestion: string;
}

export type NutritionGoal = 'cut' | 'maintain' | 'lean_bulk';
export type BiologicalSex = 'male' | 'female';
export type NutritionMode = 'exact' | 'simple';
export type SimpleNutritionFocus = 'structured_meals' | 'protein_focus' | 'manual_calories';
export type WorkoutStyleId = 'bodyweight_home' | 'gym_ppl' | 'full_body' | 'cardio_core';

export type DietaryPrefId =
  | 'kosher'
  | 'high_protein'
  | 'lactose_free'
  | 'vegetarian'
  | 'gluten_free'
  | 'vegan';

export interface NutritionSetupState {
  mode: NutritionMode;
  simpleFocus: SimpleNutritionFocus;
  manualCaloriesKcal: number;
  goal: NutritionGoal;
  gender: BiologicalSex;
  age: number;
  heightCm: number;
  weightKg: number;
  weeklyTrainingDays: number; // 0 - 7
  dailyPushUpsGoal: number; // e.g. 20 / 50 / 100 / custom
  workoutStyle: WorkoutStyleId;
  dietaryPreferences: DietaryPrefId[];
  mealsPerDay: 2 | 3 | 4;
}

export interface NutritionTargets {
  bmr: number;
  tdee: number;
  dailyCaloriesKcal: number;
  dailyProteinG: number;
  waterLiters: number;
}

export type StyleDirection =
  | 'minimal_dark'
  | 'smart_casual'
  | 'streetwear_athleisure'
  | 'clean_classic';

export type WardrobeCategory = 'tops' | 'bottoms' | 'footwear' | 'outerwear';
export type WardrobeAudience = 'unisex' | 'men' | 'women';

export interface WardrobeCatalogItem {
  id: string;
  category: WardrobeCategory;
  audience: WardrobeAudience[];
  labelHe: string;
  labelEn: string;
}

export interface UploadedWardrobePhoto {
  id: string;
  name: string;
  dataUrl: string;
}

export interface WardrobeSetupState {
  audienceFilter: WardrobeAudience;
  styleDirection: StyleDirection;
  ownedItemIds: string[];
  customItems: string[];
  uploadedPhotos: UploadedWardrobePhoto[];
  city: string;
  weatherAwareEnabled: boolean;
}

export type AiTone = 'tactical_direct' | 'calm_coach';

export interface AiConfigState {
  tone: AiTone;
  trainingFuelStyleSync: boolean;
  nightRedlineNutritionSync: boolean;
}

export type OnboardingStepId =
  | 'landing'
  | 'modules'
  | 'focus'
  | 'fuel'
  | 'wardrobe'
  | 'ai'
  | 'blueprint';

export interface OnboardingState {
  step: OnboardingStepId;
  modules: EnabledModulesState;
  focus: FocusSetupState;
  nutrition: NutritionSetupState;
  wardrobe: WardrobeSetupState;
  aiConfig: AiConfigState;
}

export interface RedlineDailyBlueprint {
  simulatedWeather: string;
  focusTitle: string;
  focusBullets: string[];
  nutritionTitle: string;
  nutritionMeals: string[];
  outfitTitle: string;
  outfitItems: string[];
  outfitNote: string;
  crossSystemInsight: string;
}

export interface RedlineExportSchema {
  version: string;
  setupCode: string;
  generatedAt: string;
  modules: EnabledModulesState;
  focus: {
    dailyBudgetMinutes: number;
    blockedApps: { id: DistractingAppId; dailyLimitMinutes: number | null }[];
    blockShortsAndReels: boolean;
    blockDistractingWebsites: boolean;
    syncWithDnd: boolean;
    schedules: ScheduleWindow[];
    awarenessQuestion: string;
  };
  nutrition: {
    enabled: boolean;
    mode: NutritionMode;
    simpleFocus: SimpleNutritionFocus;
    goal: NutritionGoal;
    gender: BiologicalSex;
    age: number;
    heightCm: number;
    weightKg: number;
    weeklyTrainingDays: number;
    mealsPerDay: 2 | 3 | 4;
    dietaryPreferences: DietaryPrefId[];
    targets: NutritionTargets;
  };
  training: {
    dailyPushUpsGoal: number;
    workoutStyle: WorkoutStyleId;
    weeklyTrainingDays: number;
  };
  wardrobe: {
    enabled: boolean;
    audienceFilter: WardrobeAudience;
    styleDirection: StyleDirection;
    city: string;
    weatherAwareEnabled: boolean;
    items: string[];
    uploadedPhotoCount: number;
  };
  aiConfig: AiConfigState;
}

export const DISTRACTING_APPS_CATALOG: {
  id: DistractingAppId;
  label: string;
  defaultLimitMin: number;
}[] = [
  { id: 'instagram', label: 'Instagram', defaultLimitMin: 25 },
  { id: 'tiktok', label: 'TikTok', defaultLimitMin: 20 },
  { id: 'youtube', label: 'YouTube', defaultLimitMin: 40 },
  { id: 'chrome', label: 'Chrome', defaultLimitMin: 35 },
  { id: 'x', label: 'X / Twitter', defaultLimitMin: 20 },
  { id: 'reddit', label: 'Reddit', defaultLimitMin: 25 },
];

export const WARDROBE_CATALOG: WardrobeCatalogItem[] = [
  // Tops
  { id: 'top_black_oversized', category: 'tops', audience: ['unisex', 'men', 'women'], labelHe: 'טי-שירט אוברסייז שחורה', labelEn: 'Black Oversized Tee' },
  { id: 'top_white_fitted', category: 'tops', audience: ['unisex', 'men', 'women'], labelHe: 'טי-שירט לבנה בגזרה מדויקת', labelEn: 'White Fitted Tee' },
  { id: 'top_grey_hoodie', category: 'tops', audience: ['unisex', 'men', 'women'], labelHe: 'הודי אפור פחם', labelEn: 'Charcoal Grey Hoodie' },
  { id: 'top_button_down', category: 'tops', audience: ['unisex', 'men', 'women'], labelHe: 'חולצה מכופתרת נקייה', labelEn: 'Clean Button-Down Shirt' },
  { id: 'top_knit_sweater', category: 'tops', audience: ['unisex', 'men', 'women'], labelHe: 'סריג מינימליסטי', labelEn: 'Minimalist Knit Sweater' },
  { id: 'top_polo_dark', category: 'tops', audience: ['men'], labelHe: 'חולצת פולו כהה', labelEn: 'Dark Knit Polo' },
  { id: 'top_henley', category: 'tops', audience: ['men'], labelHe: 'חולצת הנלי ארוכה', labelEn: 'Long-Sleeve Henley' },
  { id: 'top_ribbed_tank', category: 'tops', audience: ['women'], labelHe: 'גופיית ריב מינימליסטית', labelEn: 'Minimal Ribbed Tank' },
  { id: 'top_cropped_cardigan', category: 'tops', audience: ['women'], labelHe: 'קרדיגן דק בגזרה נקייה', labelEn: 'Clean Fine Cardigan' },
  { id: 'top_satin_blouse', category: 'tops', audience: ['women'], labelHe: 'חולצת סאטן / שיפון נקייה', labelEn: 'Minimalist Drape Blouse' },

  // Bottoms
  { id: 'bot_black_tailored', category: 'bottoms', audience: ['unisex', 'men', 'women'], labelHe: 'מכנס מחויט שחור', labelEn: 'Black Tailored Trousers' },
  { id: 'bot_dark_jeans', category: 'bottoms', audience: ['unisex', 'men', 'women'], labelHe: 'ג׳ינס כהה בגזרה ישרה', labelEn: 'Straight Dark Jeans' },
  { id: 'bot_cargo', category: 'bottoms', audience: ['unisex', 'men'], labelHe: 'מכנס קרגו כהה', labelEn: 'Dark Cargo Pants' },
  { id: 'bot_athletic_joggers', category: 'bottoms', audience: ['unisex', 'men', 'women'], labelHe: 'מכנס ג׳וגרס ספורטיבי', labelEn: 'Athletic Joggers' },
  { id: 'bot_chinos_stone', category: 'bottoms', audience: ['men'], labelHe: 'מכנס צ׳ינו אבן / חאקי', labelEn: 'Stone Chinos' },
  { id: 'bot_wide_leg_trousers', category: 'bottoms', audience: ['women', 'unisex'], labelHe: 'מכנס רחב בגזרה גבוהה', labelEn: 'High-Waist Wide Trousers' },
  { id: 'bot_midi_skirt', category: 'bottoms', audience: ['women'], labelHe: 'חצאית מידי שחורה נקייה', labelEn: 'Clean Black Midi Skirt' },
  { id: 'bot_black_leggings', category: 'bottoms', audience: ['women'], labelHe: 'טייץ אימון שחור', labelEn: 'Black Training Leggings' },

  // Footwear
  { id: 'shoe_white_minimal', category: 'footwear', audience: ['unisex', 'men', 'women'], labelHe: 'סניקרס לבנות מינימליות', labelEn: 'White Minimal Sneakers' },
  { id: 'shoe_black_boots', category: 'footwear', audience: ['unisex', 'men', 'women'], labelHe: 'מגפונים שחורים', labelEn: 'Black Boots' },
  { id: 'shoe_running', category: 'footwear', audience: ['unisex', 'men', 'women'], labelHe: 'נעלי ריצה / אימון', labelEn: 'Running / Training Shoes' },
  { id: 'shoe_loafers', category: 'footwear', audience: ['men', 'women', 'unisex'], labelHe: 'מוקסינים / לופרס שחורים', labelEn: 'Black Loafers' },
  { id: 'shoe_minimal_sandals', category: 'footwear', audience: ['women', 'unisex'], labelHe: 'סנדלים מינימליסטיים', labelEn: 'Minimalist Leather Sandals' },

  // Outerwear
  { id: 'out_black_bomber', category: 'outerwear', audience: ['unisex', 'men', 'women'], labelHe: 'ז׳קט בומבר שחור', labelEn: 'Black Bomber Jacket' },
  { id: 'out_denim', category: 'outerwear', audience: ['unisex', 'men', 'women'], labelHe: 'ז׳קט ג׳ינס כהה', labelEn: 'Dark Denim Jacket' },
  { id: 'out_rain_shell', category: 'outerwear', audience: ['unisex', 'men', 'women'], labelHe: 'מעיל גשם טכני קל', labelEn: 'Technical Rain Shell' },
  { id: 'out_tailored_blazer', category: 'outerwear', audience: ['women', 'men', 'unisex'], labelHe: 'בלייזר שחור נקי', labelEn: 'Clean Black Blazer' },
  { id: 'out_trench_coat', category: 'outerwear', audience: ['women', 'unisex'], labelHe: 'מעיל טרנץ׳ קלאסי', labelEn: 'Classic Trench Coat' },
];

export const APK_DOWNLOAD_FILENAME = 'redline-2.0.apk';

export const APK_DOWNLOAD_URL =
  'https://github.com/ori123keren/RedLine-Launcher/releases/latest/download/redline-2.0.apk';

export const APP_VERSION_LABEL = 'v2.0';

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
export type DietaryPrefId =
  | 'kosher'
  | 'high_protein'
  | 'lactose_free'
  | 'vegetarian'
  | 'gluten_free'
  | 'vegan';

export interface NutritionSetupState {
  goal: NutritionGoal;
  gender: BiologicalSex;
  age: number;
  heightCm: number;
  weightKg: number;
  weeklyTrainingDays: number; // 0 - 7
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

export interface WardrobeCatalogItem {
  id: string;
  category: WardrobeCategory;
  labelHe: string;
  labelEn: string;
}

export interface WardrobeSetupState {
  styleDirection: StyleDirection;
  ownedItemIds: string[];
  customItems: string[];
  city: string;
  weatherAwareEnabled: boolean;
}

export type AiTone = 'tactical_direct' | 'calm_coach';

export interface AiConfigState {
  tone: AiTone;
  morningSync: boolean;
  trainingFuelStyleSync: boolean;
  nightRedlineNutritionSync: boolean;
}

export type OnboardingStep = 0 | 1 | 2 | 3 | 4 | 5;

export interface OnboardingState {
  step: OnboardingStep;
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
  wardrobe: {
    styleDirection: StyleDirection;
    city: string;
    weatherAwareEnabled: boolean;
    items: string[];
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
  { id: 'top_black_oversized', category: 'tops', labelHe: 'טי-שירט אוברסייז שחורה', labelEn: 'Black Oversized Tee' },
  { id: 'top_white_fitted', category: 'tops', labelHe: 'טי-שירט לבנה בגזרה מדויקת', labelEn: 'White Fitted Tee' },
  { id: 'top_grey_hoodie', category: 'tops', labelHe: 'הודי אפור פחם', labelEn: 'Grey Hoodie' },
  { id: 'top_button_down', category: 'tops', labelHe: 'חולצה מכופתרת נקייה', labelEn: 'Button-Down Shirt' },
  { id: 'top_knit_sweater', category: 'tops', labelHe: 'סריג מינימליסטי', labelEn: 'Knit Sweater' },
  // Bottoms
  { id: 'bot_black_tailored', category: 'bottoms', labelHe: 'מכנס מחויט שחור', labelEn: 'Black Tailored Pants' },
  { id: 'bot_dark_jeans', category: 'bottoms', labelHe: 'ג׳ינס כהה', labelEn: 'Dark Jeans' },
  { id: 'bot_cargo', category: 'bottoms', labelHe: 'מכנס קרגו כהה', labelEn: 'Cargo Pants' },
  { id: 'bot_athletic_joggers', category: 'bottoms', labelHe: 'מכנס ג׳וגרס ספורטיבי', labelEn: 'Athletic Joggers' },
  // Footwear
  { id: 'shoe_white_minimal', category: 'footwear', labelHe: 'סניקרס לבנות מינימליות', labelEn: 'White Minimal Sneakers' },
  { id: 'shoe_black_boots', category: 'footwear', labelHe: 'מגפיים שחורים', labelEn: 'Black Boots' },
  { id: 'shoe_running', category: 'footwear', labelHe: 'נעלי ריצה / אימון', labelEn: 'Running Shoes' },
  // Outerwear
  { id: 'out_black_bomber', category: 'outerwear', labelHe: 'ז׳קט בומבר שחור', labelEn: 'Black Bomber Jacket' },
  { id: 'out_denim', category: 'outerwear', labelHe: 'ז׳קט ג׳ינס', labelEn: 'Denim Jacket' },
  { id: 'out_rain_shell', category: 'outerwear', labelHe: 'מעיל גשם טכני קל', labelEn: 'Rain Shell' },
];

export const APK_DOWNLOAD_URL =
  'https://github.com/redline-os/redline-launcher/releases/latest/download/redline-2.0-stage1.apk';

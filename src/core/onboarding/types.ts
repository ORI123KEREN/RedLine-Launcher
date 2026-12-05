export type AppPreferredLanguage = 'en' | 'he' | 'es' | 'fr' | 'de' | 'ar';
export type UnitSystem = 'metric' | 'imperial';
export type ClockFormat = '24h' | '12h';
export type LifestyleRole =
  | 'student'
  | 'tech_office'
  | 'founder_freelance'
  | 'athlete_active'
  | 'shift_variable';
export type VisualThemePref = 'dark_charcoal' | 'amoled_black' | 'clean_light';

export interface IdentitySetupState {
  preferredAppLanguage: AppPreferredLanguage;
  unitSystem: UnitSystem;
  clockFormat: ClockFormat;
  wakeTime: string; // HH:MM
  bedTime: string; // HH:MM
  lifestyleRole: LifestyleRole;
  visualTheme: VisualThemePref;
}

export type DistractingAppId =
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'chrome'
  | 'x'
  | 'reddit'
  | 'snapchat';

export type CurrentScreenTimeAvg = '2_3h' | '4_5h' | '6h_plus';

export type DistractionTriggerId =
  | 'morning_bed'
  | 'work_procrastination'
  | 'late_doomscroll'
  | 'notifications_flow'
  | 'short_form_video';

export type FocusStrictness = 'balanced' | 'strict_zero_bypass';

export interface CustomBlockedApp {
  name: string;
  dailyLimitMinutes: number;
}

export interface ScheduleWindow {
  id: 'morning' | 'work' | 'night';
  enabled: boolean;
  start: string; // HH:MM
  end: string; // HH:MM
}

export interface EnabledModulesState {
  focus: true;
  nutrition: boolean;
  wardrobe: boolean;
}

export interface FocusSetupState {
  currentScreenTimeAvg: CurrentScreenTimeAvg;
  dailyBudgetMinutes: number; // 60 - 300, default 150
  distractionTriggers: DistractionTriggerId[];
  blockedApps: DistractingAppId[];
  perAppLimitsMinutes: Partial<Record<DistractingAppId, number>>;
  customBlockedApps: CustomBlockedApp[];
  strictness: FocusStrictness;
  blockShortsAndReels: boolean;
  blockDistractingWebsites: boolean;
  autoZenDuringFocus: boolean;
  syncWithDnd: boolean;
  schedules: ScheduleWindow[];
  quietInboxKeywords: string[];
  awarenessQuestion: string;
}

export type NutritionGoal = 'cut' | 'maintain' | 'lean_bulk' | 'clean_eating';
export type BiologicalSex = 'male' | 'female';
export type NutritionMode = 'exact' | 'simple';
export type SimpleNutritionFocus = 'structured_meals' | 'protein_focus' | 'manual_calories';

export type DietaryPrefId =
  | 'none'
  | 'high_protein'
  | 'kosher'
  | 'halal'
  | 'vegetarian'
  | 'vegan'
  | 'dairy_free'
  | 'gluten_free';

export type NutritionStruggleId =
  | 'late_snacking'
  | 'low_protein'
  | 'skipping_meals'
  | 'portion_control'
  | 'sugar_cravings';

export interface NutritionSetupState {
  mode: NutritionMode;
  simpleFocus: SimpleNutritionFocus;
  manualCaloriesKcal: number;
  goal: NutritionGoal;
  gender: BiologicalSex;
  age: number;
  heightCm: number;
  weightKg: number;
  weeklyTrainingDays: number; // 0 - 7 (synced with training.weeklyTrainingDays)
  dietaryPreferences: DietaryPrefId[];
  mealsPerDay: 2 | 3 | 4 | 5;
  cookingRatioPct: number; // 0 = mostly dining out, 100 = mostly home-cooked
  biggestStruggle: NutritionStruggleId;
}

export interface NutritionTargets {
  bmr: number;
  tdee: number;
  dailyCaloriesKcal: number;
  dailyProteinG: number;
  waterLiters: number;
}

export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type MaxPushUpsBracket = 'under_10' | '10_20' | '20_40' | '40_plus';
export type WorkoutStyleId =
  | 'bodyweight_home'
  | 'gym_ppl'
  | 'upper_lower'
  | 'full_body'
  | 'running_hybrid';
export type TrainingTimePref = 'morning' | 'midday' | 'evening';
export type EquipmentId = 'none' | 'pullup_bar' | 'dumbbells' | 'full_gym';

export interface TrainingSetupState {
  fitnessLevel: FitnessLevel;
  dailyPushUpsGoal: number;
  maxPushUpsInOneSet: MaxPushUpsBracket;
  workoutStyle: WorkoutStyleId;
  weeklyTrainingDays: number; // 0 - 7
  preferredTime: TrainingTimePref;
  equipment: EquipmentId[];
}

export type HealthSyncSource = 'health_connect' | 'google_fit' | 'none';
export type HealthMetricId =
  | 'steps'
  | 'active_calories'
  | 'workouts'
  | 'sleep'
  | 'heart_rate';

export interface HealthSyncSetupState {
  source: HealthSyncSource;
  metrics: HealthMetricId[];
  dailyStepsGoal: number;
  autoSleepRecoveryAlert: boolean;
}

export type StyleDirection =
  | 'minimal_dark'
  | 'smart_casual'
  | 'streetwear_athleisure'
  | 'clean_classic';

export type WardrobePalette =
  | 'monochrome_black'
  | 'neutral_denim'
  | 'earth_tones'
  | 'expressive';

export type ClimateSensitivity = 'runs_cold' | 'balanced' | 'runs_warm';
export type WardrobeCategory = 'tops' | 'bottoms' | 'footwear' | 'outerwear';
export type WardrobeAudience = 'unisex' | 'men' | 'women';

export interface WardrobeCatalogItem {
  id: string;
  category: WardrobeCategory;
  audience: WardrobeAudience[];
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
  colorPalette: WardrobePalette;
  climateSensitivity: ClimateSensitivity;
  ownedItemIds: string[];
  customItems: string[];
  uploadedPhotos: UploadedWardrobePhoto[];
  city: string;
  weatherAwareEnabled: boolean;
}

export type AiTone = 'tactical_direct' | 'calm_coach' | 'strict_accountability';

export interface AiConfigState {
  tone: AiTone;
  trainingFuelStyleSync: boolean;
  nightRedlineNutritionSync: boolean;
}

export type OnboardingStepId =
  | 'landing'
  | 'identity'
  | 'focus'
  | 'fuel'
  | 'training'
  | 'wardrobe'
  | 'blueprint';

export interface OnboardingState {
  step: OnboardingStepId;
  identity: IdentitySetupState;
  modules: EnabledModulesState;
  focus: FocusSetupState;
  nutrition: NutritionSetupState;
  training: TrainingSetupState;
  healthSync: HealthSyncSetupState;
  wardrobe: WardrobeSetupState;
  aiConfig: AiConfigState;
}

export interface RedlineDailyBlueprint {
  simulatedWeather: string;
  focusTitle: string;
  focusBullets: string[];
  nutritionTitle: string;
  nutritionMeals: string[];
  trainingTitle: string;
  trainingPushUpsPlan: string;
  trainingBullets: string[];
  outfitTitle: string;
  outfitItems: string[];
  outfitNote: string;
  crossSystemInsight: string;
}

export interface RedlineExportSchema {
  version: string;
  setupCode: string;
  generatedAt: string;
  identity: IdentitySetupState;
  modules: EnabledModulesState;
  focus: {
    currentScreenTimeAvg: CurrentScreenTimeAvg;
    dailyBudgetMinutes: number;
    distractionTriggers: DistractionTriggerId[];
    blockedApps: { id: string; dailyLimitMinutes: number | null }[];
    strictness: FocusStrictness;
    blockShortsAndReels: boolean;
    blockDistractingWebsites: boolean;
    autoZenDuringFocus: boolean;
    syncWithDnd: boolean;
    schedules: ScheduleWindow[];
    quietInboxKeywords: string[];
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
    mealsPerDay: 2 | 3 | 4 | 5;
    cookingRatioPct: number;
    biggestStruggle: NutritionStruggleId;
    dietaryPreferences: DietaryPrefId[];
    targets: NutritionTargets;
  };
  training: {
    fitnessLevel: FitnessLevel;
    dailyPushUpsGoal: number;
    maxPushUpsInOneSet: MaxPushUpsBracket;
    pushUpsSetPlan: string;
    workoutStyle: WorkoutStyleId;
    weeklyTrainingDays: number;
    preferredTime: TrainingTimePref;
    equipment: EquipmentId[];
  };
  healthSync: {
    source: HealthSyncSource;
    metrics: HealthMetricId[];
    dailyStepsGoal: number;
    autoSleepRecoveryAlert: boolean;
  };
  wardrobe: {
    enabled: boolean;
    audienceFilter: WardrobeAudience;
    styleDirection: StyleDirection;
    colorPalette: WardrobePalette;
    climateSensitivity: ClimateSensitivity;
    city: string;
    weatherAwareEnabled: boolean;
    items: string[];
    uploadedPhotoCount: number;
  };
  aiConfig: AiConfigState;
}

export const APP_LANGUAGE_OPTIONS: {
  id: AppPreferredLanguage;
  label: string;
  nativeLabel: string;
}[] = [
  { id: 'en', label: 'English', nativeLabel: 'English' },
  { id: 'he', label: 'Hebrew', nativeLabel: 'עברית' },
  { id: 'es', label: 'Spanish', nativeLabel: 'Español' },
  { id: 'fr', label: 'French', nativeLabel: 'Français' },
  { id: 'de', label: 'German', nativeLabel: 'Deutsch' },
  { id: 'ar', label: 'Arabic', nativeLabel: 'العربية' },
];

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
  { id: 'snapchat', label: 'Snapchat', defaultLimitMin: 15 },
];

export const WARDROBE_CATALOG: WardrobeCatalogItem[] = [
  // Tops
  { id: 'top_black_oversized', category: 'tops', audience: ['unisex', 'men', 'women'], labelEn: 'Black Oversized Tee' },
  { id: 'top_white_fitted', category: 'tops', audience: ['unisex', 'men', 'women'], labelEn: 'White Fitted Tee' },
  { id: 'top_grey_hoodie', category: 'tops', audience: ['unisex', 'men', 'women'], labelEn: 'Charcoal Grey Hoodie' },
  { id: 'top_button_down', category: 'tops', audience: ['unisex', 'men', 'women'], labelEn: 'Clean Button-Down Shirt' },
  { id: 'top_knit_sweater', category: 'tops', audience: ['unisex', 'men', 'women'], labelEn: 'Minimalist Knit Sweater' },
  { id: 'top_polo_dark', category: 'tops', audience: ['men'], labelEn: 'Dark Knit Polo' },
  { id: 'top_henley', category: 'tops', audience: ['men'], labelEn: 'Long-Sleeve Henley' },
  { id: 'top_ribbed_tank', category: 'tops', audience: ['women'], labelEn: 'Minimal Ribbed Tank' },
  { id: 'top_cropped_cardigan', category: 'tops', audience: ['women'], labelEn: 'Clean Fine Cardigan' },
  { id: 'top_satin_blouse', category: 'tops', audience: ['women'], labelEn: 'Minimalist Drape Blouse' },

  // Bottoms
  { id: 'bot_black_tailored', category: 'bottoms', audience: ['unisex', 'men', 'women'], labelEn: 'Black Tailored Trousers' },
  { id: 'bot_dark_jeans', category: 'bottoms', audience: ['unisex', 'men', 'women'], labelEn: 'Straight Dark Jeans' },
  { id: 'bot_cargo', category: 'bottoms', audience: ['unisex', 'men'], labelEn: 'Dark Cargo Pants' },
  { id: 'bot_athletic_joggers', category: 'bottoms', audience: ['unisex', 'men', 'women'], labelEn: 'Athletic Joggers' },
  { id: 'bot_chinos_stone', category: 'bottoms', audience: ['men'], labelEn: 'Stone Chinos' },
  { id: 'bot_wide_leg_trousers', category: 'bottoms', audience: ['women', 'unisex'], labelEn: 'High-Waist Wide Trousers' },
  { id: 'bot_midi_skirt', category: 'bottoms', audience: ['women'], labelEn: 'Clean Black Midi Skirt' },
  { id: 'bot_black_leggings', category: 'bottoms', audience: ['women'], labelEn: 'Black Training Leggings' },

  // Footwear
  { id: 'shoe_white_minimal', category: 'footwear', audience: ['unisex', 'men', 'women'], labelEn: 'White Minimal Sneakers' },
  { id: 'shoe_black_boots', category: 'footwear', audience: ['unisex', 'men', 'women'], labelEn: 'Black Boots' },
  { id: 'shoe_running', category: 'footwear', audience: ['unisex', 'men', 'women'], labelEn: 'Running / Training Shoes' },
  { id: 'shoe_loafers', category: 'footwear', audience: ['men', 'women', 'unisex'], labelEn: 'Black Loafers' },
  { id: 'shoe_minimal_sandals', category: 'footwear', audience: ['women', 'unisex'], labelEn: 'Minimalist Leather Sandals' },

  // Outerwear
  { id: 'out_black_bomber', category: 'outerwear', audience: ['unisex', 'men', 'women'], labelEn: 'Black Bomber Jacket' },
  { id: 'out_denim', category: 'outerwear', audience: ['unisex', 'men', 'women'], labelEn: 'Dark Denim Jacket' },
  { id: 'out_rain_shell', category: 'outerwear', audience: ['unisex', 'men', 'women'], labelEn: 'Technical Rain Shell' },
  { id: 'out_tailored_blazer', category: 'outerwear', audience: ['women', 'men', 'unisex'], labelEn: 'Clean Black Blazer' },
  { id: 'out_trench_coat', category: 'outerwear', audience: ['women', 'unisex'], labelEn: 'Classic Trench Coat' },
];

export const APK_DOWNLOAD_FILENAME = 'redline-2.0.apk';

export const APK_DOWNLOAD_URL =
  'https://github.com/ori123keren/RedLine-Launcher/releases/latest/download/redline-2.0.apk';

export const APP_VERSION_LABEL = 'v2.0';

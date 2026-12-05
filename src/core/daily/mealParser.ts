export interface ParsedMealMatch {
  key: string;
  label: string;
  kcal: number;
  proteinG: number;
  gramsOrUnits: string;
}

export interface ParsedMealResult {
  rawInput: string;
  title: string;
  kcal: number;
  proteinG: number;
  matchedItems: ParsedMealMatch[];
  confidence: 'exact' | 'estimated' | 'fallback';
}

export interface MealPresetItem {
  id: string;
  labelHe: string;
  labelEn: string;
  kcal: number;
  proteinG: number;
  isCustom?: boolean;
}

interface FoodEntry {
  key: string;
  labelHe: string;
  labelEn: string;
  aliases: string[];
  /** Calories per 100g (when unitMode === 'grams') or per single unit */
  kcal: number;
  /** Protein (g) per 100g (when unitMode === 'grams') or per single unit */
  proteinG: number;
  /** Default serving size in grams (if unitMode === 'grams') or units (if unitMode === 'unit') */
  defaultQty: number;
  unitMode: 'grams' | 'unit';
}

const FOOD_DICTIONARY: FoodEntry[] = [
  // ==================== PROTEINS ====================
  {
    key: 'chicken_breast',
    labelHe: 'חזה עוף',
    labelEn: 'Chicken Breast',
    aliases: ['חזה עוף', 'עוף', 'שניצל צלוי', 'chicken breast', 'grilled chicken', 'chicken'],
    kcal: 165,
    proteinG: 31,
    defaultQty: 150,
    unitMode: 'grams',
  },
  {
    key: 'schnitzel',
    labelHe: 'שניצל',
    labelEn: 'Schnitzel',
    aliases: ['שניצל', 'schnitzel'],
    kcal: 255,
    proteinG: 22,
    defaultQty: 150,
    unitMode: 'grams',
  },
  {
    key: 'salmon',
    labelHe: 'סלמון',
    labelEn: 'Salmon',
    aliases: ['סלמון', 'דג סלמון', 'salmon'],
    kcal: 208,
    proteinG: 20,
    defaultQty: 150,
    unitMode: 'grams',
  },
  {
    key: 'tuna',
    labelHe: 'טונה',
    labelEn: 'Tuna',
    aliases: ['טונה במים', 'טונה בשמן', 'טונה', 'קופסת טונה', 'tuna'],
    kcal: 120,
    proteinG: 26,
    defaultQty: 110,
    unitMode: 'grams',
  },
  {
    key: 'fish',
    labelHe: 'דג אפוי',
    labelEn: 'Baked Fish',
    aliases: ['דג', 'אמנון', 'דניס', 'לברק', 'fish', 'tilapia'],
    kcal: 145,
    proteinG: 24,
    defaultQty: 150,
    unitMode: 'grams',
  },
  {
    key: 'beef',
    labelHe: 'בקר / סטייק',
    labelEn: 'Lean Beef / Steak',
    aliases: ['סטייק', 'בקר', 'בשר', 'קציצות', 'המבורגר', 'beef', 'steak', 'burger'],
    kcal: 225,
    proteinG: 26,
    defaultQty: 160,
    unitMode: 'grams',
  },
  {
    key: 'turkey_pastrami',
    labelHe: 'פסטרמה / הודו',
    labelEn: 'Turkey / Pastrami',
    aliases: ['פסטרמה', 'חזה הודו', 'הודו', 'pastrami', 'turkey breast', 'turkey'],
    kcal: 115,
    proteinG: 22,
    defaultQty: 100,
    unitMode: 'grams',
  },
  {
    key: 'shawarma',
    labelHe: 'שווארמה',
    labelEn: 'Shawarma',
    aliases: ['שווארמה', 'shawarma'],
    kcal: 230,
    proteinG: 25,
    defaultQty: 180,
    unitMode: 'grams',
  },
  {
    key: 'tofu',
    labelHe: 'טופו',
    labelEn: 'Tofu',
    aliases: ['טופו', 'tofu'],
    kcal: 125,
    proteinG: 14,
    defaultQty: 150,
    unitMode: 'grams',
  },
  {
    key: 'omelette',
    labelHe: 'חביתה',
    labelEn: 'Omelette',
    aliases: ['חביתה', 'שקשוקה', 'מקושקשת', 'omelette', 'omelet', 'scrambled eggs', 'shakshuka'],
    kcal: 230,
    proteinG: 18,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'egg',
    labelHe: 'ביצה',
    labelEn: 'Egg',
    aliases: ['ביצה קשה', 'ביצים קשות', 'ביצים', 'ביצה', 'boiled egg', 'eggs', 'egg'],
    kcal: 75,
    proteinG: 6.5,
    defaultQty: 2,
    unitMode: 'unit',
  },
  {
    key: 'protein_shake',
    labelHe: 'שייק חלבון',
    labelEn: 'Protein Shake',
    aliases: ['שייק חלבון', 'אבקת חלבון', 'חלבון', 'שייק', 'protein shake', 'whey shake', 'whey', 'protein scoop'],
    kcal: 130,
    proteinG: 25,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'protein_bar',
    labelHe: 'חטיף חלבון',
    labelEn: 'Protein Bar',
    aliases: ['חטיף חלבון', 'protein bar'],
    kcal: 210,
    proteinG: 20,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'protein_yogurt',
    labelHe: 'יוגורט חלבון',
    labelEn: 'Protein Yogurt',
    aliases: ['יוגורט חלבון', 'מעדן חלבון', 'גו', 'פרו', 'pro yogurt', 'protein yogurt', 'greek yogurt'],
    kcal: 145,
    proteinG: 20,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'cottage',
    labelHe: 'קוטג׳',
    labelEn: 'Cottage Cheese',
    aliases: ['קוטג׳', 'קוטג\'', 'קוטג', 'גבינת קוטג', 'cottage cheese', 'cottage'],
    kcal: 98,
    proteinG: 11,
    defaultQty: 150,
    unitMode: 'grams',
  },
  {
    key: 'white_cheese',
    labelHe: 'גבינה לבנה',
    labelEn: 'Soft White Cheese',
    aliases: ['גבינה לבנה', 'לבנה', 'white cheese', 'labneh', 'cream cheese'],
    kcal: 105,
    proteinG: 9,
    defaultQty: 100,
    unitMode: 'grams',
  },
  {
    key: 'yellow_cheese',
    labelHe: 'גבינה צהובה',
    labelEn: 'Yellow Cheese',
    aliases: ['גבינה צהובה', 'צהובה', 'גבנצ', 'yellow cheese', 'cheddar', 'cheese'],
    kcal: 85,
    proteinG: 7,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'yogurt',
    labelHe: 'יוגורט',
    labelEn: 'Yogurt',
    aliases: ['יוגורט', 'yogurt'],
    kcal: 110,
    proteinG: 8,
    defaultQty: 1,
    unitMode: 'unit',
  },

  // ==================== CARBS & STAPLES ====================
  {
    key: 'rice',
    labelHe: 'אורז מבושל',
    labelEn: 'Cooked Rice',
    aliases: ['אורז מלא', 'אורז לבן', 'אורז', 'brown rice', 'white rice', 'rice'],
    kcal: 130,
    proteinG: 2.7,
    defaultQty: 180,
    unitMode: 'grams',
  },
  {
    key: 'pasta',
    labelHe: 'פסטה',
    labelEn: 'Pasta',
    aliases: ['פסטה', 'ספגטי', 'פתיתים', 'קוסקוס', 'pasta', 'spaghetti', 'couscous'],
    kcal: 155,
    proteinG: 5.5,
    defaultQty: 200,
    unitMode: 'grams',
  },
  {
    key: 'sweet_potato',
    labelHe: 'בטטה',
    labelEn: 'Sweet Potato',
    aliases: ['בטטה', 'sweet potato'],
    kcal: 90,
    proteinG: 2,
    defaultQty: 180,
    unitMode: 'grams',
  },
  {
    key: 'potato',
    labelHe: 'תפוח אדמה',
    labelEn: 'Potato',
    aliases: ['תפוח אדמה', 'תפוחי אדמה', 'תפוא', 'פירה', 'potato', 'potatoes'],
    kcal: 86,
    proteinG: 2,
    defaultQty: 180,
    unitMode: 'grams',
  },
  {
    key: 'quinoa',
    labelHe: 'קינואה',
    labelEn: 'Quinoa',
    aliases: ['קינואה', 'עדשים', 'quinoa', 'lentils'],
    kcal: 120,
    proteinG: 4.5,
    defaultQty: 160,
    unitMode: 'grams',
  },
  {
    key: 'oats',
    labelHe: 'שיבולת שועל',
    labelEn: 'Oats / Oatmeal',
    aliases: ['שיבולת שועל', 'קוואקר', 'דייסה', 'oatmeal', 'oats'],
    kcal: 375,
    proteinG: 13,
    defaultQty: 60,
    unitMode: 'grams',
  },
  {
    key: 'granola',
    labelHe: 'גרנולה',
    labelEn: 'Granola',
    aliases: ['גרנולה', 'קורנפלקס', 'granola', 'cereal'],
    kcal: 430,
    proteinG: 9,
    defaultQty: 50,
    unitMode: 'grams',
  },
  {
    key: 'pita',
    labelHe: 'פיתה',
    labelEn: 'Pita Bread',
    aliases: ['פיתה מלאה', 'פיתה', 'לאפה', 'טורטייה', 'pita', 'tortilla', 'wrap'],
    kcal: 245,
    proteinG: 8,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'bread_slice',
    labelHe: 'פרוסת לחם / טוסט',
    labelEn: 'Bread Slice / Toast',
    aliases: [
      'פרוסות לחם',
      'פרוסת לחם',
      'פרוסות',
      'פרוסה',
      'לחם מלא',
      'לחם',
      'טוסט',
      'כריך',
      'סנדוויץ',
      'לחמנייה',
      'slices of bread',
      'bread slice',
      'slices',
      'slice',
      'bread',
      'toast',
      'sandwich',
    ],
    kcal: 85,
    proteinG: 3.5,
    defaultQty: 2,
    unitMode: 'unit',
  },
  {
    key: 'rice_cake',
    labelHe: 'פריכיות אורז',
    labelEn: 'Rice Cakes',
    aliases: ['פריכיות', 'פריכית', 'rice cakes', 'rice cake'],
    kcal: 35,
    proteinG: 0.8,
    defaultQty: 3,
    unitMode: 'unit',
  },
  {
    key: 'hummus',
    labelHe: 'חומוס',
    labelEn: 'Hummus',
    aliases: ['חומוס', 'hummus'],
    kcal: 180,
    proteinG: 8,
    defaultQty: 80,
    unitMode: 'grams',
  },
  {
    key: 'tahini',
    labelHe: 'טחינה',
    labelEn: 'Tahini',
    aliases: ['טחינה', 'tahini'],
    kcal: 90,
    proteinG: 3,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'falafel',
    labelHe: 'פלאפל',
    labelEn: 'Falafel',
    aliases: ['פלאפל', 'falafel'],
    kcal: 60,
    proteinG: 2.5,
    defaultQty: 4,
    unitMode: 'unit',
  },

  // ==================== FRUITS, VEGGIES, FATS & DRINKS ====================
  {
    key: 'banana',
    labelHe: 'בננה',
    labelEn: 'Banana',
    aliases: ['בננות', 'בננה', 'bananas', 'banana'],
    kcal: 105,
    proteinG: 1.3,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'apple',
    labelHe: 'תפוח',
    labelEn: 'Apple',
    aliases: ['תפוח עץ', 'תפוח', 'apple'],
    kcal: 95,
    proteinG: 0.5,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'dates',
    labelHe: 'תמר',
    labelEn: 'Date',
    aliases: ['תמרים', 'תמר', 'dates', 'date'],
    kcal: 65,
    proteinG: 0.5,
    defaultQty: 2,
    unitMode: 'unit',
  },
  {
    key: 'avocado',
    labelHe: 'אבוקדו',
    labelEn: 'Avocado',
    aliases: ['חצי אבוקדו', 'אבוקדו', 'avocado'],
    kcal: 120,
    proteinG: 1.5,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'salad',
    labelHe: 'סלט ירקות',
    labelEn: 'Fresh Salad',
    aliases: ['סלט ירקות', 'סלט יווני', 'סלט', 'ירקות', 'salad', 'veggies', 'vegetables'],
    kcal: 85,
    proteinG: 2.5,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'olive_oil',
    labelHe: 'שמן זית',
    labelEn: 'Olive Oil',
    aliases: ['שמן זית', 'olive oil'],
    kcal: 90,
    proteinG: 0,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'peanut_butter',
    labelHe: 'חמאת בוטנים',
    labelEn: 'Peanut Butter',
    aliases: ['חמאת בוטנים', 'peanut butter'],
    kcal: 95,
    proteinG: 4,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'nuts',
    labelHe: 'אגוזים / שקדים',
    labelEn: 'Nuts / Almonds',
    aliases: ['שקדים', 'אגוזים', 'אגוזי מלך', 'קשיו', 'almonds', 'walnuts', 'nuts'],
    kcal: 170,
    proteinG: 5,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'coffee_latte',
    labelHe: 'קפה / הפוך',
    labelEn: 'Coffee / Latte',
    aliases: ['קפה הפוך', 'הפוך', 'אייס קפה', 'קפה עם חלב', 'קפה', 'iced coffee', 'latte', 'cappuccino', 'coffee'],
    kcal: 95,
    proteinG: 5,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'milk',
    labelHe: 'חלב',
    labelEn: 'Milk',
    aliases: ['כוס חלב', 'חלב', 'milk'],
    kcal: 120,
    proteinG: 7,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'chocolate',
    labelHe: 'שוקולד / חטיף',
    labelEn: 'Chocolate / Snack',
    aliases: ['שוקולד', 'במבה', 'עוגייה', 'עוגה', 'chocolate', 'cookie', 'snack'],
    kcal: 185,
    proteinG: 3,
    defaultQty: 1,
    unitMode: 'unit',
  },
  {
    key: 'pizza',
    labelHe: 'משולש פיצה',
    labelEn: 'Pizza Slice',
    aliases: ['פיצה', 'pizza'],
    kcal: 285,
    proteinG: 12,
    defaultQty: 2,
    unitMode: 'unit',
  },
];

export const DEFAULT_MEAL_PRESETS: MealPresetItem[] = [
  {
    id: 'preset_coffee_cottage',
    labelHe: 'קפה + קוטג׳',
    labelEn: 'Coffee + Cottage',
    kcal: 245,
    proteinG: 22,
  },
  {
    id: 'preset_chicken_rice',
    labelHe: 'חזה עוף + אורז',
    labelEn: 'Chicken + Rice',
    kcal: 565,
    proteinG: 67,
  },
  {
    id: 'preset_protein_shake',
    labelHe: 'שייק חלבון',
    labelEn: 'Protein Shake',
    kcal: 130,
    proteinG: 25,
  },
  {
    id: 'preset_omelette_bread',
    labelHe: 'חביתה + 2 פרוסות',
    labelEn: 'Omelette + 2 Toast',
    kcal: 400,
    proteinG: 25,
  },
];

interface AliasCandidate {
  entry: FoodEntry;
  alias: string;
}

const SORTED_ALIASES: AliasCandidate[] = FOOD_DICTIONARY.flatMap((entry) =>
  entry.aliases.map((alias) => ({ entry, alias: alias.toLowerCase() }))
).sort((a, b) => b.alias.length - a.alias.length);

function normalizeInput(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[״"]/g, '')
    .replace(/[׳']/g, "'")
    .replace(/\s+/g, ' ');
}

function isWordBoundaryChar(ch: string | undefined): boolean {
  if (!ch) return true;
  return /[\s+,/&().\-:;!?]/.test(ch);
}

/**
 * Checks whether `alias` matches inside `text` at `idx` cleanly:
 * - For Latin aliases, requires boundaries on both sides.
 * - For Hebrew aliases, allows optional single Hebrew prefix conjunction (`ו`, `ב`, `ל`, `כ`, `ה`, `מ`) right before the alias.
 */
function matchesAtBoundary(text: string, idx: number, alias: string): boolean {
  const before = idx > 0 ? text[idx - 1] : undefined;
  const after = text[idx + alias.length];
  if (!isWordBoundaryChar(after)) return false;

  if (isWordBoundaryChar(before)) return true;

  // Hebrew prefix allowance (e.g., "ואורז", "ובננה", "החביתה")
  const isHebrewAlias = /[\u0590-\u05FF]/.test(alias[0] ?? '');
  if (isHebrewAlias && before && /[ובלכהמ]/.test(before)) {
    const beforePrefix = idx > 1 ? text[idx - 2] : undefined;
    if (isWordBoundaryChar(beforePrefix)) return true;
  }

  return false;
}

function extractLeadingQuantity(
  prefixText: string
): { value: number; isGrams: boolean } | null {
  const cleaned = prefixText.trim();
  if (!cleaned) return null;

  // Check for trailing grams pattern right before the food item, e.g., "200ג", "200 גרם", "150g", "150 gr"
  const gramMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(?:גרם|גר|ג'|ג|grams|gram|gr|g)$/i);
  if (gramMatch) {
    const val = Number(gramMatch[1]);
    if (Number.isFinite(val) && val > 0 && val <= 3000) {
      return { value: val, isGrams: true };
    }
  }

  // Check for trailing plain count right before the food item, e.g., "3 ", "2 "
  const countMatch = cleaned.match(/(?:^|[\s+,/&]|ו)(\d+(?:\.\d+)?)$/);
  if (countMatch) {
    const val = Number(countMatch[1]);
    if (Number.isFinite(val) && val > 0 && val <= 1500) {
      return { value: val, isGrams: val >= 25 };
    }
  }

  // Hebrew word numbers right before item
  if (/(?:^|\s|ו)(חצי|half)$/i.test(cleaned)) {
    return { value: 0.5, isGrams: false };
  }
  if (/(?:^|\s|ו)(שתי|שני|שתיים|שניים|two)$/i.test(cleaned)) {
    return { value: 2, isGrams: false };
  }
  if (/(?:^|\s|ו)(שלוש|שלושה|three)$/i.test(cleaned)) {
    return { value: 3, isGrams: false };
  }
  if (/(?:^|\s|ו)(ארבע|ארבעה|four)$/i.test(cleaned)) {
    return { value: 4, isGrams: false };
  }

  return null;
}

/**
 * Fast, 0ms local Hebrew & English meal nutrition parser.
 * Never throws or returns NaN — unknown freeform strings return a safe fallback estimate.
 */
export function parseMealInput(
  rawInput: string,
  language: 'he' | 'en' = 'en'
): ParsedMealResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      rawInput: '',
      title: '',
      kcal: 0,
      proteinG: 0,
      matchedItems: [],
      confidence: 'fallback',
    };
  }

  const normalized = normalizeInput(trimmed);
  const consumed = new Array<boolean>(normalized.length).fill(false);
  const found: { start: number; end: number; entry: FoodEntry; alias: string }[] = [];

  for (const candidate of SORTED_ALIASES) {
    let searchFrom = 0;
    while (searchFrom < normalized.length) {
      const idx = normalized.indexOf(candidate.alias, searchFrom);
      if (idx === -1) break;
      searchFrom = idx + 1;

      if (!matchesAtBoundary(normalized, idx, candidate.alias)) continue;

      let overlaps = false;
      for (let i = idx; i < idx + candidate.alias.length; i++) {
        if (consumed[i]) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      for (let i = idx; i < idx + candidate.alias.length; i++) {
        consumed[i] = true;
      }
      found.push({
        start: idx,
        end: idx + candidate.alias.length,
        entry: candidate.entry,
        alias: candidate.alias,
      });
    }
  }

  found.sort((a, b) => a.start - b.start);

  const matchedItems: ParsedMealMatch[] = [];
  let hasExplicitQuantity = false;

  found.forEach((item, idx) => {
    const prevEnd = idx === 0 ? 0 : found[idx - 1].end;
    const prefix = normalized.slice(prevEnd, item.start);
    const qty = extractLeadingQuantity(prefix);

    let kcal = 0;
    let proteinG = 0;
    let gramsOrUnits = '';

    if (item.entry.unitMode === 'grams') {
      const grams = qty
        ? qty.isGrams
          ? qty.value
          : qty.value * item.entry.defaultQty
        : item.entry.defaultQty;
      if (qty) hasExplicitQuantity = true;
      kcal = Math.round((item.entry.kcal * grams) / 100);
      proteinG = Math.round((item.entry.proteinG * grams) / 100);
      gramsOrUnits = `${Math.round(grams)}g`;
    } else {
      const units = qty
        ? qty.isGrams
          ? Math.max(0.5, qty.value / 100)
          : qty.value
        : item.entry.defaultQty;
      if (qty) hasExplicitQuantity = true;
      kcal = Math.round(item.entry.kcal * units);
      proteinG = Math.round(item.entry.proteinG * units);
      gramsOrUnits = `${units}x`;
    }

    matchedItems.push({
      key: item.entry.key,
      label: language === 'he' ? item.entry.labelHe : item.entry.labelEn,
      kcal,
      proteinG,
      gramsOrUnits,
    });
  });

  if (matchedItems.length === 0) {
    // Support explicit inline numbers like "ארוחה 450 קלוריות" or "meal 450 kcal"
    const explicitKcal = normalized.match(/(\d{2,4})\s*(?:קלוריות|קק"ל|קקל|kcal|cal)/i);
    const explicitProtein = normalized.match(/(\d{1,3})\s*(?:ג|גרם|g)?\s*(?:חלבון|protein)/i);
    const kcal = explicitKcal ? Math.min(2500, Math.max(40, Number(explicitKcal[1]))) : 280;
    const proteinG = explicitProtein
      ? Math.min(180, Math.max(0, Number(explicitProtein[1])))
      : 14;

    return {
      rawInput: trimmed,
      title: trimmed,
      kcal,
      proteinG,
      matchedItems: [],
      confidence: explicitKcal ? 'estimated' : 'fallback',
    };
  }

  const totalKcal = matchedItems.reduce((sum, m) => sum + m.kcal, 0);
  const totalProtein = matchedItems.reduce((sum, m) => sum + m.proteinG, 0);

  return {
    rawInput: trimmed,
    title: trimmed,
    kcal: totalKcal,
    proteinG: totalProtein,
    matchedItems,
    confidence: hasExplicitQuantity ? 'exact' : 'estimated',
  };
}

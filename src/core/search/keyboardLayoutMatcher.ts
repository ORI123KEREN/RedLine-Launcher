/**
 * Bidirectional Hebrew (SI-1452) <-> English QWERTY Keyboard Layout Converter.
 * Pure TypeScript, zero external dependencies.
 */

const HEBREW_TO_ENGLISH_MAP: Record<string, string> = {
  '/': 'q',
  "'": 'w',
  'ק': 'e',
  'ר': 'r',
  'א': 't',
  'ט': 'y',
  'ו': 'u',
  'ן': 'i',
  'ם': 'o',
  'פ': 'p',
  'ש': 'a',
  'ד': 's',
  'ג': 'd',
  'כ': 'f',
  'ע': 'g',
  'י': 'h',
  'ח': 'j',
  'ל': 'k',
  'ך': 'l',
  'ף': ';',
  'ז': 'z',
  'ס': 'x',
  'ב': 'c',
  'ה': 'v',
  'נ': 'b',
  'מ': 'n',
  'צ': 'm',
  'ת': ',',
  'ץ': '.',
};

const ENGLISH_TO_HEBREW_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(HEBREW_TO_ENGLISH_MAP).map(([he, en]) => [en, he])
);

const HEBREW_CHAR_REGEX = /[\u0590-\u05FF]/;
const LATIN_CHAR_REGEX = /[a-zA-Z]/;

/** Converts a Hebrew-typed string into its physical QWERTY English equivalent. */
export function convertHebrewToEnglish(input: string): string {
  let out = '';
  for (const ch of input) {
    out += HEBREW_TO_ENGLISH_MAP[ch] ?? ch;
  }
  return out;
}

/** Converts an English QWERTY-typed string into its physical Hebrew equivalent. */
export function convertEnglishToHebrew(input: string): string {
  let out = '';
  for (const ch of input.toLowerCase()) {
    out += ENGLISH_TO_HEBREW_MAP[ch] ?? ch;
  }
  return out;
}

/**
 * Automatically detects the dominant script in the query and returns the
 * opposite keyboard layout conversion, or null if conversion yields no change.
 */
export function convertOppositeLayout(query: string): string | null {
  const trimmed = query.trim();
  if (!trimmed) return null;

  let hebrewCount = 0;
  let latinCount = 0;

  for (const ch of trimmed) {
    if (HEBREW_CHAR_REGEX.test(ch)) hebrewCount++;
    else if (LATIN_CHAR_REGEX.test(ch)) latinCount++;
  }

  // Handle queries containing '/' or '\'' alongside Hebrew characters (e.g., "'שזק" -> "waze")
  if (hebrewCount > 0 && hebrewCount >= latinCount) {
    const converted = convertHebrewToEnglish(trimmed);
    return converted !== trimmed ? converted : null;
  }

  if (latinCount > 0) {
    const converted = convertEnglishToHebrew(trimmed);
    return converted !== trimmed.toLowerCase() ? converted : null;
  }

  return null;
}

/**
 * Computes bounded Levenshtein distance for short prefix typo tolerance
 * when users type rapidly in the wrong layout.
 */
export function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = new Array<number>(n + 1);
  let curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

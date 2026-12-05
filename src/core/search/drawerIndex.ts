import type { LanguageCode, ResolvedApp } from '../model/types';

export const HEBREW_INDEX_LETTERS = [
  'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', 'כ',
  'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ', 'ק', 'ר', 'ש', 'ת',
] as const;

export const ENGLISH_INDEX_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
] as const;

const HEBREW_FINAL_MAP: Record<string, string> = {
  'ך': 'כ',
  'ם': 'מ',
  'ן': 'נ',
  'ף': 'פ',
  'ץ': 'צ',
};

export function getAppIndexLetter(label: string): string {
  const first = label.trim().charAt(0);
  if (!first) return '#';

  const normalizedHe = HEBREW_FINAL_MAP[first] ?? first;
  if (/[\u05D0-\u05EA]/.test(normalizedHe)) {
    return normalizedHe;
  }

  const upper = first.toUpperCase();
  if (upper >= 'A' && upper <= 'Z') {
    return upper;
  }

  return '#';
}

export interface AppSection {
  letter: string;
  apps: ResolvedApp[];
}

export function groupAppsAlphabetically(
  apps: ResolvedApp[],
  language: LanguageCode
): AppSection[] {
  const locale = language === 'he' ? 'he-IL' : 'en-US';
  const sorted = [...apps].sort((a, b) =>
    a.displayLabel.localeCompare(b.displayLabel, locale, { sensitivity: 'base' })
  );

  const sectionMap = new Map<string, ResolvedApp[]>();
  for (const app of sorted) {
    const letter = getAppIndexLetter(app.displayLabel);
    const list = sectionMap.get(letter) ?? [];
    list.push(app);
    sectionMap.set(letter, list);
  }

  return Array.from(sectionMap.entries()).map(([letter, sectionApps]) => ({
    letter,
    apps: sectionApps,
  }));
}

export function getFastScrollerLetters(language: LanguageCode): readonly string[] {
  return language === 'he' ? HEBREW_INDEX_LETTERS : ENGLISH_INDEX_LETTERS;
}

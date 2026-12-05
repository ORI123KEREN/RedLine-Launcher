import type {
  AppSearchMatch,
  ContactItem,
  ContactSearchMatch,
  MatchSource,
  ResolvedApp,
  UniversalSearchResult,
} from '../model/types';
import { evaluateExpression } from './inlineCalculator';
import { convertOppositeLayout, editDistance } from './keyboardLayoutMatcher';

interface ScoredMatch {
  score: number;
  source: MatchSource;
  matchedConvertedQuery?: string;
}

function matchCandidateStrings(
  candidates: string[],
  rawQuery: string,
  convertedQuery: string | null
): ScoredMatch | null {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return null;

  let best: ScoredMatch | null = null;
  const consider = (candidate: ScoredMatch) => {
    if (!best || candidate.score > best.score) {
      best = candidate;
    }
  };

  const normalizedCandidates = candidates
    .map((c) => c.trim().toLowerCase())
    .filter((c) => c.length > 0);

  // 1. Direct matches (always ranked strictly above layout-corrected matches)
  for (const text of normalizedCandidates) {
    if (text === q) {
      consider({ score: 100, source: 'exact' });
    } else if (text.startsWith(q)) {
      consider({ score: 90, source: 'prefix' });
    } else if (text.split(/[\s._-]+/).some((word) => word.startsWith(q))) {
      consider({ score: 82, source: 'prefix' });
    } else if (text.includes(q)) {
      consider({ score: 70, source: 'substring' });
    }
  }

  // 2. Bidirectional Keyboard Layout converted matches
  if (convertedQuery) {
    const cq = convertedQuery.trim().toLowerCase();
    if (cq.length > 0) {
      for (const text of normalizedCandidates) {
        if (text === cq) {
          consider({ score: 65, source: 'layout_exact', matchedConvertedQuery: cq });
        } else if (text.startsWith(cq)) {
          consider({ score: 55, source: 'layout_prefix', matchedConvertedQuery: cq });
        } else if (text.split(/[\s._-]+/).some((word) => word.startsWith(cq))) {
          consider({ score: 50, source: 'layout_prefix', matchedConvertedQuery: cq });
        } else if (text.includes(cq)) {
          consider({ score: 40, source: 'layout_substring', matchedConvertedQuery: cq });
        } else if (cq.length >= 3 && text.length >= 3) {
          // Mild blind-typing tolerance on layout-converted prefix (e.g. 1-2 key slip while typing in wrong layout)
          const prefixSlice = text.slice(0, Math.min(text.length, cq.length));
          const maxAllowedDist = cq.length >= 5 ? 2 : 1;
          const dist = editDistance(cq, prefixSlice);
          if (dist <= maxAllowedDist && cq[0] === text[0] && (cq.length < 4 || cq[1] === text[1])) {
            consider({
              score: 30 - dist * 5,
              source: 'layout_prefix',
              matchedConvertedQuery: cq,
            });
          }
        }
      }
    }
  }

  return best;
}

export interface SearchParams {
  query: string;
  apps: ResolvedApp[];
  contacts: ContactItem[];
  contactsPermissionGranted: boolean;
}

/**
 * Pure Universal Search Engine:
 * 1. Inline Calculator (safe recursive descent)
 * 2. Apps (customLabel + original label + Hebrew alias + bidirectional QWERTY/Hebrew typo matcher)
 * 3. Contacts (only when READ_CONTACTS permission is granted)
 * 4. Web Search fallback
 * Strictly NO auto-launch behavior.
 */
export function runUniversalSearch({
  query,
  apps,
  contacts,
  contactsPermissionGranted,
}: SearchParams): UniversalSearchResult {
  const trimmed = query.trim();
  if (!trimmed) {
    return {
      query: '',
      calculator: null,
      apps: [],
      contacts: [],
      webSearchQuery: null,
      convertedQuery: null,
    };
  }

  const calculator = evaluateExpression(trimmed);
  const convertedQuery = convertOppositeLayout(trimmed);

  const matchedApps: AppSearchMatch[] = [];
  for (const app of apps) {
    const candidates = [app.displayLabel, app.label];
    if (app.labelHe) candidates.push(app.labelHe);
    if (app.config.customLabel) candidates.push(app.config.customLabel);

    const match = matchCandidateStrings(candidates, trimmed, convertedQuery);
    if (match) {
      matchedApps.push({
        app,
        score: match.score,
        source: match.source,
        matchedConvertedQuery: match.matchedConvertedQuery,
      });
    }
  }

  matchedApps.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.app.displayLabel.localeCompare(b.app.displayLabel);
  });

  const matchedContacts: ContactSearchMatch[] = [];
  if (contactsPermissionGranted) {
    const cleanDigits = trimmed.replace(/[\s-()+]/g, '');
    for (const contact of contacts) {
      const candidates = [contact.name];
      if (cleanDigits.length >= 2) {
        candidates.push(contact.phone.replace(/[\s-()+]/g, ''));
      }
      const match = matchCandidateStrings(candidates, trimmed, convertedQuery);
      if (match) {
        matchedContacts.push({
          contact,
          score: match.score,
          source: match.source,
          matchedConvertedQuery: match.matchedConvertedQuery,
        });
      }
    }
    matchedContacts.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.contact.name.localeCompare(b.contact.name);
    });
  }

  return {
    query: trimmed,
    calculator,
    apps: matchedApps,
    contacts: matchedContacts,
    webSearchQuery: trimmed,
    convertedQuery,
  };
}

import {
  CollectionName,
  formatIsoDate,
  getCollectionEntries,
  resolveDayForDate,
} from './lectionary';
import { parseCitation, VerseSegment } from './scriptureParser';
import {
  BrowseEntry,
  CleanVerse,
  MonthCalendarResponse,
  PassageSegmentResult,
  ResolvedDayResponse,
  ScripturePassageResponse,
} from '../types';

interface StoredVerse {
  verse: number;
  lines: string[];
}

type ScriptureStore = Record<string, StoredVerse[]>;

let csbPromise: Promise<ScriptureStore> | null = null;
let apocryphaPromise: Promise<ScriptureStore> | null = null;

function loadCsbStore(): Promise<ScriptureStore> {
  if (!csbPromise) {
    csbPromise = import('../data/scripture/csb.json').then(
      (mod) => (mod.default ?? mod) as unknown as ScriptureStore
    );
  }
  return csbPromise;
}

function loadApocryphaStore(): Promise<ScriptureStore> {
  if (!apocryphaPromise) {
    apocryphaPromise = import('../data/scripture/nrsvue-apocrypha.json').then(
      (mod) => (mod.default ?? mod) as unknown as ScriptureStore
    );
  }
  return apocryphaPromise;
}

function getStoredChapter(
  store: ScriptureStore,
  isApocrypha: boolean,
  bookId: number,
  chapter: number
): StoredVerse[] {
  const key = `${bookId}:${chapter}`;
  const verses = store[key];
  if (!verses || verses.length === 0) {
    throw new Error(
      `Scripture chapter ${key} (${isApocrypha ? 'NRSVUE' : 'CSB'}) is not loaded in offline store.`
    );
  }
  return verses;
}

function formatSegmentLabel(bookName: string, seg: VerseSegment): string {
  if (seg.startChapter === seg.endChapter) {
    if (seg.startVerse === 1 && seg.endVerse === 999) {
      return `${bookName} ${seg.startChapter}`;
    }
    if (seg.startVerse === seg.endVerse) {
      return `${bookName} ${seg.startChapter}:${seg.startVerse}`;
    }
    return `${bookName} ${seg.startChapter}:${seg.startVerse}–${seg.endVerse === 999 ? 'end' : seg.endVerse}`;
  }
  if (seg.startVerse === 1 && seg.endVerse === 999) {
    return `${bookName} ${seg.startChapter}–${seg.endChapter}`;
  }
  return `${bookName} ${seg.startChapter}:${seg.startVerse}–${seg.endChapter}:${seg.endVerse === 999 ? 'end' : seg.endVerse}`;
}

export function getLectionaryDayOffline(rawDate: string): ResolvedDayResponse {
  const todayIso = formatIsoDate(new Date());
  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : todayIso;
  return resolveDayForDate(dateStr);
}

export function getLectionaryMonthOffline(
  yearInput: number,
  monthInput: number
): MonthCalendarResponse {
  const now = new Date();
  const year = Math.max(1900, Math.min(2200, yearInput || now.getFullYear()));
  const month = Math.max(1, Math.min(12, monthInput || now.getMonth() + 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();

  const days: ResolvedDayResponse[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    days.push(resolveDayForDate(iso));
  }

  return {
    year,
    month,
    firstWeekday,
    daysInMonth,
    days,
  };
}

export function getLectionaryBrowseOffline(collection: CollectionName): {
  collection: CollectionName;
  entries: BrowseEntry[];
} {
  return {
    collection,
    entries: getCollectionEntries(collection),
  };
}

export async function getScriptureBatchOffline(
  refs: string[],
  includeOptional: boolean
): Promise<Record<string, ScripturePassageResponse | { error: string }>> {
  const parsedMap = new Map<string, ReturnType<typeof parseCitation>>();
  const results: Record<string, ScripturePassageResponse | { error: string }> = {};

  let needsCsb = false;
  let needsApocrypha = false;

  for (const ref of refs) {
    try {
      const parsed = parseCitation(ref);
      parsedMap.set(ref, parsed);
      if (parsed.book.type === 'apocrypha') {
        needsApocrypha = true;
      } else {
        needsCsb = true;
      }
    } catch (err) {
      results[ref] = {
        error: err instanceof Error ? err.message : 'Failed to parse scripture reference.',
      };
    }
  }

  const [csbStore, apocryphaStore] = await Promise.all([
    needsCsb ? loadCsbStore() : Promise.resolve<ScriptureStore | null>(null),
    needsApocrypha ? loadApocryphaStore() : Promise.resolve<ScriptureStore | null>(null),
  ]);

  for (const [ref, parsed] of parsedMap.entries()) {
    try {
      const isApocrypha = parsed.book.type === 'apocrypha';
      const store = isApocrypha ? apocryphaStore : csbStore;
      if (!store) {
        throw new Error('Offline scripture store unavailable.');
      }

      const displayTranslation: 'CSB' | 'NRSVUE' = isApocrypha ? 'NRSVUE' : 'CSB';
      const translationNote = isApocrypha
        ? 'Apocrypha reading shown in NRSVUE (not included in the 66-book CSB canon).'
        : null;

      let activeSegments = includeOptional
        ? parsed.segments
        : parsed.segments.filter((s) => !s.isOptional);

      if (activeSegments.length === 0) {
        activeSegments = parsed.segments;
      }

      const segmentResults: PassageSegmentResult[] = [];
      for (const seg of activeSegments) {
        const collected: CleanVerse[] = [];
        for (let ch = seg.startChapter; ch <= seg.endChapter; ch++) {
          const chVerses = getStoredChapter(store, isApocrypha, parsed.book.bookId, ch);
          const minV = ch === seg.startChapter ? seg.startVerse : 1;
          const maxV = ch === seg.endChapter ? seg.endVerse : 999;

          for (const v of chVerses) {
            if (v.verse >= minV && v.verse <= maxV && v.lines.length > 0) {
              collected.push({ chapter: ch, verse: v.verse, lines: v.lines });
            }
          }
        }

        segmentResults.push({
          label: formatSegmentLabel(parsed.book.name, seg),
          isOptional: seg.isOptional,
          verses: collected,
        });
      }

      results[ref] = {
        citation: parsed.normalized,
        bookName: parsed.book.name,
        type: parsed.book.type,
        translation: displayTranslation,
        translationNote,
        segments: segmentResults,
      };
    } catch (err) {
      results[ref] = {
        error: err instanceof Error ? err.message : 'Failed to load passage.',
      };
    }
  }

  return results;
}

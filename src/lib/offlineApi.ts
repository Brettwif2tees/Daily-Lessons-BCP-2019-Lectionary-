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

interface StoredLineObj {
  t: string;
  i?: number;
  r?: boolean;
}

type StoredLine = string | StoredLineObj;

interface StoredPart {
  k: 'p' | 'v' | 'l';
  b?: 1 | 2;
  i?: number;
  lines: StoredLine[];
}

interface StoredVerse {
  verse: number;
  lines?: string[];
  parts?: StoredPart[];
}

type ScriptureStore = Record<string, StoredVerse[]>;

function expandStoredVerse(chapter: number, v: StoredVerse) {
  if (v.parts && v.parts.length > 0) {
    const parts = v.parts.map((p) => ({
      kind: (p.k === 'v' ? 'poetry' : p.k === 'l' ? 'list' : 'prose') as 'prose' | 'poetry' | 'list',
      ...(p.b ? { newBlock: true } : {}),
      ...(p.b === 2 ? { extraSpace: true } : {}),
      ...(p.i ? { indent: p.i } : {}),
      lines: p.lines.map((l) =>
        typeof l === 'string'
          ? { text: l }
          : {
              text: l.t,
              ...(l.i ? { indent: l.i } : {}),
              ...(l.r ? { right: true } : {}),
            }
      ),
    }));
    const flatLines = parts.flatMap((p) => p.lines.map((l) => l.text));
    return { chapter, verse: v.verse, lines: flatLines, parts };
  }
  const rawLines = v.lines ?? [];
  return {
    chapter,
    verse: v.verse,
    lines: rawLines,
    parts: [
      {
        kind: (rawLines.length > 1 ? 'poetry' : 'prose') as 'prose' | 'poetry',
        lines: rawLines.map((text) => ({ text })),
      },
    ],
  };
}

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
            if (v.verse >= minV && v.verse <= maxV) {
              const clean = expandStoredVerse(ch, v);
              if (clean.lines.length > 0) {
                collected.push(clean);
              }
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

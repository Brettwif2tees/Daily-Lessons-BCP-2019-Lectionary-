import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  type CollectionName,
  formatIsoDate,
  getCollectionEntries,
  resolveDayForDate,
} from './src/lib/lectionary.ts';
import { parseCitation, type VerseSegment } from './src/lib/scriptureParser.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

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

export interface VerseLine {
  text: string;
  indent?: number;
  right?: boolean;
}

export interface VersePart {
  kind: 'prose' | 'poetry' | 'list';
  newBlock?: boolean;
  extraSpace?: boolean;
  indent?: number;
  lines: VerseLine[];
}

export interface CleanVerse {
  chapter: number;
  verse: number;
  lines: string[];
  parts: VersePart[];
}

function expandStoredVerse(chapter: number, v: StoredVerse): CleanVerse {
  if (v.parts && v.parts.length > 0) {
    const parts: VersePart[] = v.parts.map((p) => ({
      kind: p.k === 'v' ? 'poetry' : p.k === 'l' ? 'list' : 'prose',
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
        kind: rawLines.length > 1 ? 'poetry' : 'prose',
        lines: rawLines.map((text) => ({ text })),
      },
    ],
  };
}

export interface PassageSegmentResult {
  label: string;
  isOptional: boolean;
  verses: CleanVerse[];
}

export interface ScripturePassageResponse {
  citation: string;
  bookName: string;
  type: string;
  translation: 'CSB' | 'NRSVUE';
  translationNote: string | null;
  segments: PassageSegmentResult[];
}

const csbStore = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, 'src/data/scripture/csb.json'), 'utf8')
) as Record<string, StoredVerse[]>;

const nrsvueApocryphaStore = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, 'src/data/scripture/nrsvue-apocrypha.json'), 'utf8')
) as Record<string, StoredVerse[]>;

function getStoredChapter(
  isApocrypha: boolean,
  bookId: number,
  chapter: number
): StoredVerse[] {
  const key = `${bookId}:${chapter}`;
  const store = isApocrypha ? nrsvueApocryphaStore : csbStore;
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

function fetchScripturePassage(
  ref: string,
  includeOptional: boolean
): ScripturePassageResponse {
  const parsed = parseCitation(ref);
  const isApocrypha = parsed.book.type === 'apocrypha';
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
      const chVerses = getStoredChapter(isApocrypha, parsed.book.bookId, ch);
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

  return {
    citation: parsed.normalized,
    bookName: parsed.book.name,
    type: parsed.book.type,
    translation: displayTranslation,
    translationNote,
    segments: segmentResults,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/lectionary/day', (req, res) => {
    try {
      const rawDate = typeof req.query.date === 'string' ? req.query.date : '';
      const todayIso = formatIsoDate(new Date());
      const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : todayIso;
      const data = resolveDayForDate(dateStr);
      res.json(data);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to resolve liturgical date.',
      });
    }
  });

  app.get('/api/lectionary/month', (req, res) => {
    const now = new Date();
    const year = Math.max(1900, Math.min(2200, Number(req.query.year) || now.getFullYear()));
    const month = Math.max(1, Math.min(12, Number(req.query.month) || now.getMonth() + 1));
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();

    const days = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      days.push(resolveDayForDate(iso));
    }

    res.json({
      year,
      month,
      firstWeekday,
      daysInMonth,
      days,
    });
  });

  app.get('/api/lectionary/browse', (req, res) => {
    const rawCol = typeof req.query.collection === 'string' ? req.query.collection : 'daily';
    const validCols: CollectionName[] = ['daily', 'holyDays'];
    const collection: CollectionName = validCols.includes(rawCol as CollectionName)
      ? (rawCol as CollectionName)
      : 'daily';

    const entries = getCollectionEntries(collection);
    res.json({ collection, entries });
  });

  app.get('/api/lectionary/entry', (req, res) => {
    const rawCol = typeof req.query.collection === 'string' ? req.query.collection : 'daily';
    const index = Number(req.query.index ?? 0);
    const validCols: CollectionName[] = ['daily', 'holyDays'];
    const collection: CollectionName = validCols.includes(rawCol as CollectionName)
      ? (rawCol as CollectionName)
      : 'daily';

    const entries = getCollectionEntries(collection);
    const entry = entries[index];
    if (!entry) {
      res.status(404).json({ error: 'Lectionary entry not found.' });
      return;
    }
    res.json(entry);
  });

  app.get('/api/scripture', (req, res) => {
    const ref = typeof req.query.ref === 'string' ? req.query.ref.trim() : '';
    const includeOptional = req.query.includeOptional === 'true';

    if (!ref) {
      res.status(400).json({ error: 'Missing scripture reference parameter "ref".' });
      return;
    }

    try {
      const passage = fetchScripturePassage(ref, includeOptional);
      res.json(passage);
    } catch (err) {
      res.status(404).json({
        error: err instanceof Error ? err.message : 'Failed to load scripture text.',
      });
    }
  });

  app.post('/api/scripture/batch', (req, res) => {
    const refs: string[] = Array.isArray(req.body?.refs)
      ? req.body.refs.filter((r: unknown): r is string => typeof r === 'string' && r.trim().length > 0)
      : [];
    const includeOptional = Boolean(req.body?.includeOptional);

    if (refs.length === 0 || refs.length > 20) {
      res.status(400).json({ error: 'Provide between 1 and 20 scripture references.' });
      return;
    }

    const results: Record<string, ScripturePassageResponse | { error: string }> = {};
    for (const ref of refs) {
      try {
        results[ref] = fetchScripturePassage(ref, includeOptional);
      } catch (err) {
        results[ref] = {
          error: err instanceof Error ? err.message : 'Failed to load passage.',
        };
      }
    }

    res.json({ passages: results });
  });

  if (isProd) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Daily Lessons server listening on http://localhost:${PORT}`);
  });
}

startServer();

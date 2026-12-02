export type LessonType = 'oldTestament' | 'apocrypha' | 'newTestament' | 'gospel';

export interface BookMeta {
  bookId: number;
  name: string;
  type: LessonType;
  singleChapter?: boolean;
  translationOverride?: 'NRSVUE';
}

export interface VerseSegment {
  startChapter: number;
  startVerse: number;
  endChapter: number;
  endVerse: number;
  isOptional: boolean;
}

export interface ParsedCitation {
  raw: string;
  normalized: string;
  book: BookMeta;
  segments: VerseSegment[];
}

const BOOK_ENTRIES: Array<[string[], BookMeta]> = [
  [['gen', 'genesis'], { bookId: 1, name: 'Genesis', type: 'oldTestament' }],
  [['exod', 'exodus'], { bookId: 2, name: 'Exodus', type: 'oldTestament' }],
  [['lev', 'leviticus'], { bookId: 3, name: 'Leviticus', type: 'oldTestament' }],
  [['num', 'numbers'], { bookId: 4, name: 'Numbers', type: 'oldTestament' }],
  [['deut', 'deuteronomy'], { bookId: 5, name: 'Deuteronomy', type: 'oldTestament' }],
  [['josh', 'joshua'], { bookId: 6, name: 'Joshua', type: 'oldTestament' }],
  [['judg', 'judges'], { bookId: 7, name: 'Judges', type: 'oldTestament' }],
  [['ruth'], { bookId: 8, name: 'Ruth', type: 'oldTestament' }],
  [['1 sam', 'i sam', '1 samuel', 'i samuel'], { bookId: 9, name: '1 Samuel', type: 'oldTestament' }],
  [['2 sam', 'ii sam', '2 samuel', 'ii samuel'], { bookId: 10, name: '2 Samuel', type: 'oldTestament' }],
  [['1 kgs', '1 kings', 'i kings', 'i kgs'], { bookId: 11, name: '1 Kings', type: 'oldTestament' }],
  [['2 kgs', '2 kings', 'ii kings', 'ii kgs'], { bookId: 12, name: '2 Kings', type: 'oldTestament' }],
  [['1 chr', '1 chronicles', 'i chronicles', 'i chr'], { bookId: 13, name: '1 Chronicles', type: 'oldTestament' }],
  [['2 chr', '2 chronicles', 'ii chronicles', 'ii chr'], { bookId: 14, name: '2 Chronicles', type: 'oldTestament' }],
  [['ezra'], { bookId: 15, name: 'Ezra', type: 'oldTestament' }],
  [['neh', 'nehemiah'], { bookId: 16, name: 'Nehemiah', type: 'oldTestament' }],
  [['esth', 'esther'], { bookId: 17, name: 'Esther', type: 'oldTestament' }],
  [['job'], { bookId: 18, name: 'Job', type: 'oldTestament' }],
  [['ps', 'psalm', 'psalms'], { bookId: 19, name: 'Psalms', type: 'oldTestament' }],
  [['prov', 'proverbs'], { bookId: 20, name: 'Proverbs', type: 'oldTestament' }],
  [['eccles', 'ecclesiastes'], { bookId: 21, name: 'Ecclesiastes', type: 'oldTestament' }],
  [['song', 'song of songs', 'song of solomon'], { bookId: 22, name: 'Song of Songs', type: 'oldTestament' }],
  [['isa', 'isaiah'], { bookId: 23, name: 'Isaiah', type: 'oldTestament' }],
  [['jer', 'jeremiah'], { bookId: 24, name: 'Jeremiah', type: 'oldTestament' }],
  [['lam', 'lamentations'], { bookId: 25, name: 'Lamentations', type: 'oldTestament' }],
  [['ezek', 'ezekiel'], { bookId: 26, name: 'Ezekiel', type: 'oldTestament' }],
  [['dan', 'daniel'], { bookId: 27, name: 'Daniel', type: 'oldTestament' }],
  [['hos', 'hosea'], { bookId: 28, name: 'Hosea', type: 'oldTestament' }],
  [['joel'], { bookId: 29, name: 'Joel', type: 'oldTestament' }],
  [['amos'], { bookId: 30, name: 'Amos', type: 'oldTestament' }],
  [['obad', 'obadiah'], { bookId: 31, name: 'Obadiah', type: 'oldTestament', singleChapter: true }],
  [['jonah'], { bookId: 32, name: 'Jonah', type: 'oldTestament' }],
  [['mic', 'micah'], { bookId: 33, name: 'Micah', type: 'oldTestament' }],
  [['nah', 'nahum'], { bookId: 34, name: 'Nahum', type: 'oldTestament' }],
  [['hab', 'habakkuk'], { bookId: 35, name: 'Habakkuk', type: 'oldTestament' }],
  [['zeph', 'zephaniah'], { bookId: 36, name: 'Zephaniah', type: 'oldTestament' }],
  [['hag', 'haggai'], { bookId: 37, name: 'Haggai', type: 'oldTestament' }],
  [['zech', 'zechariah'], { bookId: 38, name: 'Zechariah', type: 'oldTestament' }],
  [['mal', 'malachi'], { bookId: 39, name: 'Malachi', type: 'oldTestament' }],
  [['matt', 'matthew'], { bookId: 40, name: 'Matthew', type: 'gospel' }],
  [['mark'], { bookId: 41, name: 'Mark', type: 'gospel' }],
  [['luke'], { bookId: 42, name: 'Luke', type: 'gospel' }],
  [['john'], { bookId: 43, name: 'John', type: 'gospel' }],
  [['acts'], { bookId: 44, name: 'Acts', type: 'newTestament' }],
  [['rom', 'romans'], { bookId: 45, name: 'Romans', type: 'newTestament' }],
  [['1 cor', '1 corinthians', 'i corinthians', 'i cor'], { bookId: 46, name: '1 Corinthians', type: 'newTestament' }],
  [['2 cor', '2 corinthians', 'ii corinthians', 'ii cor'], { bookId: 47, name: '2 Corinthians', type: 'newTestament' }],
  [['gal', 'galatians'], { bookId: 48, name: 'Galatians', type: 'newTestament' }],
  [['eph', 'ephesians'], { bookId: 49, name: 'Ephesians', type: 'newTestament' }],
  [['phil', 'philippians'], { bookId: 50, name: 'Philippians', type: 'newTestament' }],
  [['col', 'colossians'], { bookId: 51, name: 'Colossians', type: 'newTestament' }],
  [['1 thess', '1 thessalonians', 'i thessalonians', 'i thess'], { bookId: 52, name: '1 Thessalonians', type: 'newTestament' }],
  [['2 thess', '2 thessalonians', 'ii thessalonians', 'ii thess'], { bookId: 53, name: '2 Thessalonians', type: 'newTestament' }],
  [['1 tim', '1 timothy', 'i timothy', 'i tim'], { bookId: 54, name: '1 Timothy', type: 'newTestament' }],
  [['2 tim', '2 timothy', 'ii timothy', 'ii tim'], { bookId: 55, name: '2 Timothy', type: 'newTestament' }],
  [['titus'], { bookId: 56, name: 'Titus', type: 'newTestament' }],
  [['phlm', 'philemon'], { bookId: 57, name: 'Philemon', type: 'newTestament', singleChapter: true }],
  [['heb', 'hebrews'], { bookId: 58, name: 'Hebrews', type: 'newTestament' }],
  [['jas', 'james'], { bookId: 59, name: 'James', type: 'newTestament' }],
  [['1 pet', '1 peter', 'i peter', 'i pet'], { bookId: 60, name: '1 Peter', type: 'newTestament' }],
  [['2 pet', '2 peter', 'ii peter', 'ii pet'], { bookId: 61, name: '2 Peter', type: 'newTestament' }],
  [['1 john', 'i john'], { bookId: 62, name: '1 John', type: 'newTestament' }],
  [['2 john', 'ii john'], { bookId: 63, name: '2 John', type: 'newTestament', singleChapter: true }],
  [['3 john', 'iii john'], { bookId: 64, name: '3 John', type: 'newTestament', singleChapter: true }],
  [['jude'], { bookId: 65, name: 'Jude', type: 'newTestament', singleChapter: true }],
  [['rev', 'revelation'], { bookId: 66, name: 'Revelation', type: 'newTestament' }],
  // Apocrypha / Deuterocanonical (outside 66-book Protestant/CSB canon — NRSVUE)
  [['tob', 'tobit'], { bookId: 68, name: 'Tobit', type: 'apocrypha', translationOverride: 'NRSVUE' }],
  [['jdt', 'judith'], { bookId: 69, name: 'Judith', type: 'apocrypha', translationOverride: 'NRSVUE' }],
  [['wis', 'wisdom', 'wisdom of solomon'], { bookId: 70, name: 'Wisdom of Solomon', type: 'apocrypha', translationOverride: 'NRSVUE' }],
  [['sir', 'sirach', 'ecclesiasticus'], { bookId: 71, name: 'Sirach', type: 'apocrypha', translationOverride: 'NRSVUE' }],
  [['bar', 'baruch'], { bookId: 73, name: 'Baruch', type: 'apocrypha', translationOverride: 'NRSVUE' }],
  [['1 macc', '1 maccabees', 'i maccabees', 'i macc'], { bookId: 74, name: '1 Maccabees', type: 'apocrypha', translationOverride: 'NRSVUE' }],
  [['2 macc', '2 maccabees', 'ii maccabees', 'ii macc'], { bookId: 75, name: '2 Maccabees', type: 'apocrypha', translationOverride: 'NRSVUE' }],
  [['2 esd', '2 esdras', 'ii esdras'], { bookId: 77, name: '2 Esdras', type: 'apocrypha', translationOverride: 'NRSVUE' }],
  [['sus', 'susanna'], { bookId: 78, name: 'Susanna', type: 'apocrypha', singleChapter: true, translationOverride: 'NRSVUE' }],
];

const BOOK_MAP: Record<string, BookMeta> = {};
for (const [aliases, meta] of BOOK_ENTRIES) {
  for (const alias of aliases) {
    BOOK_MAP[alias] = meta;
  }
}

function splitBookAndRef(raw: string): { book: BookMeta; body: string } | null {
  const trimmed = raw
    .trim()
    .replace(/^Matt\b/i, 'Matthew')
    .replace(/\s+/g, ' ');

  // Match longest book prefix followed by space and digits/parenthesis (or end of string)
  const match = trimmed.match(
    /^((?:I{1,3}|[1-3])\s+)?([A-Za-z]+(?:\s+of\s+[A-Za-z]+)*)(?:\s+(.*))?$/
  );
  if (!match) return null;

  const prefix = (match[1] || '').trim().toLowerCase();
  const baseName = match[2].trim().toLowerCase();
  const key = prefix ? `${prefix} ${baseName}` : baseName;
  const book = BOOK_MAP[key];
  if (!book) return null;

  return { book, body: (match[3] || '').trim() };
}

export function normalizeCitationString(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  const split = splitBookAndRef(trimmed);
  if (!split) return trimmed;
  return split.body ? `${split.book.name} ${split.body}` : split.book.name;
}

export function classifyBook(citation: string): BookMeta | null {
  return splitBookAndRef(citation)?.book ?? null;
}

export function getLessonType(citation: string): LessonType {
  return classifyBook(citation)?.type ?? 'oldTestament';
}

interface RawToken {
  text: string;
  isOptional: boolean;
}

function tokenizeWithOptionals(body: string): RawToken[] {
  const tokens: RawToken[] = [];
  let buf = '';
  let inParen = false;

  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '(') {
      if (buf.trim()) tokens.push({ text: buf.trim(), isOptional: false });
      buf = '';
      inParen = true;
    } else if (ch === ')') {
      if (buf.trim()) tokens.push({ text: buf.trim(), isOptional: true });
      buf = '';
      inParen = false;
    } else {
      buf += ch;
    }
  }
  if (buf.trim()) {
    tokens.push({ text: buf.trim(), isOptional: inParen });
  }
  return tokens;
}

function cleanNum(s: string): number {
  const m = s.match(/\d+/);
  return m ? parseInt(m[0], 10) : 0;
}

export function parseCitation(raw: string): ParsedCitation {
  const split = splitBookAndRef(raw);
  if (!split) {
    throw new Error(`Unable to parse book from citation: "${raw}"`);
  }

  const { book } = split;
  const normalized = normalizeCitationString(raw);
  let body = split.body.replace(/[–—]/g, '-').trim();

  // Whole single-chapter book with no numbers (e.g. "Obadiah", "Jude")
  if (!body) {
    return {
      raw,
      normalized,
      book,
      segments: [
        {
          startChapter: 1,
          startVerse: 1,
          endChapter: 1,
          endVerse: 999,
          isOptional: false,
        },
      ],
    };
  }

  let currentChapter = book.singleChapter ? 1 : 0;
  const leadingChapMatch = body.match(/^(\d+):(.*)$/);
  if (leadingChapMatch) {
    currentChapter = parseInt(leadingChapMatch[1], 10);
    body = leadingChapMatch[2].trim();
  }

  const rawTokens = tokenizeWithOptionals(body);
  const segments: VerseSegment[] = [];

  for (const token of rawTokens) {
    const parts = token.text
      .split(/[;,]/)
      .map((p) => p.trim())
      .filter(Boolean);

    for (const part of parts) {
      if (part.includes('-')) {
        const [leftRaw, rightRaw] = part.split('-').map((s) => s.trim());

        let startChapter = currentChapter;
        let startVerse = 1;
        let isChapterOnlyRange = false;

        if (leftRaw.includes(':')) {
          const [cStr, vStr] = leftRaw.split(':');
          startChapter = cleanNum(cStr);
          startVerse = cleanNum(vStr);
          currentChapter = startChapter;
        } else if (currentChapter === 0) {
          // Chapter-only range such as "Esther 9-10" or "Job 25-26"
          isChapterOnlyRange = true;
          startChapter = cleanNum(leftRaw);
          startVerse = 1;
        } else {
          startVerse = cleanNum(leftRaw);
        }

        let endChapter = startChapter;
        let endVerse = startVerse;

        if (rightRaw.includes(':')) {
          const [cStr, vStr] = rightRaw.split(':');
          endChapter = cleanNum(cStr);
          endVerse = cleanNum(vStr);
          currentChapter = endChapter;
        } else if (isChapterOnlyRange) {
          endChapter = cleanNum(rightRaw);
          endVerse = 999;
        } else {
          endVerse = cleanNum(rightRaw);
        }

        segments.push({
          startChapter: startChapter || 1,
          startVerse,
          endChapter: endChapter || startChapter || 1,
          endVerse,
          isOptional: token.isOptional,
        });
      } else {
        let ch = currentChapter;
        let v = 1;
        if (part.includes(':')) {
          const [cStr, vStr] = part.split(':');
          ch = cleanNum(cStr);
          v = cleanNum(vStr);
          currentChapter = ch;
        } else if (currentChapter === 0) {
          // Whole single chapter such as "Genesis 1" or "Sirach 14"
          ch = cleanNum(part);
          segments.push({
            startChapter: ch,
            startVerse: 1,
            endChapter: ch,
            endVerse: 999,
            isOptional: token.isOptional,
          });
          continue;
        } else {
          v = cleanNum(part);
        }

        segments.push({
          startChapter: ch || 1,
          startVerse: v,
          endChapter: ch || 1,
          endVerse: v,
          isOptional: token.isOptional,
        });
      }
    }
  }

  return {
    raw,
    normalized,
    book,
    segments,
  };
}

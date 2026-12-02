import dailyData from '../data/lectionary2019/daily.json' with { type: 'json' };
import holyDaysData from '../data/lectionary2019/holy-days.json' with { type: 'json' };
import commemorationsData from '../data/lectionary2019/commemorations.json' with { type: 'json' };
import { classifyBook, type LessonType, normalizeCitationString } from './scriptureParser.ts';

export interface Raw2019Day {
  month: number;
  day: number;
  mp_reading_1: string;
  mp_reading_1_testament: string;
  mp_reading_1_abbreviated: string | null;
  mp_reading_2: string;
  mp_reading_2_testament: string;
  ep_reading_1: string;
  ep_reading_1_testament: string;
  ep_reading_1_abbreviated: string | null;
  ep_reading_2: string;
  ep_reading_2_testament: string;
}

export interface Raw2019HolyDay {
  title: string;
  commemoration_name: string | null;
  order: number;
  calendar: string | null;
  rank: string | null;
  precedence: number | null;
  month: number | null;
  day: number | null;
  days_after_easter: number | null;
  mp_reading_1: string;
  mp_reading_1_testament: string;
  mp_reading_1_abbreviated: string | null;
  mp_reading_2: string;
  mp_reading_2_testament: string;
  ep_reading_1: string;
  ep_reading_1_testament: string;
  ep_reading_1_abbreviated: string | null;
  ep_reading_2: string;
  ep_reading_2_testament: string;
}

interface SanctoraleEntry {
  name: string;
  month: number;
  day: number;
  rank: string | null;
  precedence: number | null;
}

interface TemporaleEntry {
  name: string;
  days_after_easter: number;
  rank: string | null;
  precedence: number | null;
}

export interface CombinedLesson {
  citation: string;
  bookName: string;
  type: LessonType;
  isAbbreviated: boolean;
  fullCitation?: string;
  isApocrypha: boolean;
}

export interface GroupedLessons {
  oldTestament: CombinedLesson[];
  apocrypha: CombinedLesson[];
  newTestament: CombinedLesson[];
  gospel: CombinedLesson[];
}

export interface ResolvedDayResponse {
  date: string;
  bcpEdition: '2019';
  season: string;
  title: string;
  rankLabel: string | null;
  commemorations: string[];
  hasAbbreviated: boolean;
  grouped: GroupedLessons;
  groupedAbbreviated: GroupedLessons;
  alternateCycleOption: {
    label: string;
    title: string;
    grouped: GroupedLessons;
    groupedAbbreviated: GroupedLessons;
    hasAbbreviated: boolean;
  } | null;
}

export type CollectionName = 'daily' | 'holyDays';

export interface BrowseEntry {
  collection: CollectionName;
  index: number;
  month: number | null;
  day: number | null;
  monthName: string | null;
  rankLabel: string | null;
  title: string;
  subtitle: string;
  hasAbbreviated: boolean;
  grouped: GroupedLessons;
  groupedAbbreviated: GroupedLessons;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function makeUtcDate(year: number, monthIndex: number, day: number): Date {
  return new Date(Date.UTC(year, monthIndex, day));
}

function parseIsoDate(dateStr: string): Date {
  const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) {
    const now = new Date();
    return makeUtcDate(now.getFullYear(), now.getMonth(), now.getDate());
  }
  return makeUtcDate(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
}

export function formatIsoDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, days: number): Date {
  return new Date(d.getTime() + days * 86400000);
}

function diffDays(a: Date, b: Date): number {
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}

export function getEasterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return makeUtcDate(year, month - 1, day);
}

export function getAdvent1Date(year: number): Date {
  const christmas = makeUtcDate(year, 11, 25);
  const dow = christmas.getUTCDay();
  const daysBackTo4Advent = dow === 0 ? 7 : dow;
  const advent4 = addDays(christmas, -daysBackTo4Advent);
  return addDays(advent4, -21);
}

function createEmptyGroups(): GroupedLessons {
  return {
    oldTestament: [],
    apocrypha: [],
    newTestament: [],
    gospel: [],
  };
}

function combineAndGroup2019Readings(
  row: Pick<
    Raw2019Day,
    | 'mp_reading_1'
    | 'mp_reading_1_abbreviated'
    | 'mp_reading_2'
    | 'ep_reading_1'
    | 'ep_reading_1_abbreviated'
    | 'ep_reading_2'
  >
): {
  grouped: GroupedLessons;
  groupedAbbreviated: GroupedLessons;
  hasAbbreviated: boolean;
} {
  const buildSet = (useAbbr: boolean): GroupedLessons => {
    const groups = createEmptyGroups();
    const seen = new Set<string>();

    const entries: Array<{ citation: string; isAbbr: boolean; fullCitation?: string }> = [
      {
        citation: useAbbr && row.mp_reading_1_abbreviated ? row.mp_reading_1_abbreviated : row.mp_reading_1,
        isAbbr: Boolean(useAbbr && row.mp_reading_1_abbreviated),
        fullCitation: useAbbr && row.mp_reading_1_abbreviated ? row.mp_reading_1 : undefined,
      },
      { citation: row.mp_reading_2, isAbbr: false },
      {
        citation: useAbbr && row.ep_reading_1_abbreviated ? row.ep_reading_1_abbreviated : row.ep_reading_1,
        isAbbr: Boolean(useAbbr && row.ep_reading_1_abbreviated),
        fullCitation: useAbbr && row.ep_reading_1_abbreviated ? row.ep_reading_1 : undefined,
      },
      { citation: row.ep_reading_2, isAbbr: false },
    ];

    for (const item of entries) {
      if (!item.citation) continue;
      const citation = normalizeCitationString(item.citation);
      const meta = classifyBook(citation);
      const type: LessonType = meta?.type ?? 'oldTestament';
      const key = `${type}:${citation.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);

      groups[type].push({
        citation,
        bookName: meta?.name ?? citation.split(/\s+/)[0],
        type,
        isAbbreviated: item.isAbbr,
        fullCitation: item.fullCitation ? normalizeCitationString(item.fullCitation) : undefined,
        isApocrypha: type === 'apocrypha',
      });
    }

    return groups;
  };

  const hasAbbreviated = Boolean(row.mp_reading_1_abbreviated || row.ep_reading_1_abbreviated);
  return {
    grouped: buildSet(false),
    groupedAbbreviated: hasAbbreviated ? buildSet(true) : buildSet(false),
    hasAbbreviated,
  };
}

function getLiturgicalContext(d: Date): {
  season: string;
  title: string;
  rankLabel: string | null;
  commemorations: string[];
  daysAfterEaster: number;
} {
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  const dom = d.getUTCDate();
  const dow = d.getUTCDay();
  const weekday = WEEKDAYS[dow];

  const advent1Current = getAdvent1Date(year);
  const advent1Prev = getAdvent1Date(year - 1);
  const easter = getEasterDate(year);
  const ashWednesday = addDays(easter, -46);
  const palmSunday = addDays(easter, -7);
  const pentecost = addDays(easter, 49);
  const daysAfterEaster = diffDays(d, easter);

  // Determine 2019 BCP Season
  let season = 'Season after Pentecost';
  let fallbackTitle = `${weekday} · ${MONTH_NAMES[month - 1]} ${dom}`;

  if (d.getTime() >= advent1Current.getTime() && month === 12 && dom <= 24) {
    season = 'Advent';
    const weekNum = Math.floor(diffDays(d, advent1Current) / 7) + 1;
    const ord = ['First', 'Second', 'Third', 'Fourth'][weekNum - 1] || `${weekNum}th`;
    fallbackTitle =
      dow === 0
        ? `The ${ord} Sunday in Advent`
        : `${weekday} in the ${ord} Week of Advent`;
  } else if ((month === 12 && dom >= 25) || (month === 1 && dom <= 5)) {
    season = 'Christmastide';
    if (month === 12 && dom === 25) fallbackTitle = 'Christmas Day';
    else if (dow === 0 && month === 12 && dom >= 26) fallbackTitle = 'The First Sunday after Christmas';
    else if (dow === 0 && month === 1 && dom >= 2) fallbackTitle = 'The Second Sunday after Christmas';
    else fallbackTitle = `${weekday} in Christmastide`;
  } else if (d.getTime() < ashWednesday.getTime()) {
    season = 'Epiphanytide';
    const jan6 = makeUtcDate(year, 0, 6);
    if (month === 1 && dom === 6) {
      fallbackTitle = 'The Epiphany';
    } else if (d.getTime() >= jan6.getTime()) {
      const daysUntilSun = (7 - jan6.getUTCDay()) % 7 || 7;
      const ep1 = addDays(jan6, daysUntilSun);
      const lastEp = addDays(ashWednesday, -3);
      if (d.getTime() < ep1.getTime()) {
        fallbackTitle = `${weekday} after the Epiphany`;
      } else if (d.getTime() >= lastEp.getTime()) {
        fallbackTitle =
          dow === 0 ? 'The Last Sunday of Epiphany: Transfiguration' : `${weekday} after the Last Sunday of Epiphany`;
      } else {
        const wk = Math.floor(diffDays(d, ep1) / 7) + 1;
        fallbackTitle =
          dow === 0 ? `The ${ordinal(wk)} Sunday of Epiphany` : `${weekday} after ${wk} Epiphany`;
      }
    }
  } else if (d.getTime() < palmSunday.getTime()) {
    season = 'Lent';
    if (daysAfterEaster === -46) fallbackTitle = 'Ash Wednesday';
    else if (daysAfterEaster > -46 && daysAfterEaster < -42) {
      fallbackTitle = `${weekday} after Ash Wednesday`;
    } else {
      const lent1 = addDays(ashWednesday, 4);
      const wk = Math.floor(diffDays(d, lent1) / 7) + 1;
      fallbackTitle = dow === 0 ? `The ${ordinal(wk)} Sunday in Lent` : `${weekday} in the ${ordinal(wk)} Week of Lent`;
    }
  } else if (d.getTime() < easter.getTime()) {
    season = 'Holy Week';
    fallbackTitle = dow === 0 ? 'Palm Sunday' : `${weekday} of Holy Week`;
  } else if (d.getTime() <= pentecost.getTime()) {
    season = 'Eastertide';
    if (daysAfterEaster === 0) fallbackTitle = 'Easter Day';
    else if (daysAfterEaster < 7) fallbackTitle = `${weekday} of Easter Week`;
    else if (daysAfterEaster === 49) fallbackTitle = 'The Day of Pentecost';
    else {
      const wk = Math.floor(daysAfterEaster / 7) + 1;
      fallbackTitle = dow === 0 ? `The ${ordinal(wk)} Sunday of Easter` : `${weekday} in the ${ordinal(wk)} Week of Easter`;
    }
  } else {
    season = 'Season after Pentecost';
    const trinity = addDays(pentecost, 7);
    if (d.getTime() === trinity.getTime()) {
      fallbackTitle = 'Trinity Sunday';
    } else {
      const proper29 = addDays(advent1Current, -7);
      const currentWeekSunday = addDays(d, -dow);
      const weeksRemaining = Math.round(diffDays(proper29, currentWeekSunday) / 7);
      const properNum = Math.max(1, Math.min(29, 29 - weeksRemaining));
      fallbackTitle = dow === 0 ? `Proper ${properNum}` : `${weekday} after Proper ${properNum}`;
    }
  }

  // Match ACNA 2019 commemorations
  const tempMatches = (commemorationsData.temporale as TemporaleEntry[]).filter(
    (t) => t.days_after_easter === daysAfterEaster
  );
  const sancMatches = (commemorationsData.sanctorale as SanctoraleEntry[]).filter(
    (s) => s.month === month && s.day === dom
  );

  // Also check Advent Sundays from advent1Prev if Jan 1..5? No, those are Christmastide.
  void advent1Prev;

  const allCandidates: Array<{ name: string; rank: string | null; precedence: number }> = [
    ...tempMatches.map((t) => ({
      name: t.name,
      rank: t.rank,
      precedence: t.precedence ?? 99,
    })),
    ...sancMatches.map((s) => ({
      name: s.name,
      rank: s.rank,
      precedence: s.precedence ?? 99,
    })),
  ].sort((a, b) => a.precedence - b.precedence);

  const primary = allCandidates[0];
  const isMajorObservance = primary && primary.precedence <= 7;
  const displayTitle = isMajorObservance ? primary.name : fallbackTitle;
  const secondary = (isMajorObservance ? allCandidates.slice(1) : allCandidates)
    .map((c) => c.name)
    .filter((name, idx, arr) => arr.indexOf(name) === idx);

  return {
    season,
    title: displayTitle,
    rankLabel: isMajorObservance ? primary.rank : null,
    commemorations: secondary,
    daysAfterEaster,
  };
}

function ordinal(n: number): string {
  const words = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth'];
  if (n >= 1 && n <= words.length) return words[n - 1];
  return `${n}th`;
}

export function resolveDayForDate(dateStr: string): ResolvedDayResponse {
  const d = parseIsoDate(dateStr);
  const month = d.getUTCMonth() + 1;
  const dom = d.getUTCDate();

  const lit = getLiturgicalContext(d);
  const stdRow =
    (dailyData as Raw2019Day[]).find((r) => r.month === month && r.day === dom) ||
    (dailyData as Raw2019Day[])[0];

  const movableHolyDay = (holyDaysData as Raw2019HolyDay[]).find(
    (h) => h.days_after_easter !== null && h.days_after_easter === lit.daysAfterEaster
  );

  if (movableHolyDay) {
    const hdReadings = combineAndGroup2019Readings(movableHolyDay);
    const stdReadings = combineAndGroup2019Readings(stdRow);
    return {
      date: formatIsoDate(d),
      bcpEdition: '2019',
      season: lit.season,
      title: movableHolyDay.title,
      rankLabel: movableHolyDay.rank || lit.rankLabel,
      commemorations: lit.commemorations,
      hasAbbreviated: hdReadings.hasAbbreviated,
      grouped: hdReadings.grouped,
      groupedAbbreviated: hdReadings.groupedAbbreviated,
      alternateCycleOption: {
        label: `${MONTH_NAMES[month - 1]} ${dom} Calendar Cycle`,
        title: `${MONTH_NAMES[month - 1]} ${dom}`,
        grouped: stdReadings.grouped,
        groupedAbbreviated: stdReadings.groupedAbbreviated,
        hasAbbreviated: stdReadings.hasAbbreviated,
      },
    };
  }

  const stdReadings = combineAndGroup2019Readings(stdRow);
  return {
    date: formatIsoDate(d),
    bcpEdition: '2019',
    season: lit.season,
    title: lit.title,
    rankLabel: lit.rankLabel,
    commemorations: lit.commemorations,
    hasAbbreviated: stdReadings.hasAbbreviated,
    grouped: stdReadings.grouped,
    groupedAbbreviated: stdReadings.groupedAbbreviated,
    alternateCycleOption: null,
  };
}

export function getCollectionEntries(collection: CollectionName): BrowseEntry[] {
  const sancList = commemorationsData.sanctorale as SanctoraleEntry[];
  const dailyRows = dailyData as Raw2019Day[];

  if (collection === 'daily') {
    return dailyRows.map((row, index) => {
      const readings = combineAndGroup2019Readings(row);
      const monthName = MONTH_NAMES[row.month - 1];
      const matches = sancList
        .filter((s) => s.month === row.month && s.day === row.day)
        .sort((a, b) => (a.precedence ?? 99) - (b.precedence ?? 99));
      const topFeast = matches[0];
      const dateTitle = `${monthName} ${row.day}`;

      return {
        collection: 'daily',
        index,
        month: row.month,
        day: row.day,
        monthName,
        rankLabel: topFeast?.rank || null,
        title: topFeast && (topFeast.precedence ?? 99) <= 4 ? `${dateTitle} — ${topFeast.name}` : dateTitle,
        subtitle: topFeast ? `${dateTitle} · ${topFeast.name}` : `${monthName} ${row.day}`,
        hasAbbreviated: readings.hasAbbreviated,
        grouped: readings.grouped,
        groupedAbbreviated: readings.groupedAbbreviated,
      };
    });
  }

  // Holy Days: 7 Movable Holy Days + all Fixed Principal Feasts / Red-Letter Holy Days (precedence <= 4)
  const movableEntries: BrowseEntry[] = (holyDaysData as Raw2019HolyDay[])
    .sort((a, b) => (a.days_after_easter ?? 0) - (b.days_after_easter ?? 0))
    .map((hd, idx) => {
      const readings = combineAndGroup2019Readings(hd);
      return {
        collection: 'holyDays',
        index: idx,
        month: null,
        day: null,
        monthName: null,
        rankLabel: hd.rank || 'Holy Day',
        title: hd.title,
        subtitle: `Movable Feast · ${hd.rank || 'Holy Day'}`,
        hasAbbreviated: readings.hasAbbreviated,
        grouped: readings.grouped,
        groupedAbbreviated: readings.groupedAbbreviated,
      };
    });

  const fixedHolyDays = sancList.filter((s) => (s.precedence ?? 99) <= 4);
  const fixedEntries: BrowseEntry[] = fixedHolyDays.map((s, idx) => {
    const row = dailyRows.find((r) => r.month === s.month && r.day === s.day) || dailyRows[0];
    const readings = combineAndGroup2019Readings(row);
    const monthName = MONTH_NAMES[s.month - 1];
    return {
      collection: 'holyDays',
      index: movableEntries.length + idx,
      month: s.month,
      day: s.day,
      monthName,
      rankLabel: s.rank || 'Holy Day',
      title: s.name,
      subtitle: `${monthName} ${s.day} · ${s.rank || 'Holy Day'}`,
      hasAbbreviated: readings.hasAbbreviated,
      grouped: readings.grouped,
      groupedAbbreviated: readings.groupedAbbreviated,
    };
  });

  return [...movableEntries, ...fixedEntries];
}

import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, ArrowRight, X } from 'lucide-react';
import {
  BrowseEntry,
  GroupedLessons,
  MonthCalendarResponse,
  ResolvedDayResponse,
} from '../types';
import {
  getLectionaryBrowseOffline,
  getLectionaryMonthOffline,
} from '../lib/offlineApi';

interface LectionaryCalendarProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onSelectEntry: (entry: BrowseEntry) => void;
}

const MONTHS = [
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

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseYearMonth(isoDate: string): { year: number; month: number } {
  const m = isoDate.match(/^(\d{4})-(\d{2})-\d{2}$/);
  if (m) {
    return { year: Number(m[1]), month: Number(m[2]) };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function compactGroupLines(grouped: GroupedLessons): Array<{ tag: string; text: string }> {
  const lines: Array<{ tag: string; text: string }> = [];
  if (grouped.apocrypha.length > 0) {
    lines.push({
      tag: 'Apoc',
      text: grouped.apocrypha.map((l) => l.citation).join(', '),
    });
  }
  if (grouped.newTestament.length > 0) {
    lines.push({
      tag: 'NT',
      text: grouped.newTestament.map((l) => l.citation).join(', '),
    });
  }
  if (grouped.oldTestament.length > 0) {
    lines.push({
      tag: 'OT',
      text: grouped.oldTestament.map((l) => l.citation).join(', '),
    });
  }
  if (grouped.gospel.length > 0) {
    lines.push({
      tag: 'Gosp',
      text: grouped.gospel.map((l) => l.citation).join(', '),
    });
  }
  return lines;
}

export function LectionaryCalendar({
  selectedDate,
  onSelectDate,
  onSelectEntry,
}: LectionaryCalendarProps) {
  const initialYM = parseYearMonth(selectedDate);
  const [year, setYear] = useState<number>(initialYM.year);
  const [month, setMonth] = useState<number>(initialYM.month);
  const [monthData, setMonthData] = useState<MonthCalendarResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Mobile tapped day inside month grid
  const [mobileFocusIso, setMobileFocusIso] = useState<string>(selectedDate);

  // Optional search across all 366 days
  const [searchQuery, setSearchQuery] = useState('');
  const [allEntries, setAllEntries] = useState<BrowseEntry[] | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);

  const todayIso = getTodayIso();

  useEffect(() => {
    setError(null);
    try {
      const data = getLectionaryMonthOffline(year, month);
      setMonthData(data);
      const hasFocused = data.days.some((d) => d.date === mobileFocusIso);
      if (!hasFocused && data.days.length > 0) {
        const todayInMonth = data.days.find((d) => d.date === todayIso);
        setMobileFocusIso(todayInMonth ? todayInMonth.date : data.days[0].date);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load calendar month.');
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  // Lazy-load 366 daily entries only when user searches
  useEffect(() => {
    if (!searchQuery.trim() || allEntries !== null) return;
    setSearchLoading(true);
    try {
      const data = getLectionaryBrowseOffline('daily');
      setAllEntries(data.entries);
    } finally {
      setSearchLoading(false);
    }
  }, [searchQuery, allEntries]);

  const stepMonth = (delta: number) => {
    const d = new Date(Date.UTC(year, month - 1 + delta, 1));
    setYear(d.getUTCFullYear());
    setMonth(d.getUTCMonth() + 1);
  };

  const jumpToCurrentMonth = () => {
    const ym = parseYearMonth(todayIso);
    setYear(ym.year);
    setMonth(ym.month);
    setMobileFocusIso(todayIso);
  };

  const seasonsInMonth = useMemo(() => {
    if (!monthData) return [];
    const set = new Set<string>();
    for (const d of monthData.days) {
      set.add(d.season);
    }
    return Array.from(set);
  }, [monthData]);

  const gridCells = useMemo(() => {
    if (!monthData) return [];
    const leadingBlanks = Array.from({ length: monthData.firstWeekday }, () => null);
    const totalCells = leadingBlanks.length + monthData.days.length;
    const trailingCount = (7 - (totalCells % 7)) % 7;
    const trailingBlanks = Array.from({ length: trailingCount }, () => null);
    return [...leadingBlanks, ...monthData.days, ...trailingBlanks] as Array<ResolvedDayResponse | null>;
  }, [monthData]);

  const mobileFocusedDay = useMemo(() => {
    if (!monthData) return null;
    return monthData.days.find((d) => d.date === mobileFocusIso) || monthData.days[0] || null;
  }, [monthData, mobileFocusIso]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !allEntries) return [];
    return allEntries.filter((entry) => {
      const citations = [
        ...entry.grouped.oldTestament,
        ...entry.grouped.apocrypha,
        ...entry.grouped.newTestament,
        ...entry.grouped.gospel,
      ]
        .map((c) => `${c.citation} ${c.bookName}`)
        .join(' ')
        .toLowerCase();
      return `${entry.title} ${entry.subtitle} ${citations}`.toLowerCase().includes(q);
    });
  }, [searchQuery, allEntries]);

  const isSearching = searchQuery.trim().length > 0;
  const currentYM = parseYearMonth(todayIso);
  const isCurrentMonth = year === currentYM.year && month === currentYM.month;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <header className="space-y-3">
        <p className="text-xs font-medium tracking-widest uppercase text-[#6f5c49] dark:text-stone-400">
          2019 Book of Common Prayer · Lectionary Calendar
        </p>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#2c2117] dark:text-stone-100 text-balance">
            {isSearching ? 'Search Daily Lectionary' : `${MONTHS[month - 1]} ${year}`}
          </h1>
          {!isSearching && seasonsInMonth.length > 0 && (
            <p className="text-xs sm:text-sm text-[#6f5c49] dark:text-stone-400">
              {seasonsInMonth.join(' · ')}
            </p>
          )}
        </div>
        <p className="text-sm text-[#5e4c3a] dark:text-stone-400 max-w-2xl">
          Daily lessons organized by Scripture type (Apocrypha, New Testament, Old Testament, Gospel) with Psalms omitted. Select any day to read in the CSB and NRSVUE.
        </p>
      </header>

      {/* Toolbar: Month/Year Navigation + Search */}
      <section className="py-3.5 border-y border-[#d8c9a8] dark:border-stone-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center border border-[#d8c9a8] dark:border-stone-800 rounded-md overflow-hidden flex-1 sm:flex-initial">
            <button
              type="button"
              onClick={() => stepMonth(-1)}
              aria-label="Previous month"
              className="px-3 py-2 min-h-[44px] sm:min-h-[40px] min-w-[44px] sm:min-w-[40px] flex items-center justify-center text-[#3f3021] dark:text-stone-300 hover:bg-[#e8dcc0]/70 dark:hover:bg-stone-800 transition-colors shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <select
              aria-label="Select month"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="flex-1 sm:flex-initial min-w-0 px-2.5 py-2 min-h-[44px] sm:min-h-[40px] text-base sm:text-sm font-medium bg-transparent text-[#2c2117] dark:text-stone-100 border-l border-[#d8c9a8] dark:border-stone-800 focus:outline-none"
            >
              {MONTHS.map((m, idx) => (
                <option key={m} value={idx + 1} className="bg-[#faf4e4] dark:bg-[#1c1917]">
                  {m}
                </option>
              ))}
            </select>

            <select
              aria-label="Select year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="px-2.5 py-2 min-h-[44px] sm:min-h-[40px] text-base sm:text-sm font-medium bg-transparent text-[#2c2117] dark:text-stone-100 border-x border-[#d8c9a8] dark:border-stone-800 tabular-nums focus:outline-none shrink-0"
            >
              {Array.from({ length: 11 }, (_, i) => currentYM.year - 3 + i).map((yr) => (
                <option key={yr} value={yr} className="bg-[#faf4e4] dark:bg-[#1c1917]">
                  {yr}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => stepMonth(1)}
              aria-label="Next month"
              className="px-3 py-2 min-h-[44px] sm:min-h-[40px] min-w-[44px] sm:min-w-[40px] flex items-center justify-center text-[#3f3021] dark:text-stone-300 hover:bg-[#e8dcc0]/70 dark:hover:bg-stone-800 transition-colors shrink-0"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={jumpToCurrentMonth}
            disabled={isCurrentMonth && !isSearching}
            className={`px-3 py-2 min-h-[44px] sm:min-h-[40px] text-xs font-medium rounded-md border border-[#d8c9a8] dark:border-stone-800 whitespace-nowrap shrink-0 transition-colors ${
              isCurrentMonth && !isSearching
                ? 'text-[#9d8b75] dark:text-stone-500 cursor-default'
                : 'text-[#2c2117] dark:text-stone-200 hover:bg-[#e8dcc0]/70 dark:hover:bg-stone-800'
            }`}
          >
            This Month
          </button>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="w-4 h-4 text-[#78634e] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search book, feast, or date..."
            aria-label="Search lectionary calendar"
            className="w-full pl-9 pr-9 py-2 min-h-[44px] sm:min-h-[40px] text-base sm:text-sm rounded-md border border-[#cbb994] dark:border-stone-700 bg-[#faf4e4] dark:bg-[#1c1917] text-[#2c2117] dark:text-stone-100 placeholder:text-[#8a755e] focus:outline-none focus:ring-2 focus:ring-[#8c2f10]"
          />
          {isSearching && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#78634e] hover:text-[#2c2117] dark:hover:text-stone-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* Search Results Mode */}
      {isSearching ? (
        <section className="space-y-4">
          <div className="text-xs text-[#6f5c49] dark:text-stone-400 tabular-nums">
            {searchLoading
              ? 'Searching lectionary...'
              : `${searchResults.length} matching days across the annual cycle`}
          </div>

          {!searchLoading && searchResults.length === 0 && (
            <div className="py-12 text-center text-sm text-[#5e4c3a] dark:text-stone-400">
              No calendar days matched "{searchQuery}".
            </div>
          )}

          {!searchLoading && searchResults.length > 0 && (
            <div className="divide-y divide-[#d8c9a8] dark:divide-stone-800 border-y border-[#d8c9a8] dark:border-stone-800">
              {searchResults.map((entry) => {
                const lines = compactGroupLines(entry.grouped);
                return (
                  <button
                    key={entry.index}
                    type="button"
                    onClick={() => onSelectEntry(entry)}
                    className="w-full text-left py-4 px-2 sm:px-3 hover:bg-[#e8dcc0]/55 dark:hover:bg-stone-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs text-[#6f5c49] dark:text-stone-400">
                        {[entry.subtitle, entry.rankLabel].filter(Boolean).join(' · ')}
                      </div>
                      <div className="font-editorial text-lg font-semibold text-[#2c2117] dark:text-stone-100 group-hover:text-[#8c2f10] dark:group-hover:text-[#e07a5f]">
                        {entry.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5e4c3a] dark:text-stone-400">
                        {lines.map((l) => (
                          <span key={l.tag}>
                            <strong className="font-medium text-[#2c2117] dark:text-stone-200">
                              {l.tag}:
                            </strong>{' '}
                            {l.text}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6f5c49] dark:text-stone-400 group-hover:text-[#8c2f10] dark:group-hover:text-[#e07a5f] whitespace-nowrap shrink-0">
                      <span>Read</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <>
          {loading && (
            <div className="h-[520px] rounded-md border border-[#d8c9a8] dark:border-stone-800 bg-[#e8dcc0]/50 dark:bg-stone-800/30 animate-pulse" />
          )}

          {!loading && error && (
            <div className="p-6 rounded-md border border-[#cbb994] dark:border-stone-700 text-sm text-[#3f3021] dark:text-stone-300">
              {error}
            </div>
          )}

          {!loading && !error && monthData && (
            <>
              {/* Desktop 7-Column Broadsheet Calendar Grid */}
              <section aria-label={`${MONTHS[month - 1]} ${year} calendar`} className="hidden md:block">
                <div className="grid grid-cols-7 border-t border-l border-[#d8c9a8] dark:border-stone-800">
                  {SHORT_WEEKDAYS.map((wd) => (
                    <div
                      key={wd}
                      className="py-2.5 px-3 text-xs font-semibold uppercase tracking-widest text-[#6f5c49] dark:text-stone-400 border-r border-b border-[#d8c9a8] dark:border-stone-800 bg-[#ebe0c5] dark:bg-stone-900/50"
                    >
                      {wd}
                    </div>
                  ))}

                  {gridCells.map((dayObj, idx) => {
                    if (!dayObj) {
                      return (
                        <div
                          key={`blank-${idx}`}
                          aria-hidden="true"
                          className="min-h-[144px] border-r border-b border-[#d8c9a8] dark:border-stone-800 bg-[#ede2c8]/55 dark:bg-stone-900/20"
                        />
                      );
                    }

                    const dayNum = Number(dayObj.date.split('-')[2]);
                    const dow = idx % 7;
                    const isToday = dayObj.date === todayIso;
                    const isSelected = dayObj.date === selectedDate;
                    const isMajorFeast =
                      dayObj.rankLabel === 'Principal Feast' ||
                      dayObj.rankLabel === 'Privileged Observance' ||
                      dayObj.rankLabel === 'Holy Day';
                    const isSunday = dow === 0;
                    const lessonLines = compactGroupLines(dayObj.grouped);

                    return (
                      <button
                        key={dayObj.date}
                        type="button"
                        onClick={() => onSelectDate(dayObj.date)}
                        className={`min-h-[148px] p-2.5 text-left flex flex-col justify-between gap-2 border-r border-b border-[#d8c9a8] dark:border-stone-800 transition-colors group focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#8c2f10] ${
                          isToday
                            ? 'bg-[#8c2f10]/[0.08] dark:bg-[#e07a5f]/[0.09]'
                            : isSelected
                            ? 'bg-[#e8dcc0]/80 dark:bg-stone-800/55'
                            : 'hover:bg-[#faf4e4]/80 dark:hover:bg-stone-900/60'
                        }`}
                      >
                        <div className="space-y-1 w-full">
                          <div className="flex items-baseline justify-between gap-1">
                            <span
                              className={`text-sm font-semibold tabular-nums ${
                                isToday || isMajorFeast
                                  ? 'text-[#8c2f10] dark:text-[#e07a5f]'
                                  : isSunday
                                  ? 'text-[#2c2117] dark:text-stone-100'
                                  : 'text-[#3f3021] dark:text-stone-300'
                              }`}
                            >
                              {dayNum}
                            </span>
                            {isToday ? (
                              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8c2f10] dark:text-[#e07a5f]">
                                Today
                              </span>
                            ) : isMajorFeast ? (
                              <span className="text-[10px] font-medium text-[#8c2f10] dark:text-[#e07a5f] truncate max-w-[95px]">
                                {dayObj.rankLabel === 'Principal Feast' ? 'Feast' : 'Holy Day'}
                              </span>
                            ) : null}
                          </div>

                          {(isMajorFeast || isSunday) && (
                            <div className="font-editorial text-xs font-semibold leading-tight text-[#2c2117] dark:text-stone-100 line-clamp-2">
                              {dayObj.title}
                            </div>
                          )}
                        </div>

                        <div className="space-y-0.5 w-full pt-1">
                          {lessonLines.map((line) => (
                            <div
                              key={line.tag}
                              className="text-[11px] leading-snug text-[#5e4c3a] dark:text-stone-400 truncate"
                              title={`${line.tag}: ${line.text}`}
                            >
                              <span className="font-medium text-[#2c2117] dark:text-stone-200 mr-1">
                                {line.tag}
                              </span>
                              <span>{line.text}</span>
                            </div>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Mobile Compact Month Grid + Selected Day Detail Card */}
              <section className="md:hidden space-y-6">
                <div className="grid grid-cols-7 border-t border-l border-[#d8c9a8] dark:border-stone-800">
                  {SHORT_WEEKDAYS.map((wd) => (
                    <div
                      key={wd}
                      className="py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-[#6f5c49] dark:text-stone-400 border-r border-b border-[#d8c9a8] dark:border-stone-800 bg-[#ebe0c5] dark:bg-stone-900/50"
                    >
                      {wd.slice(0, 1)}
                    </div>
                  ))}

                  {gridCells.map((dayObj, idx) => {
                    if (!dayObj) {
                      return (
                        <div
                          key={`m-blank-${idx}`}
                          aria-hidden="true"
                          className="min-h-[48px] border-r border-b border-[#d8c9a8] dark:border-stone-800 bg-[#ede2c8]/55 dark:bg-stone-900/20"
                        />
                      );
                    }

                    const dayNum = Number(dayObj.date.split('-')[2]);
                    const isFocused = dayObj.date === mobileFocusIso;
                    const isToday = dayObj.date === todayIso;
                    const isMajorFeast =
                      dayObj.rankLabel === 'Principal Feast' ||
                      dayObj.rankLabel === 'Privileged Observance' ||
                      dayObj.rankLabel === 'Holy Day';

                    return (
                      <button
                        key={dayObj.date}
                        type="button"
                        onClick={() => setMobileFocusIso(dayObj.date)}
                        className={`min-h-[48px] flex flex-col items-center justify-center border-r border-b border-[#d8c9a8] dark:border-stone-800 transition-colors ${
                          isFocused
                            ? 'bg-[#3a2a1d] dark:bg-stone-100 text-[#faf4e4] dark:text-stone-900'
                            : isToday
                            ? 'bg-[#8c2f10]/12 dark:bg-[#e07a5f]/15 text-[#8c2f10] dark:text-[#e07a5f]'
                            : 'text-[#2c2117] dark:text-stone-200'
                        }`}
                      >
                        <span className="text-sm font-medium tabular-nums">{dayNum}</span>
                        {isMajorFeast && (
                          <span
                            className={`text-[9px] leading-none mt-0.5 ${
                              isFocused
                                ? 'text-[#d8c9a8] dark:text-stone-600'
                                : 'text-[#8c2f10] dark:text-[#e07a5f]'
                            }`}
                          >
                            Feast
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {mobileFocusedDay && (
                  <div className="p-5 rounded-md border border-[#d8c9a8] dark:border-stone-800 bg-[#faf4e4]/60 dark:bg-transparent space-y-4">
                    <div className="space-y-1">
                      <div className="text-xs uppercase tracking-widest text-[#6f5c49] dark:text-stone-400">
                        {[mobileFocusedDay.season, mobileFocusedDay.rankLabel]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                      <h2 className="font-editorial text-2xl font-semibold text-[#2c2117] dark:text-stone-100">
                        {mobileFocusedDay.title}
                      </h2>
                      <div className="text-xs text-[#6f5c49] dark:text-stone-400 tabular-nums">
                        {mobileFocusedDay.date}
                      </div>
                    </div>

                    <dl className="space-y-2 border-t border-[#d8c9a8] dark:border-stone-800 pt-3">
                      {compactGroupLines(mobileFocusedDay.grouped).map((l) => (
                        <div key={l.tag} className="flex items-baseline gap-2 text-sm">
                          <dt className="w-12 shrink-0 text-xs font-semibold uppercase text-[#6f5c49] dark:text-stone-400">
                            {l.tag}
                          </dt>
                          <dd className="font-editorial text-[#2c2117] dark:text-stone-100">
                            {l.text}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <button
                      type="button"
                      onClick={() => onSelectDate(mobileFocusedDay.date)}
                      className="w-full py-2.5 min-h-[44px] px-4 text-sm font-medium rounded-md bg-[#3a2a1d] dark:bg-stone-100 text-[#faf4e4] dark:text-stone-900 flex items-center justify-center gap-2"
                    >
                      <span>Open Full Lessons</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </section>
            </>
          )}
        </>
      )}
    </main>
  );
}

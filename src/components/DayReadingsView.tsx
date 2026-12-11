import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  ArrowLeft,
} from 'lucide-react';
import {
  BrowseEntry,
  GroupedLessons,
  LessonType,
  ResolvedDayResponse,
  ScripturePassageResponse,
  TextSize,
} from '../types';
import { PassageReader } from './PassageReader';
import { CurvedTick, SectionIcon } from './SectionIcons';
import {
  getLectionaryDayOffline,
  getScriptureBatchOffline,
} from '../lib/offlineApi';

interface DayReadingsViewProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  browsedEntry: BrowseEntry | null;
  onClearBrowsedEntry: () => void;
  textSize: TextSize;
  showVerseNumbers: boolean;
}

type TypeFilter = LessonType;

const TYPE_ORDER: { key: LessonType; label: string; shortLabel: string }[] = [
  { key: 'apocrypha', label: 'Apocrypha', shortLabel: 'Apocrypha' },
  { key: 'newTestament', label: 'New Testament', shortLabel: 'New Testament' },
  { key: 'oldTestament', label: 'Old Testament', shortLabel: 'Old Testament' },
  { key: 'gospel', label: 'Gospel', shortLabel: 'Gospel' },
];

function formatHumanDate(isoDate: string): string {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoDate;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoDate;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + deltaDays));
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${mo}-${day}`;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function DayReadingsView({
  selectedDate,
  onSelectDate,
  browsedEntry,
  onClearBrowsedEntry,
  textSize,
  showVerseNumbers,
}: DayReadingsViewProps) {
  const [dayData, setDayData] = useState<ResolvedDayResponse | null>(null);
  const [dayLoading, setDayLoading] = useState(false);
  const [dayError, setDayError] = useState<string | null>(null);

  const [useCalendarCycle, setUseCalendarCycle] = useState(false);
  const [typeFilter, setTypeFilter] = useState<TypeFilter | null>(null);
  const [useAbbreviated, setUseAbbreviated] = useState(false);
  const [copied, setCopied] = useState(false);

  const [passages, setPassages] = useState<Record<string, ScripturePassageResponse>>({});
  const [passageErrors, setPassageErrors] = useState<Record<string, string>>({});
  const [passagesLoading, setPassagesLoading] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  const [readMap, setReadMap] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('daily-lessons-read-v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed as Record<string, boolean>;
      }
    } catch {
      // Storage unavailable
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem('daily-lessons-read-v1', JSON.stringify(readMap));
    } catch {
      // Storage unavailable
    }
  }, [readMap]);

  const readingScopeKey = browsedEntry
    ? `browse:${browsedEntry.collection}:${browsedEntry.index}`
    : `date:${selectedDate}:${useCalendarCycle ? 'cal' : 'holy'}`;

  const getLessonReadKey = (sectionKey: LessonType, itemIdx: number) =>
    `${readingScopeKey}::${sectionKey}::${itemIdx}`;

  const toggleLessonRead = (sectionKey: LessonType, itemIdx: number) => {
    const key = getLessonReadKey(sectionKey, itemIdx);
    setReadMap((prev) => {
      const next = { ...prev };
      if (next[key]) {
        delete next[key];
      } else {
        next[key] = true;
      }
      return next;
    });
  };

  useEffect(() => {
    if (browsedEntry) return;
    setDayError(null);
    setUseCalendarCycle(false);
    try {
      const data = getLectionaryDayOffline(selectedDate);
      setDayData(data);
    } catch (err) {
      setDayError(err instanceof Error ? err.message : 'Unable to load lectionary day.');
    } finally {
      setDayLoading(false);
    }
  }, [selectedDate, browsedEntry]);

  const activeContext = useMemo(() => {
    if (browsedEntry) {
      return {
        title: browsedEntry.title,
        metaLine: ['2019 Book of Common Prayer', browsedEntry.rankLabel, browsedEntry.subtitle]
          .filter(Boolean)
          .join(' · '),
        dateLine: '2019 Book of Common Prayer Lectionary',
        commemorations: [] as string[],
        hasAbbreviated: browsedEntry.hasAbbreviated,
        grouped: browsedEntry.grouped,
        groupedAbbreviated: browsedEntry.groupedAbbreviated,
        alternateCycleOption: null,
      };
    }

    if (!dayData) return null;

    const usingAltCycle = useCalendarCycle && dayData.alternateCycleOption;
    const activeGrouped = usingAltCycle
      ? dayData.alternateCycleOption!.grouped
      : dayData.grouped;
    const activeAbbr = usingAltCycle
      ? dayData.alternateCycleOption!.groupedAbbreviated
      : dayData.groupedAbbreviated;
    const hasAbbr = usingAltCycle
      ? dayData.alternateCycleOption!.hasAbbreviated
      : dayData.hasAbbreviated;

    const metaParts = ['2019 Book of Common Prayer', dayData.season, dayData.rankLabel].filter(Boolean);

    return {
      title: usingAltCycle ? `${dayData.title} (${dayData.alternateCycleOption!.title})` : dayData.title,
      metaLine: metaParts.join(' · '),
      dateLine: formatHumanDate(dayData.date),
      commemorations: dayData.commemorations,
      hasAbbreviated: hasAbbr,
      grouped: activeGrouped,
      groupedAbbreviated: activeAbbr,
      alternateCycleOption: dayData.alternateCycleOption,
    };
  }, [browsedEntry, dayData, useCalendarCycle]);

  const activeGroups = useMemo<GroupedLessons | null>(() => {
    if (!activeContext) return null;
    if (useAbbreviated && activeContext.hasAbbreviated) {
      return activeContext.groupedAbbreviated;
    }
    return activeContext.grouped;
  }, [activeContext, useAbbreviated]);

  const allCitations = useMemo(() => {
    if (!activeGroups) return [];
    return TYPE_ORDER.flatMap((t) => activeGroups[t.key].map((l) => l.citation));
  }, [activeGroups]);

  const firstSectionKey = useMemo<TypeFilter | null>(() => {
    if (!activeGroups) return null;
    return TYPE_ORDER.find((t) => activeGroups[t.key].length > 0)?.key ?? null;
  }, [activeGroups]);

  const currentTypeFilter: TypeFilter | null = typeFilter ?? firstSectionKey;

  useEffect(() => {
    if (!activeGroups || typeFilter === null) return;
    if (activeGroups[typeFilter].length === 0) {
      setTypeFilter(null);
    }
  }, [activeGroups, typeFilter]);

  useEffect(() => {
    if (allCitations.length === 0) return;
    let cancelled = false;
    setPassagesLoading(true);
    setPassageErrors({});

    getScriptureBatchOffline(allCitations, true)
      .then((passageMap) => {
        if (cancelled) return;
        const okMap: Record<string, ScripturePassageResponse> = {};
        const errMap: Record<string, string> = {};
        for (const [ref, val] of Object.entries(passageMap)) {
          if ('error' in val) {
            errMap[ref] = val.error;
          } else {
            okMap[ref] = val;
          }
        }
        setPassages(okMap);
        setPassageErrors(errMap);
        setPassagesLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Unable to fetch scripture text.';
        const errMap: Record<string, string> = {};
        for (const ref of allCitations) {
          errMap[ref] = msg;
        }
        setPassageErrors(errMap);
        setPassagesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [allCitations.join('|'), retryToken]);

  const orderedSections = useMemo(() => {
    if (!activeGroups) return [];
    return TYPE_ORDER.filter((t) => activeGroups[t.key].length > 0).map((t, index) => ({
      ...t,
      lessonTitle: `Lesson ${index + 1}`,
    }));
  }, [activeGroups]);

  const visibleSections = useMemo(() => {
    if (!currentTypeFilter) return orderedSections;
    return orderedSections.filter((s) => s.key === currentTypeFilter);
  }, [orderedSections, currentTypeFilter]);

  const handleCopyCitations = async () => {
    if (!activeContext || !activeGroups) return;
    const lines: string[] = [activeContext.title, activeContext.dateLine, ''];
    for (const s of orderedSections) {
      const list = activeGroups[s.key];
      if (list.length > 0) {
        lines.push(`${s.label}: ${list.map((l) => l.citation).join('; ')}`);
      }
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  if (dayLoading && !activeContext) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <div className="h-4 w-64 bg-[#e8dcc0] dark:bg-stone-800 rounded animate-pulse" />
        <div className="h-12 w-3/4 bg-[#e8dcc0] dark:bg-stone-800 rounded animate-pulse" />
        <div className="h-px bg-[#d8c9a8] dark:bg-stone-800" />
        <div className="h-48 w-full bg-[#e8dcc0]/60 dark:bg-stone-800/40 rounded animate-pulse" />
      </div>
    );
  }

  if (dayError && !activeContext) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-editorial text-3xl font-semibold text-[#2c2117] dark:text-stone-100">
          Unable to Load Daily Lessons
        </h1>
        <p className="text-sm text-[#5e4c3a] dark:text-stone-400">{dayError}</p>
        <button
          type="button"
          onClick={() => onSelectDate(getTodayIso())}
          className="px-4 py-2 text-sm font-medium rounded-md bg-[#3a2a1d] dark:bg-stone-100 text-[#faf4e4] dark:text-stone-900"
        >
          Return to Today
        </button>
      </div>
    );
  }

  if (!activeContext || !activeGroups) return null;

  const isToday = !browsedEntry && selectedDate === getTodayIso();

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
      {/* Editorial Day Header */}
      <section className="space-y-3 sm:space-y-4 pb-6 sm:pb-8">
        {browsedEntry && (
          <div className="mb-2">
            <button
              type="button"
              onClick={onClearBrowsedEntry}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8c2f10] dark:text-[#e07a5f] hover:underline min-h-[44px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to today’s calendar ({formatHumanDate(selectedDate)})</span>
            </button>
          </div>
        )}

        <p className="text-[11px] sm:text-xs font-medium tracking-widest uppercase text-[#6f5c49] dark:text-stone-400">
          {activeContext.metaLine}
        </p>

        {!browsedEntry ? (
          <div className="flex items-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={() => onSelectDate(shiftIsoDate(selectedDate, -1))}
              aria-label="Previous day"
              title="Previous day"
              className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 inline-flex items-center justify-center rounded-md border border-[#d8c9a8] dark:border-stone-800 text-[#3f3021] dark:text-stone-300 hover:bg-[#e8dcc0]/70 dark:hover:bg-stone-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <h1 className="font-editorial text-[1.875rem] sm:text-4xl lg:text-[3rem] font-semibold tracking-tight leading-[1.15] text-[#2c2117] dark:text-stone-100 text-balance max-w-4xl min-w-0">
              {activeContext.title}
            </h1>
            <button
              type="button"
              onClick={() => onSelectDate(shiftIsoDate(selectedDate, 1))}
              aria-label="Next day"
              title="Next day"
              className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 inline-flex items-center justify-center rounded-md border border-[#d8c9a8] dark:border-stone-800 text-[#3f3021] dark:text-stone-300 hover:bg-[#e8dcc0]/70 dark:hover:bg-stone-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        ) : (
          <h1 className="font-editorial text-[1.875rem] sm:text-4xl lg:text-[3rem] font-semibold tracking-tight leading-[1.15] text-[#2c2117] dark:text-stone-100 text-balance max-w-4xl">
            {activeContext.title}
          </h1>
        )}

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-xs sm:text-sm text-[#5e4c3a] dark:text-stone-400">
          {!browsedEntry ? (
            <div className="inline-flex flex-wrap items-center gap-2 pl-[2.875rem] sm:pl-[3.5rem]">
              <span className="tabular-nums font-medium text-[#3f3021] dark:text-stone-300">
                {activeContext.dateLine}
              </span>
              {!isToday && (
                <button
                  type="button"
                  onClick={() => onSelectDate(getTodayIso())}
                  className="px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] text-xs font-medium rounded-md border border-[#d8c9a8] dark:border-stone-800 text-[#8c2f10] dark:text-[#e07a5f] hover:bg-[#e8dcc0]/70 dark:hover:bg-stone-800 transition-colors whitespace-nowrap"
                >
                  Today
                </button>
              )}
            </div>
          ) : (
            <span className="tabular-nums">{activeContext.dateLine}</span>
          )}
        </div>

        {activeContext.commemorations.length > 0 && (
          <div
            className={`space-y-1 ${
              !browsedEntry ? 'pl-[2.875rem] sm:pl-[3.5rem]' : ''
            } max-w-4xl`}
          >
            <div className="text-[11px] font-semibold uppercase tracking-widest text-[#6f5c49] dark:text-stone-400">
              Commemoration
            </div>
            {activeContext.commemorations.map((c, i) => (
              <p key={i} className="text-xs sm:text-sm leading-relaxed text-[#5e4c3a] dark:text-stone-400">
                {c}
              </p>
            ))}
          </div>
        )}

        {activeContext.alternateCycleOption && (
          <div className="pt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#6f5c49] dark:text-stone-400 mr-1">
              Movable Feast Propers:
            </span>
            <div className="inline-flex items-center p-1 rounded-lg bg-[#e8dcc0]/80 dark:bg-stone-800/80">
              <button
                type="button"
                onClick={() => setUseCalendarCycle(false)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  !useCalendarCycle
                    ? 'bg-[#faf4e4] dark:bg-[#1c1917] text-[#2c2117] dark:text-stone-100 shadow-xs'
                    : 'text-[#5e4c3a] dark:text-stone-400 hover:text-[#2c2117] dark:hover:text-stone-100'
                }`}
              >
                Holy Day Propers
              </button>
              <button
                type="button"
                onClick={() => setUseCalendarCycle(true)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  useCalendarCycle
                    ? 'bg-[#faf4e4] dark:bg-[#1c1917] text-[#2c2117] dark:text-stone-100 shadow-xs'
                    : 'text-[#5e4c3a] dark:text-stone-400 hover:text-[#2c2117] dark:hover:text-stone-100'
                }`}
              >
                {activeContext.alternateCycleOption.label}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Workspace Toolbar: Type Filter + Reading Toggles */}
      <section
        aria-label="Reading controls"
        className="py-3.5 border-y border-[#d8c9a8] dark:border-stone-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5"
      >
        <div
          role="tablist"
          aria-label="Filter lessons by Scripture type"
          className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#e8dcc0]/80 dark:bg-stone-800/70"
        >
          {orderedSections.map((s) => {
            const count = activeGroups[s.key].length;
            const active = currentTypeFilter === s.key;
            const sectionDone = activeGroups[s.key].every((_, idx) =>
              Boolean(readMap[getLessonReadKey(s.key, idx)])
            );
            return (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTypeFilter(s.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[36px] sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#faf4e4] dark:bg-[#1c1917] text-[#2c2117] dark:text-stone-100 shadow-xs'
                    : 'text-[#5e4c3a] dark:text-stone-400 hover:text-[#2c2117] dark:hover:text-stone-100'
                }`}
              >
                <span>
                  {s.shortLabel}
                  {count > 1 ? ` (${count})` : ''}
                </span>
                <SectionIcon
                  type={s.key}
                  className={`w-[22px] h-[22px] shrink-0 ${
                    active ? 'text-[#8c2f10] dark:text-[#e07a5f]' : 'opacity-75'
                  }`}
                />
                {sectionDone && (
                  <span
                    className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border-[1.5px] border-current bg-current/10 opacity-60 shrink-0"
                    aria-label="Read"
                  >
                    <CurvedTick className="w-2.5 h-2.5" strokeWidth={2.7} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeContext.hasAbbreviated && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setUseAbbreviated((v) => !v)}
              aria-pressed={useAbbreviated}
              title="Toggle 2019 BCP shortened first lessons"
              className={`px-3 py-2 min-h-[44px] sm:min-h-[40px] text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                useAbbreviated
                  ? 'border-[#8c2f10] dark:border-[#e07a5f] text-[#8c2f10] dark:text-[#e07a5f] bg-[#8c2f10]/8 dark:bg-[#e07a5f]/10'
                  : 'border-[#d8c9a8] dark:border-stone-800 text-[#3f3021] dark:text-stone-300 hover:bg-[#e8dcc0]/70 dark:hover:bg-stone-800'
              }`}
            >
              {useAbbreviated ? 'Shortened' : 'Full'}
            </button>
          </div>
        )}
      </section>

      {/* Main 70/30 Editorial Reading Layout */}
      <div className="pt-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_270px] gap-12 lg:gap-14 items-start">
        <div className="space-y-14 min-w-0">
          {visibleSections.map((section, idx) => {
            const items = activeGroups[section.key];
            const sectionDone =
              items.length > 0 &&
              items.every((_, i) => Boolean(readMap[getLessonReadKey(section.key, i)]));

            return (
              <section
                key={section.key}
                id={`section-${section.key}`}
                className={idx > 0 ? 'pt-10 border-t border-[#d8c9a8] dark:border-stone-800' : ''}
              >
                <div className="mb-8 flex items-end justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-[11px] sm:text-xs font-medium tracking-widest uppercase text-[#6f5c49] dark:text-stone-400">
                      {section.lessonTitle}
                    </div>
                    <h2 className="font-editorial text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[#2c2117] dark:text-stone-100 flex items-center gap-3">
                      <span>{section.label}</span>
                      <SectionIcon
                        type={section.key}
                        className="w-8 h-8 sm:w-9 sm:h-9 text-[#8c2f10] dark:text-[#e07a5f] shrink-0"
                      />
                      {sectionDone && (
                        <span
                          className="inline-flex items-center justify-center w-4 h-4 rounded-full border-[1.75px] border-current bg-current/10 opacity-60 shrink-0"
                          aria-label="Section read"
                        >
                          <CurvedTick className="w-3 h-3" strokeWidth={2.7} />
                        </span>
                      )}
                    </h2>
                  </div>
                  <span className="text-xs text-[#6f5c49] dark:text-stone-400 tabular-nums">
                    {items.length} {items.length === 1 ? 'lesson' : 'lessons'}
                  </span>
                </div>

                <div className="space-y-12">
                  {items.map((lesson, itemIdx) => (
                    <PassageReader
                      key={`${lesson.citation}-${itemIdx}`}
                      lesson={lesson}
                      passage={passages[lesson.citation]}
                      error={passageErrors[lesson.citation]}
                      loading={
                        passagesLoading &&
                        !passages[lesson.citation] &&
                        !passageErrors[lesson.citation]
                      }
                      showVerseNumbers={showVerseNumbers}
                      textSize={textSize}
                      isRead={Boolean(readMap[getLessonReadKey(section.key, itemIdx)])}
                      onToggleRead={() => toggleLessonRead(section.key, itemIdx)}
                      onRetry={() => setRetryToken((t) => t + 1)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Sticky Margin Index Rail */}
        <aside className="lg:sticky lg:top-24 space-y-8 pt-8 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#d8c9a8] dark:border-stone-800 lg:pl-8">
          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-[#6f5c49] dark:text-stone-400">
              Lesson Index
            </h2>
            <dl className="space-y-4">
              {orderedSections.map((s) => {
                const items = activeGroups[s.key];
                return (
                  <div key={s.key} className="space-y-1">
                    <dt className="text-xs font-medium text-[#6f5c49] dark:text-stone-400">
                      <a
                        href={`#section-${s.key}`}
                        onClick={() => {
                          if (currentTypeFilter !== s.key) {
                            setTypeFilter(s.key);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 hover:text-[#8c2f10] dark:hover:text-[#e07a5f] transition-colors"
                      >
                        <span>{s.label}</span>
                        <SectionIcon
                          type={s.key}
                          className="w-5 h-5 text-[#8c2f10] dark:text-[#e07a5f] shrink-0"
                        />
                      </a>
                    </dt>
                    <dd className="space-y-1">
                      {items.map((item, i) => {
                        const itemRead = Boolean(readMap[getLessonReadKey(s.key, i)]);
                        return (
                          <div
                            key={`${item.citation}-${i}`}
                            className="font-editorial text-base font-medium text-[#2c2117] dark:text-stone-100 flex items-center gap-2"
                          >
                            <span>{item.citation}</span>
                            {itemRead && (
                              <span
                                className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border-[1.5px] border-current bg-current/10 opacity-60 shrink-0"
                                aria-label="Read"
                              >
                                <CurvedTick className="w-2.5 h-2.5" strokeWidth={2.7} />
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          <div className="pt-6 border-t border-[#d8c9a8] dark:border-stone-800">
            <button
              type="button"
              onClick={handleCopyCitations}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] text-xs font-medium rounded-md border border-[#cbb994] dark:border-stone-700 text-[#2c2117] dark:text-stone-200 hover:bg-[#e8dcc0]/70 dark:hover:bg-stone-800 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#8c2f10] dark:text-[#e07a5f]" />
                  <span>Citations Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Day’s Citations</span>
                </>
              )}
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}

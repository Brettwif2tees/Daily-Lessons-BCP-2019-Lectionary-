import React, { useEffect, useMemo, useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { BrowseEntry, CollectionName } from '../types';
import { getLectionaryBrowseOffline } from '../lib/offlineApi';

interface LectionaryBrowserProps {
  initialCollection: CollectionName;
  onSelectEntry: (entry: BrowseEntry) => void;
}

const COLLECTION_TABS: { id: CollectionName; label: string }[] = [
  { id: 'daily', label: 'Daily Calendar (Jan–Dec)' },
  { id: 'holyDays', label: 'Holy Days & Feasts' },
];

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

export function LectionaryBrowser({ initialCollection, onSelectEntry }: LectionaryBrowserProps) {
  const [collection, setCollection] = useState<CollectionName>(initialCollection);
  const [entries, setEntries] = useState<BrowseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState<string>('all');

  useEffect(() => {
    setCollection(initialCollection);
    setMonthFilter('all');
  }, [initialCollection]);

  useEffect(() => {
    setError(null);
    setMonthFilter('all');
    try {
      const data = getLectionaryBrowseOffline(collection);
      setEntries(data.entries);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load lectionary entries.');
    } finally {
      setLoading(false);
    }
  }, [collection]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (collection === 'daily' && monthFilter !== 'all' && entry.monthName !== monthFilter) {
        return false;
      }
      if (!q) return true;
      const allCitations = [
        ...entry.grouped.oldTestament,
        ...entry.grouped.apocrypha,
        ...entry.grouped.newTestament,
        ...entry.grouped.gospel,
      ]
        .map((c) => `${c.citation} ${c.bookName}`)
        .join(' ')
        .toLowerCase();

      const haystack = `${entry.title} ${entry.subtitle} ${entry.rankLabel || ''} ${allCitations}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [entries, search, monthFilter, collection]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <header className="space-y-3">
        <p className="text-xs font-medium tracking-widest uppercase text-[#6f5c49] dark:text-stone-400">
          2019 Book of Common Prayer · Daily Office Lectionary
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#2c2117] dark:text-stone-100 text-balance">
          {collection === 'holyDays'
            ? 'Holy Days & Principal Feasts'
            : 'Complete Daily Lectionary (January – December)'}
        </h1>
        <p className="text-sm text-[#5e4c3a] dark:text-stone-400 max-w-2xl">
          Every appointed Scripture lesson from the 2019 BCP Lectionary grouped by reading type in the CSB and NRSVUE. Psalms are omitted.
        </p>
      </header>

      <section className="py-4 border-y border-[#d8c9a8] dark:border-stone-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#e8dcc0]/80 dark:bg-stone-800/70">
          {COLLECTION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCollection(tab.id)}
              className={`px-3 py-2 min-h-[44px] sm:min-h-[36px] sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                collection === tab.id
                  ? 'bg-[#faf4e4] dark:bg-[#1c1917] text-[#2c2117] dark:text-stone-100 shadow-xs'
                  : 'text-[#5e4c3a] dark:text-stone-400 hover:text-[#2c2117] dark:hover:text-stone-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-[#78634e] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search book, feast, or date..."
            aria-label="Search lectionary entries"
            className="w-full pl-9 pr-3 py-2 min-h-[44px] sm:min-h-[40px] text-base sm:text-sm rounded-md border border-[#cbb994] dark:border-stone-700 bg-[#faf4e4] dark:bg-[#1c1917] text-[#2c2117] dark:text-stone-100 placeholder:text-[#8a755e] focus:outline-none focus:ring-2 focus:ring-[#8c2f10]"
          />
        </div>
      </section>

      {collection === 'daily' && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMonthFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              monthFilter === 'all'
                ? 'bg-[#3a2a1d] dark:bg-stone-100 text-[#faf4e4] dark:text-stone-900'
                : 'text-[#5e4c3a] dark:text-stone-400 hover:text-[#2c2117] dark:hover:text-stone-100'
            }`}
          >
            All Months
          </button>
          {MONTHS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMonthFilter(m)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                monthFilter === m
                  ? 'bg-[#3a2a1d] dark:bg-stone-100 text-[#faf4e4] dark:text-stone-900'
                  : 'text-[#5e4c3a] dark:text-stone-400 hover:text-[#2c2117] dark:hover:text-stone-100'
              }`}
            >
              {m.slice(0, 3)}
            </button>
          ))}
        </div>
      )}

      <div className="text-xs text-[#6f5c49] dark:text-stone-400 tabular-nums">
        Showing {filtered.length} of {entries.length} days
      </div>

      {loading && (
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 bg-[#e8dcc0]/70 dark:bg-stone-800/50 rounded animate-pulse" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="p-6 rounded-md border border-[#cbb994] dark:border-stone-700 text-sm text-[#3f3021] dark:text-stone-300">
          {error}
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="py-12 text-center text-sm text-[#5e4c3a] dark:text-stone-400">
          No lectionary days matched your search.
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="divide-y divide-[#d8c9a8] dark:divide-stone-800 border-t border-b border-[#d8c9a8] dark:border-stone-800">
          {filtered.map((entry) => {
            const apoc = entry.grouped.apocrypha.map((l) => l.citation).join(', ');
            const nt = entry.grouped.newTestament.map((l) => l.citation).join(', ');
            const ot = entry.grouped.oldTestament.map((l) => l.citation).join(', ');
            const gospel = entry.grouped.gospel.map((l) => l.citation).join(', ');

            return (
              <button
                key={`${entry.collection}-${entry.index}`}
                type="button"
                onClick={() => onSelectEntry(entry)}
                className="w-full text-left py-4 px-2 sm:px-3 hover:bg-[#e8dcc0]/55 dark:hover:bg-stone-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-[#6f5c49] dark:text-stone-400">
                    {[entry.subtitle, entry.rankLabel].filter(Boolean).join(' · ')}
                  </div>
                  <div className="font-editorial text-lg font-semibold text-[#2c2117] dark:text-stone-100 group-hover:text-[#8c2f10] dark:group-hover:text-[#e07a5f] transition-colors">
                    {entry.title}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5e4c3a] dark:text-stone-400">
                    {apoc && (
                      <span>
                        <strong className="font-medium text-[#2c2117] dark:text-stone-200">Apoc:</strong> {apoc}
                      </span>
                    )}
                    {nt && (
                      <span>
                        <strong className="font-medium text-[#2c2117] dark:text-stone-200">NT:</strong> {nt}
                      </span>
                    )}
                    {ot && (
                      <span>
                        <strong className="font-medium text-[#2c2117] dark:text-stone-200">OT:</strong> {ot}
                      </span>
                    )}
                    {gospel && (
                      <span>
                        <strong className="font-medium text-[#2c2117] dark:text-stone-200">Gospel:</strong> {gospel}
                      </span>
                    )}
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
    </main>
  );
}

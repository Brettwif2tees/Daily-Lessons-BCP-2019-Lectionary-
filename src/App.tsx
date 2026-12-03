import React, { useEffect, useState } from 'react';
import { AppView, BrowseEntry, TextSize, ThemePreference } from './types';
import { TopBar } from './components/TopBar';
import { DayReadingsView } from './components/DayReadingsView';
import { LectionaryBrowser } from './components/LectionaryBrowser';
import { LectionaryCalendar } from './components/LectionaryCalendar';
import { AboutView } from './components/AboutView';

declare global {
  interface Window {
    DailyLessonsNative?: {
      setDarkMode: (isDark: boolean) => void;
    };
  }
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('today');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIso());
  const [browsedEntry, setBrowsedEntry] = useState<BrowseEntry | null>(null);
  const [theme, setTheme] = useState<ThemePreference>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('daily-lessons-theme');
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        return saved;
      }
    }
    return 'system';
  });
  const [textSize, setTextSize] = useState<TextSize>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('daily-lessons-text-size');
      if (saved === 'compact' || saved === 'standard' || saved === 'large') {
        return saved;
      }
    }
    return 'standard';
  });
  const [showVerseNumbers, setShowVerseNumbers] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('daily-lessons-verse-numbers');
      if (saved === 'false') return false;
      if (saved === 'true') return true;
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem('daily-lessons-text-size', textSize);
  }, [textSize]);

  useEffect(() => {
    localStorage.setItem('daily-lessons-verse-numbers', String(showVerseNumbers));
  }, [showVerseNumbers]);

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const isDark =
        theme === 'dark' || (theme === 'system' && mediaQuery.matches);
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute('content', isDark ? '#141210' : '#f4ecd8');
      }
      window.DailyLessonsNative?.setDarkMode(isDark);
    };

    applyTheme();
    localStorage.setItem('daily-lessons-theme', theme);

    if (theme === 'system') {
      mediaQuery.addEventListener('change', applyTheme);
      return () => mediaQuery.removeEventListener('change', applyTheme);
    }
  }, [theme]);

  const handleNavigate = (view: AppView) => {
    if (view === 'today') {
      setBrowsedEntry(null);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectDate = (date: string) => {
    setBrowsedEntry(null);
    setSelectedDate(date);
  };

  const handleSelectEntry = (entry: BrowseEntry) => {
    setBrowsedEntry(entry);
    setActiveView('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4ecd8] dark:bg-[#141210] text-[#2c2117] dark:text-stone-100 transition-colors duration-200">
      <TopBar
        activeView={activeView}
        onNavigate={handleNavigate}
        theme={theme}
        onChangeTheme={setTheme}
        textSize={textSize}
        onChangeTextSize={setTextSize}
        showVerseNumbers={showVerseNumbers}
        onToggleVerseNumbers={() => setShowVerseNumbers((v) => !v)}
      />

      <div className="flex-1">
        {activeView === 'today' && (
          <DayReadingsView
            selectedDate={selectedDate}
            onSelectDate={handleSelectDate}
            browsedEntry={browsedEntry}
            onClearBrowsedEntry={() => setBrowsedEntry(null)}
            textSize={textSize}
            showVerseNumbers={showVerseNumbers}
          />
        )}

        {activeView === 'lectionary' && (
          <LectionaryCalendar
            selectedDate={selectedDate}
            onSelectDate={(date) => {
              handleSelectDate(date);
              handleNavigate('today');
            }}
            onSelectEntry={handleSelectEntry}
          />
        )}

        {activeView === 'holyDays' && (
          <LectionaryBrowser
            initialCollection="holyDays"
            onSelectEntry={handleSelectEntry}
          />
        )}

        {activeView === 'about' && (
          <AboutView onOpenToday={() => handleNavigate('today')} />
        )}
      </div>

      <footer className="mt-12 md:mt-16 border-t border-[#d8c9a8] dark:border-stone-800 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6f5c49] dark:text-stone-400">
          <div>
            Daily Lessons · 2019 Book of Common Prayer Daily Office Lectionary (Psalms omitted)
          </div>
          <div>
            Scripture in the CSB · Apocrypha in the NRSVUE
          </div>
        </div>
      </footer>
    </div>
  );
}

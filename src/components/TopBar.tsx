import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Monitor, Moon, Sun } from 'lucide-react';
import { AppView, TextSize, ThemePreference } from '../types';

function AncientScrollIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6.5 6.5 C5.9 9.5, 6.7 13, 6.1 17.5 H17.5 C17.9 16.3, 17.5 15, 17.8 13.3 L17.1 12.6 L17.9 12 C17.4 11, 18.1 9, 17.5 6.5 Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <g
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.6 4.5h2.4M19 4.5h2.4" />
        <circle cx="2" cy="4.5" r="0.9" fill="currentColor" stroke="none" />
        <circle cx="22" cy="4.5" r="0.9" fill="currentColor" stroke="none" />
        <path
          d="M5 4.5 C5 3.1, 6.2 2.5, 7.5 2.5 H16.5 C17.8 2.5, 19 3.1, 19 4.5 C19 5.9, 17.8 6.5, 16.5 6.5 H7.5 C6.2 6.5, 5 5.9, 5 4.5 Z"
          fill="currentColor"
          fillOpacity="0.22"
        />
        <path d="M7.4 2.6 C6.6 3.2, 6.6 5.8, 7.4 6.4" strokeWidth="1.2" />
        <path d="M6.5 6.5 C5.9 9.5, 6.7 13, 6.1 17.5" />
        <path d="M17.5 6.5 C18.1 9, 17.4 11, 17.9 12 L17.1 12.6 L17.8 13.3 C17.5 15, 17.9 16.3, 17.5 17.5" />
        <path d="M2.6 19.5h2.4M19 19.5h2.4" />
        <circle cx="2" cy="19.5" r="0.9" fill="currentColor" stroke="none" />
        <circle cx="22" cy="19.5" r="0.9" fill="currentColor" stroke="none" />
        <path
          d="M5 19.5 C5 18.1, 6.2 17.5, 7.5 17.5 H16.5 C17.8 17.5, 19 18.1, 19 19.5 C19 20.9, 17.8 21.5, 16.5 21.5 H7.5 C6.2 21.5, 5 20.9, 5 19.5 Z"
          fill="currentColor"
          fillOpacity="0.22"
        />
        <path d="M16.6 17.6 C17.4 18.2, 17.4 20.8, 16.6 21.4" strokeWidth="1.2" />
        <path d="M8.7 9.4h6.1M8.7 12h4.8M8.7 14.6h5.7" strokeWidth="1.3" />
      </g>
    </svg>
  );
}

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  theme: ThemePreference;
  onChangeTheme: (theme: ThemePreference) => void;
  textSize: TextSize;
  onChangeTextSize: (size: TextSize) => void;
  showVerseNumbers: boolean;
  onToggleVerseNumbers: () => void;
}

const THEME_META: Record<
  ThemePreference,
  {
    shortLabel: string;
    next: ThemePreference;
    nextLabel: string;
    Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  }
> = {
  system: {
    shortLabel: 'System',
    next: 'light',
    nextLabel: 'Light',
    Icon: Monitor,
  },
  light: {
    shortLabel: 'Light',
    next: 'dark',
    nextLabel: 'Dark',
    Icon: Sun,
  },
  dark: {
    shortLabel: 'Dark',
    next: 'system',
    nextLabel: 'System',
    Icon: Moon,
  },
};

export function TopBar({
  activeView,
  onNavigate,
  theme,
  onChangeTheme,
  textSize,
  onChangeTextSize,
  showVerseNumbers,
  onToggleVerseNumbers,
}: TopBarProps) {
  const [displayMenuOpen, setDisplayMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!displayMenuOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDisplayMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDisplayMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [displayMenuOpen]);

  const navItems: { id: AppView; label: string }[] = [
    { id: 'today', label: 'Lessons' },
    { id: 'lectionary', label: 'Lectionary' },
    { id: 'holyDays', label: 'Holy Days' },
    { id: 'about', label: 'About' },
  ];

  const currentTheme = THEME_META[theme];
  const ThemeIcon = currentTheme.Icon;
  const themeActionLabel = `Theme: ${currentTheme.shortLabel}. Switch to ${currentTheme.nextLabel} theme.`;

  return (
    <header className="md:sticky md:top-0 z-30 border-b border-[#d8c9a8] dark:border-stone-800 bg-[#f4ecd8]/95 dark:bg-[#141210]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Brand wordmark with Scroll icon */}
        <button
          type="button"
          onClick={() => onNavigate('today')}
          className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-[#2c2117] dark:text-stone-100 whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity min-h-[44px] flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8c2f10]"
        >
          <AncientScrollIcon className="w-6 h-6 text-[#8c2f10] dark:text-[#e07a5f] shrink-0" />
          <span>Daily Lessons</span>
        </button>

        {/* Right side: Desktop nav + Display dropdown + Theme button */}
        <div className="flex items-center gap-3 md:gap-7">
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8c2f10] ${
                    isActive
                      ? 'border-[#8c2f10] dark:border-[#e07a5f] text-[#2c2117] dark:text-stone-100'
                      : 'border-transparent text-[#5e4c3a] dark:text-stone-400 hover:text-[#2c2117] dark:hover:text-stone-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {/* Reading Display Dropdown (Text Size & Verse Numbers) */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setDisplayMenuOpen((o) => !o)}
                aria-expanded={displayMenuOpen}
                aria-haspopup="true"
                aria-label="Reading display options"
                title="Text size and verse numbers"
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 min-h-[40px] sm:min-h-[36px] text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c2f10] ${
                  displayMenuOpen
                    ? 'border-[#8c2f10] dark:border-[#e07a5f] bg-[#e8dcc0] dark:bg-stone-800 text-[#2c2117] dark:text-stone-100'
                    : 'border-[#d8c9a8] dark:border-stone-800 text-[#3f3021] dark:text-stone-300 hover:bg-[#e8dcc0]/70 dark:hover:bg-stone-800'
                }`}
              >
                <span className="font-editorial text-sm font-semibold leading-none">
                  Aa
                </span>
                <span className="hidden sm:inline">Display</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-70 transition-transform ${
                    displayMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden
                />
              </button>

              {displayMenuOpen && (
                <div
                  role="dialog"
                  aria-label="Reading display settings"
                  className="absolute right-0 mt-2 w-64 rounded-lg border border-[#d8c9a8] dark:border-stone-800 bg-[#faf4e4] dark:bg-[#1c1917] shadow-lg p-3.5 z-50 space-y-4"
                >
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-[#6f5c49] dark:text-stone-400">
                      Text Size
                    </div>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#e8dcc0]/80 dark:bg-stone-800/70">
                      {(['compact', 'standard', 'large'] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => onChangeTextSize(sz)}
                          aria-pressed={textSize === sz}
                          className={`py-2 sm:py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                            textSize === sz
                              ? 'bg-[#faf4e4] dark:bg-[#292524] text-[#2c2117] dark:text-stone-100 shadow-xs'
                              : 'text-[#5e4c3a] dark:text-stone-400 hover:text-[#2c2117] dark:hover:text-stone-100'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#d8c9a8] dark:border-stone-800 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-[#6f5c49] dark:text-stone-400">
                      Verse Numbers
                    </div>
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#e8dcc0]/80 dark:bg-stone-800/70">
                      <button
                        type="button"
                        onClick={() => {
                          if (!showVerseNumbers) onToggleVerseNumbers();
                        }}
                        aria-pressed={showVerseNumbers}
                        className={`py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors ${
                          showVerseNumbers
                            ? 'bg-[#faf4e4] dark:bg-[#292524] text-[#2c2117] dark:text-stone-100 shadow-xs'
                            : 'text-[#5e4c3a] dark:text-stone-400 hover:text-[#2c2117] dark:hover:text-stone-100'
                        }`}
                      >
                        Verses On
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (showVerseNumbers) onToggleVerseNumbers();
                        }}
                        aria-pressed={!showVerseNumbers}
                        className={`py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors ${
                          !showVerseNumbers
                            ? 'bg-[#faf4e4] dark:bg-[#292524] text-[#2c2117] dark:text-stone-100 shadow-xs'
                            : 'text-[#5e4c3a] dark:text-stone-400 hover:text-[#2c2117] dark:hover:text-stone-100'
                        }`}
                      >
                        Verses Off
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Single cycling theme button (System -> Light -> Dark) */}
            <button
              type="button"
              onClick={() => onChangeTheme(currentTheme.next)}
              aria-label={themeActionLabel}
              title={themeActionLabel}
              className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-md border border-[#d8c9a8] dark:border-stone-800 text-[#3f3021] dark:text-stone-300 hover:bg-[#e8dcc0]/70 dark:hover:bg-stone-800 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c2f10]"
            >
              <ThemeIcon className="w-4 h-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Row directly visible inside header */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-[#d8c9a8]/80 dark:border-stone-800/80 px-2"
      >
        <div className="grid grid-cols-4">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[44px] px-1 text-xs font-medium whitespace-nowrap flex items-center justify-center border-b-2 transition-colors ${
                  isActive
                    ? 'border-[#8c2f10] dark:border-[#e07a5f] text-[#2c2117] dark:text-stone-100'
                    : 'border-transparent text-[#5e4c3a] dark:text-stone-400 hover:text-[#2c2117] dark:hover:text-stone-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

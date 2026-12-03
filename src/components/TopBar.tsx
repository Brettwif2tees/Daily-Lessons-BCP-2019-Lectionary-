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
        d="M5.2 5.8 C4.6 9.3, 5.4 13.5, 4.8 18.2 H18.9 C19.3 16.7, 18.9 15.1, 19.3 13.2 L18.4 12.4 L19.4 11.7 C18.8 10.4, 19.6 8.3, 18.9 5.8 Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <g
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.1 3.6h1.5M20.4 3.6h1.5" />
        <path d="M3.1 2.8v1.6M20.9 2.8v1.6" strokeWidth="1.0" />
        <circle cx="1.5" cy="3.6" r="0.75" fill="currentColor" stroke="none" />
        <circle cx="22.5" cy="3.6" r="0.75" fill="currentColor" stroke="none" />
        <path
          d="M3.6 3.6 C3.6 2.0, 4.9 1.4, 6.4 1.4 H17.6 C19.1 1.4, 20.4 2.0, 20.4 3.6 C20.4 5.2, 19.1 5.8, 17.6 5.8 H6.4 C4.9 5.8, 3.6 5.2, 3.6 3.6 Z"
          fill="currentColor"
          fillOpacity="0.22"
        />
        <path d="M6.9 1.5 C5.9 2.3, 5.9 4.9, 6.9 5.7" strokeWidth="1.0" />
        <path d="M8.1 4.4h10.4" strokeWidth="0.75" strokeOpacity="0.5" />
        <path d="M5.2 5.8 C4.6 9.3, 5.4 13.5, 4.8 18.2" />
        <path d="M18.9 5.8 C19.6 8.3, 18.8 10.4, 19.4 11.7 L18.4 12.4 L19.3 13.2 C18.9 15.1, 19.3 16.7, 18.9 18.2" />
        <path d="M2.1 20.4h1.5M20.4 20.4h1.5" />
        <path d="M3.1 19.6v1.6M20.9 19.6v1.6" strokeWidth="1.0" />
        <circle cx="1.5" cy="20.4" r="0.75" fill="currentColor" stroke="none" />
        <circle cx="22.5" cy="20.4" r="0.75" fill="currentColor" stroke="none" />
        <path
          d="M3.6 20.4 C3.6 18.8, 4.9 18.2, 6.4 18.2 H17.6 C19.1 18.2, 20.4 18.8, 20.4 20.4 C20.4 22.0, 19.1 22.6, 17.6 22.6 H6.4 C4.9 22.6, 3.6 22.0, 3.6 20.4 Z"
          fill="currentColor"
          fillOpacity="0.22"
        />
        <path d="M17.1 18.3 C18.1 19.1, 18.1 21.7, 17.1 22.5" strokeWidth="1.0" />
        <path d="M5.5 19.6h10.4" strokeWidth="0.75" strokeOpacity="0.5" />
        <path
          d="M7.2 8.2 L7.6 7.5 L8.0 8.4 L8.4 7.7 L8.9 8.3 L9.3 7.6 L9.8 8.1 M10.5 8.3 L10.9 7.6 L11.3 8.4 L11.7 7.8 L12.0 8.3 L12.5 7.5 L12.9 8.2 M13.5 8.1 L13.8 7.5 L14.2 8.4 L14.7 7.7 L15.1 8.3 L15.6 7.4 L16.0 8.2 L16.5 7.8 L16.9 8.1 M7.2 9.9 L7.6 10.4 L8.1 9.4 L8.5 10.1 L8.9 9.5 L9.4 10.2 L9.9 9.7 M10.5 10.0 L10.8 9.3 L11.2 10.1 L11.6 9.6 L12.1 10.2 L12.5 9.4 L12.8 9.9 M13.4 9.8 L13.8 10.3 L14.2 9.4 L14.7 10.1 L15.1 9.5 L15.6 10.0 L16.0 9.6 M7.2 12.1 L7.5 11.4 L7.9 12.2 L8.3 11.6 L8.7 12.3 L9.1 11.5 L9.5 12.0 M10.1 11.9 L10.5 12.4 L10.9 11.3 L11.3 12.1 L11.7 11.6 L12.2 12.2 L12.6 11.5 L13.0 12.0 M13.6 12.1 L14.0 11.4 L14.4 12.2 L14.9 11.6 L15.3 12.3 L15.8 11.4 L16.3 12.1 L16.8 11.7 L17.1 12.0 M7.2 13.9 L7.6 14.4 L8.0 13.5 L8.4 14.2 L8.8 13.6 L9.3 14.3 L9.7 13.8 M10.3 14.0 L10.7 13.4 L11.1 14.3 L11.5 13.7 L11.9 14.2 L12.4 13.5 L12.8 14.1 M13.4 13.9 L13.8 14.4 L14.3 13.5 L14.7 14.2 L15.2 13.6 L15.7 14.1 L16.1 13.7 M7.2 16.0 L7.6 15.3 L8.0 16.2 L8.4 15.6 L8.9 16.3 L9.3 15.4 L9.7 16.0 M10.3 15.9 L10.7 16.4 L11.1 15.4 L11.6 16.1 L12.0 15.6 L12.5 16.2 L13.0 15.5 L13.4 16.0 M14.0 16.1 L14.4 15.4 L14.9 16.2 L15.4 15.6 L15.9 16.1 L16.4 15.7 L16.8 16.0 M11.3 7.1 L11.6 7.3 M8.1 11.0 L8.4 11.2 M15.6 13.1 L15.9 13.3 M12.3 15.0 L12.6 15.2"
          strokeWidth="0.48"
        />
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
    <header className="md:sticky md:top-0 z-30 border-b border-[#d8c9a8] dark:border-stone-800 bg-[#f4ecd8]/95 dark:bg-[#141210]/95 backdrop-blur-sm pt-[env(safe-area-inset-top)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Brand wordmark with Scroll icon */}
        <button
          type="button"
          onClick={() => onNavigate('today')}
          className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-[#2c2117] dark:text-stone-100 whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity min-h-[44px] flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8c2f10]"
        >
          <AncientScrollIcon className="w-7 h-7 text-[#8c2f10] dark:text-[#e07a5f] shrink-0" />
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

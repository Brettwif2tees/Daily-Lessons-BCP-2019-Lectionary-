import React from 'react';
import { Check } from 'lucide-react';
import { CombinedLesson, ScripturePassageResponse, TextSize } from '../types';

interface PassageReaderProps {
  lesson: CombinedLesson;
  passage?: ScripturePassageResponse;
  error?: string;
  loading: boolean;
  showVerseNumbers: boolean;
  textSize: TextSize;
  isRead?: boolean;
  onToggleRead?: () => void;
  onRetry: () => void;
}

function splitDropCap(text: string): { prefix: string; letter: string; rest: string } | null {
  const match = text.match(/^([^A-Za-z0-9\u00C0-\u024F]*)([A-Za-z\u00C0-\u024F])(.*)$/s);
  if (!match) return null;
  return {
    prefix: match[1],
    letter: match[2],
    rest: match[3],
  };
}

export function PassageReader({
  lesson,
  passage,
  error,
  loading,
  showVerseNumbers,
  textSize,
  isRead = false,
  onToggleRead,
  onRetry,
}: PassageReaderProps) {
  const sizeClass =
    textSize === 'compact'
      ? 'text-[1rem] leading-[1.72]'
      : textSize === 'large'
      ? 'text-[1.25rem] leading-[1.88]'
      : 'text-[1.125rem] leading-[1.8]';

  return (
    <article className="space-y-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#d8c9a8]/90 dark:border-stone-800/80">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#2c2117] dark:text-stone-100">
            {lesson.citation}
          </h3>
          <span className="text-xs text-[#6f5c49] dark:text-stone-400">
            {lesson.bookName}
            {lesson.isAbbreviated && lesson.fullCitation
              ? ` · Shortened from ${lesson.fullCitation}`
              : ''}
          </span>
        </div>
        <span className="text-xs font-medium text-[#6f5c49] dark:text-stone-400 tabular-nums">
          {passage?.translation ?? (lesson.isApocrypha ? 'NRSVUE' : 'CSB')}
        </span>
      </header>

      {passage?.translationNote && (
        <p className="text-xs text-[#6f5c49] dark:text-stone-400 italic">
          {passage.translationNote}
        </p>
      )}

      {loading && (
        <div className="space-y-3 py-3" aria-busy="true" aria-label={`Loading ${lesson.citation}`}>
          <div className="h-4 bg-[#e8dcc0]/80 dark:bg-stone-800/70 rounded w-11/12 animate-pulse" />
          <div className="h-4 bg-[#e8dcc0]/80 dark:bg-stone-800/70 rounded w-full animate-pulse" />
          <div className="h-4 bg-[#e8dcc0]/80 dark:bg-stone-800/70 rounded w-10/12 animate-pulse" />
          <div className="h-4 bg-[#e8dcc0]/80 dark:bg-stone-800/70 rounded w-4/5 animate-pulse" />
        </div>
      )}

      {!loading && error && (
        <div className="py-4 px-4 rounded-md border border-[#d8c9a8] dark:border-stone-700 bg-[#efe5cd] dark:bg-stone-900/60 flex items-center justify-between gap-4">
          <p className="text-sm text-[#3f3021] dark:text-stone-300">
            Unable to load {lesson.citation}: {error}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="px-3 py-1.5 text-xs font-medium text-[#2c2117] dark:text-stone-100 border border-[#cbb994] dark:border-stone-700 rounded hover:bg-[#e8dcc0] dark:hover:bg-stone-800 whitespace-nowrap shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && passage && (
        <>
          <div className="space-y-6">
            {passage.segments.map((segment, segIdx) => {
              const enableDropCap = segIdx === 0 && !segment.isOptional;

              return (
                <div key={`${segment.label}-${segIdx}`} className="space-y-3">
                  {(passage.segments.length > 1 || segment.isOptional) && (
                    <div className="text-xs font-medium text-[#6f5c49] dark:text-stone-400">
                      {segment.label}
                      {segment.isOptional ? ' · Optional lengthening' : ''}
                    </div>
                  )}

                  <div
                    className={`font-editorial ${sizeClass} text-[#2c2117] dark:text-stone-200 max-w-prose space-y-2 ${
                      enableDropCap ? 'flow-root' : ''
                    }`}
                  >
                    {segment.verses.map((v, vIdx) => {
                      const hasMultipleLines = v.lines.length > 1;
                      const isDropCapVerse = enableDropCap && vIdx === 0;
                      const dropCapParts =
                        isDropCapVerse && v.lines[0] ? splitDropCap(v.lines[0]) : null;

                      const verseSup = showVerseNumbers ? (
                        <sup
                          className={`font-ui text-[0.68em] font-semibold text-[#8c2f10] dark:text-[#e07a5f] select-none tabular-nums ${
                            dropCapParts
                              ? 'float-left mr-1 mt-[0.25rem] sm:mt-[0.3rem] leading-none'
                              : 'mr-1'
                          }`}
                        >
                          {v.verse}
                        </sup>
                      ) : null;

                      const firstLineContent = dropCapParts ? (
                        <>
                          {dropCapParts.prefix && (
                            <span className="float-left mr-0.5 mt-[0.2rem] sm:mt-[0.25rem] font-semibold leading-none text-[#8c2f10] dark:text-[#e07a5f]">
                              {dropCapParts.prefix}
                            </span>
                          )}
                          <span className="font-editorial float-left text-[2.75rem] sm:text-[3.25rem] font-semibold leading-[0.85] mr-[0.55rem] sm:mr-[0.65rem] mt-[0.2rem] sm:mt-[0.25rem] text-[#8c2f10] dark:text-[#e07a5f]">
                            {dropCapParts.letter}
                          </span>
                          {dropCapParts.rest}
                        </>
                      ) : (
                        v.lines[0]
                      );

                      if (hasMultipleLines) {
                        return (
                          <span
                            key={`${v.chapter}:${v.verse}`}
                            className={`block my-1.5 ${dropCapParts ? 'flow-root' : ''}`}
                          >
                            {verseSup}
                            {v.lines.map((line, lineIdx) => (
                              <React.Fragment key={lineIdx}>
                                {lineIdx === 0 ? firstLineContent : line}
                                {lineIdx < v.lines.length - 1 && <br />}
                              </React.Fragment>
                            ))}
                          </span>
                        );
                      }

                      return (
                        <React.Fragment key={`${v.chapter}:${v.verse}`}>
                          {verseSup}
                          <span>{firstLineContent} </span>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {onToggleRead && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onToggleRead}
                aria-pressed={isRead}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] sm:min-h-[36px] text-xs font-medium rounded-md border transition-colors ${
                  isRead
                    ? 'border-[#2c2117]/40 dark:border-stone-300/40 bg-[#2c2117]/8 dark:bg-stone-100/12 text-[#2c2117] dark:text-stone-100'
                    : 'border-[#cbb994] dark:border-stone-700 text-[#3f3021] dark:text-stone-300 hover:bg-[#e8dcc0]/70 dark:hover:bg-stone-800'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border-[1.5px] ${
                    isRead
                      ? 'border-current bg-current/10 opacity-65'
                      : 'border-current opacity-45'
                  }`}
                >
                  <Check
                    className="w-2.5 h-2.5"
                    strokeWidth={4.5}
                    aria-hidden="true"
                  />
                </span>
                <span>Read</span>
              </button>
            </div>
          )}
        </>
      )}
    </article>
  );
}

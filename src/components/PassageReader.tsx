import React from 'react';
import { CombinedLesson, ScripturePassageResponse, TextSize, VersePart } from '../types';
import { CurvedTick } from './SectionIcons';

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
        <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#2c2117] dark:text-stone-100">
          {lesson.citation}
        </h3>
        <span className="text-xs font-medium text-[#6f5c49] dark:text-stone-400 tabular-nums">
          {passage?.translation ?? (lesson.isApocrypha ? 'NRSVUE' : 'CSB')}
        </span>
      </header>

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

              type ProseItem = {
                key: string;
                verseNum: number | null;
                text: string;
                isDropCap: boolean;
                right?: boolean;
              };
              type LineItem = {
                key: string;
                verseNum: number | null;
                text: string;
                indent?: number;
                right?: boolean;
                isDropCap: boolean;
              };
              type DisplayBlock =
                | {
                    kind: 'prose';
                    extraSpace: boolean;
                    indent?: number;
                    items: ProseItem[];
                  }
                | {
                    kind: 'poetry' | 'list';
                    extraSpace: boolean;
                    lines: LineItem[];
                  };

              const blocks: DisplayBlock[] = [];
              let dropCapAvailable = enableDropCap;

              for (const v of segment.verses) {
                const parts: VersePart[] =
                  v.parts && v.parts.length > 0
                    ? v.parts
                    : [
                        {
                          kind: v.lines.length > 1 ? 'poetry' : 'prose',
                          lines: v.lines.map((text) => ({ text })),
                        },
                      ];

                parts.forEach((part, partIdx) => {
                  const lastBlock = blocks[blocks.length - 1];
                  const showVerseNumHere = partIdx === 0;

                  if (part.kind === 'prose') {
                    const partIndent = part.indent;
                    const shouldStartNew =
                      !lastBlock ||
                      lastBlock.kind !== 'prose' ||
                      Boolean(part.newBlock) ||
                      lastBlock.indent !== partIndent;

                    let targetBlock: Extract<DisplayBlock, { kind: 'prose' }>;
                    if (shouldStartNew) {
                      targetBlock = {
                        kind: 'prose',
                        extraSpace: Boolean(part.extraSpace),
                        indent: partIndent,
                        items: [],
                      };
                      blocks.push(targetBlock);
                    } else {
                      targetBlock = lastBlock as Extract<DisplayBlock, { kind: 'prose' }>;
                    }

                    part.lines.forEach((line, lineIdx) => {
                      const isDropCap = dropCapAvailable;
                      if (dropCapAvailable) dropCapAvailable = false;
                      targetBlock.items.push({
                        key: `${v.chapter}:${v.verse}:${partIdx}:${lineIdx}`,
                        verseNum: showVerseNumHere && lineIdx === 0 ? v.verse : null,
                        text: line.text,
                        isDropCap,
                        right: line.right,
                      });
                    });
                  } else {
                    const shouldStartNew =
                      !lastBlock ||
                      lastBlock.kind !== part.kind ||
                      (part.kind === 'poetry' && Boolean(part.newBlock)) ||
                      (part.kind === 'list' && Boolean(part.extraSpace));

                    let targetBlock: Extract<DisplayBlock, { kind: 'poetry' | 'list' }>;
                    if (shouldStartNew) {
                      targetBlock = {
                        kind: part.kind,
                        extraSpace: Boolean(part.extraSpace),
                        lines: [],
                      };
                      blocks.push(targetBlock);
                    } else {
                      targetBlock = lastBlock as Extract<DisplayBlock, { kind: 'poetry' | 'list' }>;
                    }

                    part.lines.forEach((line, lineIdx) => {
                      const isDropCap = dropCapAvailable;
                      if (dropCapAvailable) dropCapAvailable = false;
                      targetBlock.lines.push({
                        key: `${v.chapter}:${v.verse}:${partIdx}:${lineIdx}`,
                        verseNum: showVerseNumHere && lineIdx === 0 ? v.verse : null,
                        text: line.text,
                        indent: line.indent,
                        right: line.right,
                        isDropCap,
                      });
                    });
                  }
                });
              }

              const renderDropCapOrText = (
                text: string,
                isDropCap: boolean,
                compactCap = false
              ) => {
                const dropCapParts = isDropCap ? splitDropCap(text) : null;
                if (!dropCapParts) return text;
                return (
                  <>
                    {dropCapParts.prefix && (
                      <span className="float-left mr-0.5 mt-[0.26em] font-semibold leading-none text-[#8c2f10] dark:text-[#e07a5f]">
                        {dropCapParts.prefix}
                      </span>
                    )}
                    <span
                      className={`font-editorial float-left font-semibold leading-[0.82] mr-[0.18em] text-[#8c2f10] dark:text-[#e07a5f] ${
                        compactCap
                          ? 'text-[2.95em] mt-[0.07em]'
                          : 'text-[3.35em] mt-[0.09em]'
                      }`}
                    >
                      {dropCapParts.letter}
                    </span>
                    {dropCapParts.rest}
                  </>
                );
              };

              const renderVerseSup = (verseNum: number | null, hasDropCap: boolean) => {
                if (!showVerseNumbers || verseNum === null) return null;
                return (
                  <sup
                    className={`font-ui text-[0.68em] font-semibold text-[#8c2f10] dark:text-[#e07a5f] select-none tabular-nums ${
                      hasDropCap ? 'float-left mr-1 mt-[0.45em] leading-none' : 'mr-1'
                    }`}
                  >
                    {verseNum}
                  </sup>
                );
              };

              return (
                <div key={`${segment.label}-${segIdx}`} className="space-y-3">
                  {(passage.segments.length > 1 || segment.isOptional) && (
                    <div className="text-xs font-medium text-[#6f5c49] dark:text-stone-400">
                      {segment.label}
                      {segment.isOptional ? ' · Optional lengthening' : ''}
                    </div>
                  )}

                  <div className={`font-editorial ${sizeClass} text-[#2c2117] dark:text-stone-200 max-w-prose`}>
                    {blocks.map((block, bIdx) => {
                      const prevBlock = bIdx > 0 ? blocks[bIdx - 1] : null;
                      const topGapClass =
                        bIdx === 0
                          ? ''
                          : block.extraSpace
                          ? 'mt-5'
                          : prevBlock && prevBlock.kind !== block.kind
                          ? 'mt-4'
                          : 'mt-3.5';

                      if (block.kind === 'prose') {
                        const hasDropCap = block.items.some((item) => item.isDropCap);
                        const allRight = block.items.every((item) => item.right);
                        return (
                          <p
                            key={bIdx}
                            className={`${topGapClass} ${hasDropCap ? 'flow-root' : ''} ${
                              block.indent ? 'pl-6 sm:pl-8' : ''
                            } ${allRight ? 'text-right' : ''}`}
                          >
                            {block.items.map((item, iIdx) => {
                              const hasItemDropCap = item.isDropCap && Boolean(splitDropCap(item.text));
                              return (
                                <React.Fragment key={item.key}>
                                  {iIdx > 0 && ' '}
                                  {renderVerseSup(item.verseNum, hasItemDropCap)}
                                  {item.right && !allRight ? (
                                    <span className="block text-right mt-1">
                                      {renderDropCapOrText(item.text, item.isDropCap)}
                                    </span>
                                  ) : (
                                    <span>{renderDropCapOrText(item.text, item.isDropCap)}</span>
                                  )}
                                </React.Fragment>
                              );
                            })}
                          </p>
                        );
                      }

                      if (block.kind === 'list') {
                        const blockHasDropCap = block.lines.some(
                          (line) => line.isDropCap && Boolean(splitDropCap(line.text))
                        );
                        return (
                          <div
                            key={bIdx}
                            className={`${topGapClass} space-y-1 leading-[1.68] ${
                              blockHasDropCap ? 'flow-root' : ''
                            }`}
                          >
                            {block.lines.map((line, lIdx) => {
                              const hasLineDropCap =
                                line.isDropCap && Boolean(splitDropCap(line.text));
                              const besideDropCap = blockHasDropCap && lIdx <= 1;
                              return (
                                <div
                                  key={line.key}
                                  className={besideDropCap ? '' : 'pl-5 -indent-5'}
                                >
                                  {renderVerseSup(line.verseNum, hasLineDropCap)}
                                  {renderDropCapOrText(line.text, line.isDropCap, true)}
                                </div>
                              );
                            })}
                          </div>
                        );
                      }

                      // Poetry stanza
                      const blockHasDropCap = block.lines.some(
                        (line) => line.isDropCap && Boolean(splitDropCap(line.text))
                      );
                      return (
                        <div
                          key={bIdx}
                          className={`${topGapClass} space-y-0.5 leading-[1.68] ${
                            blockHasDropCap ? 'flow-root' : ''
                          }`}
                        >
                          {block.lines.map((line, lIdx) => {
                            const hasLineDropCap =
                              line.isDropCap && Boolean(splitDropCap(line.text));
                            const besideDropCap = blockHasDropCap && lIdx <= 1;
                            const lineIndentClass = line.right
                              ? 'text-right pt-0.5'
                              : besideDropCap
                              ? line.indent === 2
                                ? 'indent-7'
                                : line.indent === 1
                                ? 'indent-4'
                                : ''
                              : line.indent === 2
                              ? 'pl-14 -indent-4'
                              : line.indent === 1
                              ? 'pl-10 -indent-5'
                              : 'pl-5 -indent-5';

                            return (
                              <div key={line.key} className={lineIndentClass}>
                                {renderVerseSup(line.verseNum, hasLineDropCap)}
                                {renderDropCapOrText(line.text, line.isDropCap, true)}
                              </div>
                            );
                          })}
                        </div>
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
                  <CurvedTick
                    className="w-2.5 h-2.5"
                    strokeWidth={2.7}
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

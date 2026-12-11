export type LessonType = 'oldTestament' | 'apocrypha' | 'newTestament' | 'gospel';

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

export interface MonthCalendarResponse {
  year: number;
  month: number;
  firstWeekday: number;
  daysInMonth: number;
  days: ResolvedDayResponse[];
}

export interface VerseLine {
  text: string;
  indent?: number;
  right?: boolean;
}

export interface VersePart {
  kind: 'prose' | 'poetry' | 'list';
  newBlock?: boolean;
  extraSpace?: boolean;
  indent?: number;
  lines: VerseLine[];
}

export interface CleanVerse {
  chapter: number;
  verse: number;
  lines: string[];
  parts: VersePart[];
}

export interface PassageSegmentResult {
  label: string;
  isOptional: boolean;
  verses: CleanVerse[];
}

export interface ScripturePassageResponse {
  citation: string;
  bookName: string;
  type: string;
  translation: 'CSB' | 'NRSVUE';
  translationNote: string | null;
  segments: PassageSegmentResult[];
}

export type AppView = 'today' | 'lectionary' | 'holyDays' | 'about';
export type TextSize = 'compact' | 'standard' | 'large';
export type ThemePreference = 'light' | 'dark' | 'system';

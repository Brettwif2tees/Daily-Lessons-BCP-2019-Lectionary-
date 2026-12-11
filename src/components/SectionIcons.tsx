import React from 'react';
import { LessonType } from '../types';

interface IconProps {
  className?: string;
}

/** Old Testament scribe (bearded scribe in headcloth holding a quill) */
export function ApocryphaIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Draped headcloth & bearded head in profile */}
      <path
        d="M5.2 12.2c0-4.2 1.3-7.9 3.9-7.9 1.3 0 2.3.7 2.8 1.9l.9 1.6c.18.28.02.62-.32.68l-.48.08.28.65-.32.42.26.45c-.12.9-.58 1.62-1.22 1.95-.55.28-1.28.18-1.78-.28l-.7-.85"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Headband, headcloth framing & subtle eye */}
      <path
        d="M6.3 6.4h5.5M8.5 6.5c-.25 1.3-.3 2.6-.15 3.9M10.4 7.5h.85M10.8 8.2h.35"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      {/* Robed torso & outstretched arm holding quill */}
      <path
        d="M3.8 20v-4.2c0-2 1.5-3.4 3.4-3.4h2.1c1.3 0 2.4.7 3 1.8l1.6.9"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.8 20h7.4"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      {/* Curved feather quill with barb notches */}
      <path
        d="M14.1 14.2Q13.4 11.6 15.2 9.6L15.6 10.5C16.5 9 18.2 8.2 19.8 8.6Q18.9 10.8 17.2 11.9L16.3 11.4Q16 13.5 14.1 14.2Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      {/* Curved quill shaft down to nib */}
      <path
        d="M13.2 18.6C13.3 14.4 15.2 9.8 19.8 8.6"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      {/* Subtle ink line beneath nib */}
      <path
        d="M13 19.8h4.8"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Communion wine chalice and loaf of bread (New Testament) */
export function NewTestamentIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Wine chalice (left) */}
      <path
        d="M3.5 5h8c0 3.6-1.6 6-4 6s-4-2.4-4-6Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Wine inside chalice */}
      <path
        d="M4.1 7.6c1.1-.4 2.2.4 3.4 0s2.3-.4 3.4 0c-.4 2-1.7 3.4-3.4 3.4s-3-1.4-3.4-3.4Z"
        fill="currentColor"
        fillOpacity="0.24"
      />
      <path
        d="M4.2 7.6c1.1-.35 2.2.35 3.3 0s2.2-.35 3.3 0"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      {/* Chalice stem, knop & foot */}
      <path
        d="M7.5 11v7.1"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M6.3 14.7h2.4"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      <path
        d="M4.7 19.6c.7-1.1 1.7-1.5 2.8-1.5s2.1.4 2.8 1.5H4.7Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />

      {/* Loaf of bread (right) */}
      <path
        d="M12.4 19.6c-.6 0-1-.5-1-1.2 0-2.8 2.1-5 5-5s5 2.2 5 5c0 .7-.4 1.2-1 1.2h-8Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Bread crust score marks */}
      <path
        d="M14.4 14.3l1.1 1.7M17.2 14.3l1.1 1.7"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Ark of the Covenant (Old Testament) */
export function OldTestamentIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Left cherub & arched feathered wing */}
      <path
        d="M6.6 10.9C5.5 7.7 7.5 4.0 11.7 3.9c-.5 1.2-1.5 1.7-2.4 1.6 1.2.6.7 1.4-.4 1.4.9.6.5 1.3-.6 1.3-.5.8-1.1 1.7-1.7 2.7Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="9.8" r="0.7" fill="currentColor" />
      <path
        d="M7.2 11.4c.1-.7.4-1.1.8-1.1s.8.4.9 1.1"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
      />

      {/* Right cherub & arched feathered wing */}
      <path
        d="M17.4 10.9c1.1-3.2-.9-6.9-5.1-7.0.5 1.2 1.5 1.7 2.4 1.6-1.2.6-.7 1.4.4 1.4-.9.6-.5 1.3.6 1.3.5.8 1.1 1.7 1.7 2.7Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="9.8" r="0.7" fill="currentColor" />
      <path
        d="M16.8 11.4c-.1-.7-.4-1.1-.8-1.1s-.8.4-.9 1.1"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      {/* Mercy seat lid / crown */}
      <rect
        x="5.3"
        y="11.4"
        width="13.4"
        height="1.7"
        rx="0.5"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      {/* Ark chest */}
      <rect
        x="6"
        y="13.1"
        width="12"
        height="5.6"
        rx="0.5"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      {/* Carrying pole & rings */}
      <path
        d="M3.5 15.9h17"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle
        cx="7.4"
        cy="15.9"
        r="0.85"
        fill="currentColor"
      />
      <circle
        cx="16.6"
        cy="15.9"
        r="0.85"
        fill="currentColor"
      />
      {/* Corner feet */}
      <path
        d="M6.8 18.7v1.4M17.2 18.7v1.4"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Realistic icon of Jesus with cruciform halo (Gospel) */
export function GospelIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Cruciform nimbus (halo) */}
      <circle
        cx="16"
        cy="11.5"
        r="9.2"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      {/* Cross arms within halo */}
      <path
        d="M16 2.3v3.7M6.8 11.5h4.1M21.1 11.5h4.1"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Messy tousled short hair & uneven fringe */}
      <path
        d="M12.3 11.7c-.6-.3-.85-.95-.65-1.6-.45-.4-.4-1.15.15-1.6-.05-.75.45-1.4 1.25-1.55.3-.85 1.2-1.25 2.05-.95.55-.65 1.5-.7 2.15-.15.8-.3 1.65.15 1.95.95.75.2 1.25.85 1.1 1.6.5.45.55 1.2.05 1.6.15.65-.1 1.3-.65 1.65"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 10.1c.4-.8 1-1.1 1.5-.6.45-.85 1.2-1.15 1.8-.45.5-.8 1.3-.85 1.85-.2.5-.55 1.2-.35 1.85.75"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.4 6.8l.45 1.3M17.4 6.6l-.55 1.4"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      {/* Ears */}
      <path
        d="M12.3 11.5c-.45 0-.7.45-.65 1.05.05.55.35.95.75.95M19.7 11.5c.45 0 .7.45.65 1.05-.05.55-.35.95-.75.95"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
      />

      {/* Face contour & chin */}
      <path
        d="M12.4 10.2c0 2.5.35 4.4 1.15 5.6.65 1 1.5 1.7 2.45 1.7s1.8-.7 2.45-1.7c.8-1.2 1.15-3.1 1.15-5.6"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Subtle beard contour */}
      <path
        d="M12.6 13.8c.25 2 1.6 3.7 3.4 3.7s3.15-1.7 3.4-3.7c-.5.95-1.65 1.45-3.4 1.45s-2.9-.5-3.4-1.45Z"
        fill="currentColor"
        fillOpacity="0.18"
      />

      {/* Neck */}
      <path
        d="M14.1 17.2v2.3M17.9 17.2v2.3"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
      />

      {/* Draped shoulders, tunic & mantle */}
      <path
        d="M7 28.5c.6-4.8 3.1-7.9 7-9l2 1.3 2-1.3c3.9 1.1 6.4 4.2 7 9H7Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* Draped cloak folds */}
      <path
        d="M13.6 19.6c1.4 1.2 3.4 1.2 4.8 0M11.6 20.6c1.6 2.5 3.3 5 4.2 7.9M19.4 20.2c-.8 2.6-1.8 5.4-2.6 8.3"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Open lectionary book (All Lessons) */
export function AllLessonsIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2.5 6.5C2.5 5.67 3.17 5 4 5h4.5A3.5 3.5 0 0 1 12 8.5V19a2.5 2.5 0 0 0-2.5-2.5H4a1.5 1.5 0 0 1-1.5-1.5V6.5Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M21.5 6.5c0-.83-.67-1.5-1.5-1.5h-4.5A3.5 3.5 0 0 0 12 8.5V19a2.5 2.5 0 0 1 2.5-2.5H20a1.5 1.5 0 0 0 1.5-1.5V6.5Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SectionIcon({
  type,
  className = 'w-6 h-6',
}: {
  type: LessonType | 'all';
  className?: string;
}) {
  const icon = (() => {
    switch (type) {
      case 'apocrypha':
        return <ApocryphaIcon className="w-full h-full" />;
      case 'newTestament':
        return <NewTestamentIcon className="w-full h-full" />;
      case 'oldTestament':
        return <OldTestamentIcon className="w-full h-full" />;
      case 'gospel':
        return <GospelIcon className="w-full h-full" />;
      case 'all':
      default:
        return <AllLessonsIcon className="w-full h-full" />;
    }
  })();

  return (
    <span
      className={`inline-flex items-center justify-center p-[2.5px] rounded-[4px] bg-current/12 shrink-0 ${className}`}
      aria-hidden="true"
    >
      {icon}
    </span>
  );
}

/** Sharp, curved calligraphic checkmark tick for read state badges */
export function CurvedTick({
  className = 'w-2.5 h-2.5',
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M1.7 8.6 C3.6 10.1, 5.0 11.8, 6.4 13.8 C8.8 9.3, 11.5 5.7, 14.5 2.3 C9.5 4.2, 7.1 7.0, 6.1 9.7 C4.7 8.9, 3.3 8.6, 1.7 8.6 Z"
        fill="currentColor"
      />
    </svg>
  );
}

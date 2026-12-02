import React from 'react';
import { SectionIcon } from './SectionIcons';

interface AboutViewProps {
  onOpenToday: () => void;
}

export function AboutView({ onOpenToday }: AboutViewProps) {
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <header className="space-y-3 pb-6 border-b border-[#d8c9a8] dark:border-stone-800">
        <p className="text-xs font-medium tracking-widest uppercase text-[#6f5c49] dark:text-stone-400">
          About This Reader
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#2c2117] dark:text-stone-100 text-balance">
          Daily Lessons from the 2019 Book of Common Prayer
        </h1>
      </header>

      <div className="font-editorial text-lg leading-[1.8] text-[#2c2117] dark:text-stone-200 space-y-6">
        <p className="scripture-dropcap">
          Daily Lessons presents the full Daily Office Lectionary from the 2019 Book of Common Prayer (Anglican Church in North America)—spanning all 366 days from January 1 through December 31 along with the Movable Feasts of Ash Wednesday, Holy Week, Easter, Ascension, and Pentecost—rendered in the Christian Standard Bible (CSB), with Apocrypha readings in the New Revised Standard Version Updated Edition (NRSVUE).
        </p>
        <p>
          In Daily Lessons, the Psalms are omitted and all Scripture lessons appointed for each day are gathered together and organized strictly by biblical type: Apocrypha (when appointed), New Testament (Acts, Epistles, and Revelation), Old Testament, and the Gospel.
        </p>
      </div>

      <section className="pt-8 border-t border-[#d8c9a8] dark:border-stone-800 space-y-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#2c2117] dark:text-stone-100">
          How Lessons Are Arranged
        </h2>
        <dl className="divide-y divide-[#d8c9a8] dark:divide-stone-800 border-y border-[#d8c9a8] dark:border-stone-800">
          <div className="py-4 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-2">
            <dt className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6f5c49] dark:text-stone-400">
              <SectionIcon type="apocrypha" className="w-6 h-6 text-[#8c2f10] dark:text-[#e07a5f] shrink-0" />
              <span>Apocrypha</span>
            </dt>
            <dd className="text-sm text-[#3f3021] dark:text-stone-300">
              When the 2019 BCP Lectionary appoints a Deuterocanonical book (such as Wisdom, Sirach, Baruch, Judith, Susanna, or 1–2 Maccabees), it appears in its own Apocrypha section using the NRSVUE because the CSB canon includes 66 books.
            </dd>
          </div>
          <div className="py-4 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-2">
            <dt className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6f5c49] dark:text-stone-400">
              <SectionIcon type="newTestament" className="w-6 h-6 text-[#8c2f10] dark:text-[#e07a5f] shrink-0" />
              <span>New Testament</span>
            </dt>
            <dd className="text-sm text-[#3f3021] dark:text-stone-300">
              All daily readings from Acts, the Epistles, and Revelation grouped together in the CSB.
            </dd>
          </div>
          <div className="py-4 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-2">
            <dt className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6f5c49] dark:text-stone-400">
              <SectionIcon type="oldTestament" className="w-6 h-6 text-[#8c2f10] dark:text-[#e07a5f] shrink-0" />
              <span>Old Testament</span>
            </dt>
            <dd className="text-sm text-[#3f3021] dark:text-stone-300">
              All canonical Hebrew Scripture lessons appointed for the day (Genesis through Malachi), rendered in the CSB, with optional shortened readings where provided by the 2019 BCP.
            </dd>
          </div>
          <div className="py-4 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-2">
            <dt className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6f5c49] dark:text-stone-400">
              <SectionIcon type="gospel" className="w-6 h-6 text-[#8c2f10] dark:text-[#e07a5f] shrink-0" />
              <span>Gospel</span>
            </dt>
            <dd className="text-sm text-[#3f3021] dark:text-stone-300">
              All daily readings from Matthew, Mark, Luke, and John grouped together in the CSB.
            </dd>
          </div>
        </dl>
      </section>

      <div className="pt-4">
        <button
          type="button"
          onClick={onOpenToday}
          className="px-5 py-2.5 min-h-[44px] text-sm font-medium rounded-md bg-[#3a2a1d] dark:bg-stone-100 text-[#faf4e4] dark:text-stone-900 hover:bg-[#4b3727] dark:hover:bg-stone-200 transition-colors"
        >
          Read Today’s Lessons
        </button>
      </div>
    </main>
  );
}

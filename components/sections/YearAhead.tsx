import React from 'react';
import { EditorialSectionLabel } from '../EditorialSectionLabel';

/** Sample year for an on-camera executive. Each note is the kind of call Roz makes ahead of time. */
const YEAR = [
  { month: 'Jan', event: 'Board offsite', note: 'Three days, smart casual. Packed around one jacket.' },
  { month: 'Mar', event: 'Keynote, Toronto', note: 'A colour that reads from the back row and on the livestream.' },
  { month: 'Apr', event: 'Investor dinner', note: 'Straight from the office: one change, not a new outfit.' },
  { month: 'Jun', event: 'Conference week', note: 'Carry-on only. Five days from eight pieces.' },
  { month: 'Sep', event: 'Podcast taping', note: 'Camera-ready from the waist up, no logos, no noise.' },
  { month: 'Nov', event: 'TV interview', note: 'Solid colours. Fine stripes flicker on camera.' },
];

/**
 * "The year ahead" (section 05, right before Pricing): a sample year of appearances, so the membership is
 * something you can see. Ported from the /a variant. Swipes on a phone, a grid from tablet up.
 */
export const YearAhead: React.FC = () => (
  <section id="year" className="bg-sand-200 py-16 md:py-24 scroll-mt-24 border-t border-stone-100" aria-labelledby="year-title">
    <div className="container mx-auto max-w-[1400px] px-4">
      <EditorialSectionLabel number="05" label="The membership, in practice" className="mb-6 md:mb-8" />
      <h2
        id="year-title"
        className="font-serif font-bold text-[2.25rem] leading-[1.1] md:text-5xl md:leading-tight text-stone-900 max-w-xl"
        style={{ fontWeight: 700 }}
      >
        Every appearance, planned ahead.
      </h2>
      <p className="mt-4 max-w-[46ch] text-stone-600 text-base md:text-lg leading-relaxed md:font-light">
        Roz keeps your calendar and starts each look weeks out, so nothing is bought in a hurry. A sample year:
      </p>
    </div>
    <ol
      aria-label="A sample year"
      className="container mx-auto max-w-[1400px] px-4 scroll-px-4 mt-10 md:mt-14 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-4 [scrollbar-width:none] md:grid md:grid-cols-3 md:gap-4 md:overflow-visible lg:grid-cols-6"
    >
      {YEAR.map((d) => (
        <li key={d.month} className="w-[72%] shrink-0 snap-start rounded-2xl border border-stone-200 bg-white p-5 sm:w-[44%] md:w-auto">
          <p className="font-serif text-[2rem] font-semibold leading-none text-stone-900">{d.month}</p>
          <p className="mt-6 text-[15px] font-semibold text-stone-900">{d.event}</p>
          <p className="mt-2 text-[14px] leading-[1.5] text-stone-600">{d.note}</p>
        </li>
      ))}
    </ol>
  </section>
);

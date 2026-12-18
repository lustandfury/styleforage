import React from 'react';
import { VariantHead } from '../components/variants/shared';
import { YearAhead } from '../components/sections/YearAhead';
import { YearIncoming } from '../components/sections/year/YearIncoming';
import { YearRail } from '../components/sections/year/YearRail';
import { YearCalendar } from '../components/sections/year/YearCalendar';

const VARIANTS = [
  { key: 'current', name: 'Current', blurb: 'What’s on the home page now: six cards, no motion.', el: <YearAhead /> },
  { key: 'incoming', name: '1 · Incoming', blurb: 'Dates arrive one by one like texts; each shows Roz planning, then her call.', el: <YearIncoming /> },
  { key: 'rail', name: '2 · Year rail', blurb: 'A line sweeps through the year; each card wakes as it’s reached, then settles.', el: <YearRail /> },
  { key: 'calendar', name: '3 · Calendar', blurb: 'Twelve months with the dates marked; it tours them, ticking off prep and writing in the call. Tap to explore.', el: <YearCalendar /> },
];

/** Private comparison page for the sample-year section: not linked, not indexed. */
export const YearLab: React.FC = () => (
  <div>
    <VariantHead title="Style Forage | Sample year variants" description="Design variants for the sample-year section." />
    <nav className="sticky top-20 z-20 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="container mx-auto max-w-[1400px] px-4 flex gap-5 overflow-x-auto py-3 text-[13px] font-medium text-stone-600 [scrollbar-width:none]">
        {VARIANTS.map((v) => (
          <a key={v.key} href={`#v-${v.key}`} className="whitespace-nowrap hover:text-stone-900">{v.name}</a>
        ))}
      </div>
    </nav>
    {VARIANTS.map((v) => (
      <div key={v.key} id={`v-${v.key}`} className="scroll-mt-32">
        <div className="bg-stone-900 text-white">
          <div className="container mx-auto max-w-[1400px] px-4 py-3 text-[13px]">
            <span className="font-semibold">{v.name}</span>
            <span className="text-white/70"> · {v.blurb}</span>
          </div>
        </div>
        {v.el}
      </div>
    ))}
  </div>
);

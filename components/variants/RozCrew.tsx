import React, { useEffect, useState } from 'react';
import { useReducedMotion } from '../sections/year/yearData';
import { useCollectAndSpread } from '../useCollectAndSpread';

/**
 * The Forager / Planner / Concierge cards in /d's Roz section. Each card shows a small mock of that agent's work
 * (finds, a calendar, an order tracker) above a live status line that changes every few seconds: a quiet hint that
 * the crew is AI, always at work. Everything ends with Roz: each vignette closes on what waits for her say.
 * On wider screens (768px+) the cards start as a layered stack, squared up with each card's top edge showing above the
 * one in front, and deal out into place front card first as the row scrolls into view (useCollectAndSpread's
 * 'layered' stack); scrolling back up gathers them again.
 */

/** The gold accent (index.css tokens): fills at 400, small text at 700 for contrast */
const gold = 'var(--color-gold-400)';

const CSS = `
@keyframes crew-breathe { 0%,100% { opacity:.35; transform:scale(1) } 50% { opacity:1; transform:scale(1.35) } }
@keyframes crew-in { from { opacity:0; transform:translateY(3px) } to { opacity:1; transform:none } }
.crew-breathe { animation: crew-breathe 2.8s ease-in-out infinite }
.crew-in { animation: crew-in .45s ease-out both }
@media (prefers-reduced-motion: reduce) { .crew-breathe, .crew-in { animation: none } }
`;
const Styles = () => <style>{CSS}</style>;

/* Shared bits of the mini screens */
const screen = 'rounded-xl border border-stone-200 bg-stone-50 p-3';
const rowText = 'text-[12.5px] font-medium leading-tight text-stone-900';
const metaText = 'mt-0.5 text-[11px] leading-tight text-stone-500';
const pill = 'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em]';

const ForagerMock = () => (
  <div className={screen}>
    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-500">14 stores · your sizes</p>
    <ul className="space-y-2">
      {[
        { img: '/images/hero-items/cashmere-knit.webp', name: 'Navy cashmere knit', meta: 'Size M · 2 stores', tag: 'In stock', on: true },
        { img: '/images/hero-items/camel-coat.webp', name: 'Camel wool coat', meta: 'Size 8 · sold out', tag: 'Watching', on: false },
      ].map((p) => (
        <li key={p.name} className="flex items-center gap-2.5 rounded-lg bg-white p-1.5 pr-2">
          <img src={p.img} alt="" className="h-10 w-10 shrink-0 rounded-md bg-stone-100 object-cover" loading="lazy" />
          <span className="min-w-0 flex-1">
            <span className={`block truncate ${rowText}`}>{p.name}</span>
            <span className={`block ${metaText}`}>{p.meta}</span>
          </span>
          <span className={`${pill} ${p.on ? 'bg-brand-100 text-brand-700' : 'bg-stone-200 text-stone-600'}`}>{p.tag}</span>
        </li>
      ))}
    </ul>
    <p className="mt-2.5 text-[11px] italic text-stone-500">Shortlist sent to Roz</p>
  </div>
);

const PlannerMock = () => (
  <div className={screen}>
    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-500">Coming up</p>
    <ul className="space-y-2">
      {[
        { mon: 'Feb', day: '27', name: 'Board meeting', meta: 'Outfit ready', flag: false },
        { mon: 'Mar', day: '14', name: 'Industry awards', meta: 'Black tie · 3 weeks', flag: true },
        { mon: 'Mar', day: '22', name: 'Lisbon, 5 days', meta: 'Packing list started', flag: false },
      ].map((e) => (
        <li key={e.name} className="flex items-center gap-2.5 rounded-lg bg-white p-1.5 pr-2">
          <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-md border border-stone-200 leading-none">
            <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-gold-700">{e.mon}</span>
            <span className="mt-0.5 font-serif text-[1.05rem] font-semibold text-stone-900">{e.day}</span>
          </span>
          <span className="min-w-0 flex-1">
            <span className={`block truncate ${rowText}`}>{e.name}</span>
            <span className={`block ${metaText}`}>{e.meta}</span>
          </span>
          {e.flag && <span className={`${pill} bg-gold-400/15 text-gold-700`}>Flagged</span>}
        </li>
      ))}
    </ul>
  </div>
);

const ConciergeMock = () => {
  const steps = [
    { name: 'Loafers returned', meta: 'Refund on its way', done: true },
    { name: 'Blazer at the tailor', meta: 'Pickup Tuesday', done: true },
    { name: 'Wrap dress arriving', meta: 'Thursday, by noon', done: false },
  ];
  return (
    <div className={screen}>
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-500">This week</p>
      <ol className="rounded-lg bg-white px-2.5 py-2">
        {steps.map((s, i) => (
          <li key={s.name} className="relative flex gap-2.5 pb-2.5 last:pb-0">
            {i < steps.length - 1 && <span className="absolute left-[6.5px] top-4 h-[calc(100%-10px)] w-px bg-stone-200" />}
            <span
              className="relative mt-[2px] flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border"
              style={s.done ? { backgroundColor: gold, borderColor: gold } : { borderColor: gold }}
            >
              {s.done && (
                <svg viewBox="0 0 12 12" className="h-2 w-2 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M2.5 6.2 5 8.5 9.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
            <span className="min-w-0">
              <span className={`block ${rowText}`}>{s.name}</span>
              <span className={`block ${metaText}`}>{s.meta}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
};

const CREW = [
  { role: 'Forager', job: 'Sources pieces', Mock: ForagerMock, live: ['Checking 14 stores in your sizes', 'Found a navy knit, in stock', 'Watching two pieces for restock'] },
  { role: 'Planner', job: 'Keeps your calendar', Mock: PlannerMock, live: ['Flagged the awards dinner, 3 weeks out', 'Added Lisbon to March', 'Reminder set for the board meeting'] },
  { role: 'Concierge', job: 'Orders and tailoring', Mock: ConciergeMock, live: ['Tailor pickup, Tuesday', 'Return sent for the loafers', 'Order arriving Thursday'] },
] as const;

export const RozCrew: React.FC = () => {
  const reduced = useReducedMotion();
  // A layered stack (Forager in front) that deals out into the row as it scrolls into view
  const listRef = useCollectAndSpread<HTMLUListElement>('layered');
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const t = window.setInterval(() => setTick((n) => n + 1), 3200);
    return () => window.clearInterval(t);
  }, [reduced]);
  return (
    <div className="mt-10 border-t border-stone-300 pt-8 md:mt-12">
      <Styles />
      <p className="text-center text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600">The crew</p>
      <p className="mx-auto mt-3 max-w-[38ch] text-balance text-center font-serif text-[1.35rem] leading-snug text-stone-700 md:text-[1.6rem]">
        A small AI crew takes care of the legwork. The decisions stay with Roz.
      </p>
      <ul ref={listRef} className="relative mx-auto mt-8 grid w-full max-w-[460px] gap-4 lg:left-1/2 lg:-translate-x-1/2 lg:w-[min(1080px,calc(100vw-5rem))] xl:w-[min(1240px,calc(100vw-5rem))] 2xl:w-[min(1320px,calc(100vw-6rem))] lg:max-w-none lg:grid-cols-3 lg:gap-5">
        {CREW.map(({ role, job, Mock, live }, i) => {
          const line = live[(tick + i) % live.length];
          return (
            <li
              key={role}
              data-spread-card
              className="flex flex-col rounded-[20px] border border-stone-200 bg-white p-4 shadow-sm will-change-transform"
              style={{ transformOrigin: '50% 0%' }}
            >
              <div className="mb-3 px-1">
                <h3 className="font-serif text-[1.35rem] font-semibold leading-none text-stone-900">{role}</h3>
                <p className="mt-1 text-[12.5px] text-stone-500">{job}</p>
              </div>
              <div className="flex flex-1 flex-col [&>div]:flex-1" aria-hidden>
                <Mock />
              </div>
              <p className="flex min-h-[2.5em] items-start gap-1.5 px-1 pt-3 text-[11.5px] leading-snug text-stone-500" aria-hidden>
                <span className="relative mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: gold }}>
                  <span className="crew-breathe absolute inset-0 rounded-full" style={{ backgroundColor: gold }} />
                </span>
                <span key={line} className="crew-in italic">{line}</span>
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Package, Search, Shirt } from 'lucide-react';
import { SAMPLE_CLIENTS } from '../../data/sampleClients';
import { cn } from '../../utils/cn';
import { useImagePref } from '../../utils/imagePref';
import { RozAvatar } from '../ui/RozAvatar';
import { CrewLine } from './CrewLine';
import { SampleNote } from './SiteChrome';
import { useReducedMotion } from '../sections/year/yearData';
import { useCollectAndSpread } from '../useCollectAndSpread';

/**
 * The Forager / Planner / Concierge cards in /d's Roz section. Each card shows a small mock of that agent's work
 * (finds, a calendar, an order tracker) above a status footer that steps through three states: working (the job's icon
 * in a turning ring), done (a solid tick) and with Roz (Roz's photo), so every story ends on Roz's decision. The mock is
 * plain rows on the card, no box of its own: the row the footer is talking about takes a tint, blue while the crew has
 * it, gold once it is with Roz. The cards
 * take turns, one changing at a time, only while the row is on screen; reduced motion rests every card on Roz.
 * A line from Roz's video splits to the cards and carries the same status (CrewLine).
 * On phones each card is one compact row without its mock, so the price below comes sooner: a photo of the piece the
 * status is about (both, while Roz reviews the shortlist), with the status icon on its corner. The pieces follow the
 * Women / Men choice (data/sampleClients.ts).
 * On wider screens (768px+) the cards start as a layered stack, squared up with each card's top edge showing above the
 * one in front, and deal out into place front card first as the row scrolls into view (useCollectAndSpread's
 * 'layered' stack); scrolling back up gathers them again.
 */

/** The gold accent (index.css tokens): fills at 400, small text at 700 for contrast */
const gold = 'var(--color-gold-400)';

const CSS = `
@keyframes crew-in { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:none } }
@keyframes crew-ring { to { transform:rotate(1turn) } }
.crew-in { animation: crew-in .5s cubic-bezier(.2,.8,.2,1) both }
.crew-ring { animation: crew-ring 2.4s linear infinite }
@keyframes crew-glint-down { 0% { stroke-dashoffset:.07; opacity:1 } 90% { opacity:1 } to { stroke-dashoffset:-1; opacity:0 } }
@keyframes crew-glint-up { 0% { stroke-dashoffset:-1; opacity:1 } 90% { opacity:1 } to { stroke-dashoffset:.07; opacity:0 } }
.crew-glint { stroke-width:2.25; stroke-dasharray:.07 1.2; opacity:0 }
.crew-glint-down { animation: crew-glint-down 1.5s cubic-bezier(.45,.05,.35,1) both }
.crew-glint-up { animation: crew-glint-up 1.5s cubic-bezier(.45,.05,.35,1) both }
@media (prefers-reduced-motion: reduce) { .crew-in, .crew-ring, .crew-glint { animation: none } }
`;
const Styles = () => <style>{CSS}</style>;

/* Shared bits of the mini screens */
const row = 'flex items-center gap-3 rounded-lg p-2';
const rowText = 'text-[14px] font-medium leading-tight text-stone-900';
const metaText = 'mt-1 text-[12.5px] leading-tight text-stone-600';

/** Which of a mock's rows the status is about, and whose hands it is in */
type Lit = { rows: readonly number[]; roz: boolean };
/** A mock row's surface: plain, or tinted blue (the crew has it) or gold (it is with Roz) */
const rowSurface = (lit: Lit, i: number) =>
  cn(
    'transition-colors duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none',
    lit.rows.includes(i) && (lit.roz ? 'bg-[color-mix(in_srgb,var(--color-gold-400)_10%,white)]' : 'bg-brand-50'),
  );

type Work = (typeof SAMPLE_CLIENTS)['women']['crew'];
type MockProps = { lit: Lit; work: Work };

const ForagerMock: React.FC<MockProps> = ({ lit, work }) => (
  <ul className="space-y-1">
    {[work.found, work.watching].map((p, i) => (
      <li key={p.name} className={cn(row, rowSurface(lit, i))}>
        {/* Larger than the other cards' dates and dots, so two rows fill the height of their three */}
        <img src={p.photo} alt="" className="h-[4.25rem] w-[4.25rem] shrink-0 rounded-md bg-stone-100 object-cover" loading="lazy" />
        <span className="min-w-0 flex-1">
          <span className={`block ${rowText}`}>{p.name}</span>
          <span className={`block ${metaText}`}>{p.meta}</span>
        </span>
      </li>
    ))}
  </ul>
);

const PlannerMock: React.FC<MockProps> = ({ lit }) => (
  <ul className="space-y-1">
    {[
      { mon: 'Feb', day: '27', name: 'Board meeting', meta: 'Outfit ready' },
      { mon: 'Mar', day: '14', name: 'Industry awards', meta: 'Black tie · three weeks away' },
      { mon: 'Mar', day: '22', name: 'Lisbon, five days', meta: 'Packing list started' },
    ].map((e, i) => (
      <li key={e.name} className={cn(row, rowSurface(lit, i))}>
        <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center leading-none">
          <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gold-700">{e.mon}</span>
          <span className="mt-1 font-serif text-[1.35rem] font-semibold text-stone-900">{e.day}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block ${rowText}`}>{e.name}</span>
          <span className={`block ${metaText}`}>{e.meta}</span>
        </span>
      </li>
    ))}
  </ul>
);

const ConciergeMock: React.FC<MockProps> = ({ lit, work }) => {
  const steps = [
    { ...work.returned, done: true },
    { ...work.tailor, done: true },
    { ...work.arriving, done: false },
  ];
  return (
    <ol className="space-y-1">
      {steps.map((s, i) => (
        <li key={s.name} className={cn('relative h-14', row, rowSurface(lit, i))}>
          {/* From this dot to the next: both sit in the middle of their rows */}
          {i < steps.length - 1 && <span className="absolute left-[27.5px] top-[calc(50%+13px)] z-10 h-[calc(100%-22px)] w-px bg-stone-300" />}
          <span className="flex h-10 w-10 shrink-0 items-center justify-center">
            <span
              className="flex h-[18px] w-[18px] items-center justify-center rounded-full border"
              style={s.done ? { backgroundColor: gold, borderColor: gold } : { borderColor: gold }}
            >
              {s.done && (
                <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M2.5 6.2 5 8.5 9.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
          </span>
          <span className="min-w-0">
            <span className={`block ${rowText}`}>{s.name}</span>
            <span className={`block ${metaText}`}>{s.meta}</span>
          </span>
        </li>
      ))}
    </ol>
  );
};

type Status = [line: string, rows: number[], photos: string[]];
/** Each status is [the line, the mock rows it lights, its photos on phones], in order: working, done, with Roz */
const WITH_ROZ = 2;
const crewFor = (w: Work): { role: string; job: string; Mock: React.FC<MockProps>; Icon: typeof Search; status: Status[] }[] => [
  {
    role: 'Forager', job: 'Sources pieces', Mock: ForagerMock, Icon: Search,
    status: [
      ['Checking stores in your size', [], [w.watching.photo]],
      [w.found.line, [0], [w.found.photo]],
      ['Roz is reviewing the shortlist', [0, 1], [w.found.photo, w.watching.photo]],
    ],
  },
  {
    role: 'Planner', job: 'Watches your calendar', Mock: PlannerMock, Icon: Shirt,
    status: [
      ['Checking the awards dress code', [1], [w.awards]],
      ['Lisbon added to March', [2], [w.lisbon]],
      ['Roz is choosing your awards outfit', [1], [w.awards]],
    ],
  },
  {
    role: 'Concierge', job: 'Orders and tailoring', Mock: ConciergeMock, Icon: Package,
    status: [
      [w.arriving.line, [2], [w.arriving.photo]],
      [w.returned.line, [0], [w.returned.photo]],
      [w.tailor.line, [1], [w.tailor.photo]],
    ],
  },
];

/** One card changes every TURN ms, so with three cards each line holds for about five seconds */
const TURN = 1700;

/** On phones: what the status is about, one layer per status, fading from one to the next */
const Photos: React.FC<{ status: Status[]; state: number }> = ({ status, state }) => (
  <div className="relative col-start-1 row-span-2 row-start-1 aspect-square overflow-hidden rounded-[13px] bg-stone-100 md:hidden" aria-hidden>
    {status.map(([, , photos], i) => (
      <div
        key={i}
        className={cn(
          'absolute inset-0 flex gap-[2px] bg-white transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none',
          i === state ? 'opacity-100' : 'scale-[1.06] opacity-0',
        )}
      >
        {photos.map((src) => <img key={src} src={src} alt="" className="h-full min-w-0 flex-1 object-cover" loading="lazy" />)}
      </div>
    ))}
  </div>
);

/** On phones the icon is a badge on the photo's corner */
const ICON_PLACE =
  'max-md:relative max-md:z-10 max-md:col-start-1 max-md:row-span-2 max-md:row-start-1 max-md:h-[26px] max-md:w-[26px] max-md:self-end max-md:justify-self-end max-md:-mb-1 max-md:-mr-2 max-md:shadow-[0_0_0_4px_#fff]';
const StatusIcon: React.FC<{ state: number; Icon: typeof Search }> = ({ state, Icon }) => {
  if (state === WITH_ROZ) return <RozAvatar className={cn('crew-in h-8 w-8 ring-[1.5px] ring-gold-400 ring-offset-[1.5px]', ICON_PLACE)} />;
  const done = state === 1;
  return (
    <span className={cn('crew-in relative grid h-8 w-8 shrink-0 place-items-center rounded-full', ICON_PLACE, done ? 'bg-brand-600 text-white' : 'bg-brand-100 text-brand-600')}>
      {done ? <Check className="h-4 w-4" strokeWidth={2.4} /> : <Icon className="h-4 w-4" />}
      {!done && <span className="crew-ring absolute -inset-[3px] rounded-full border-[1.5px] border-brand-100 border-t-brand-600" />}
    </span>
  );
};

export const RozCrew: React.FC = () => {
  const reduced = useReducedMotion();
  const work = SAMPLE_CLIENTS[useImagePref()].crew;
  const crew = useMemo(() => crewFor(work), [work]);
  // A layered stack (Forager in front) that deals out into the row as it scrolls into view
  const listRef = useCollectAndSpread<HTMLUListElement>('layered');
  const rootRef = useRef<HTMLDivElement>(null);
  const [tick, setTick] = useState(0);
  // The cards take turns only while the section is on screen
  useEffect(() => {
    const root = rootRef.current;
    if (reduced || !root) return;
    let timer = 0;
    const io = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(() => setTick((n) => n + 1), TURN);
    });
    io.observe(root);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [reduced]);
  // Card i starts on state i, then moves on at every third tick, one card after another
  const states = useMemo(
    () => crew.map(({ status }, i) => (reduced ? WITH_ROZ : (i + Math.floor((tick + crew.length - 1 - i) / crew.length)) % status.length)),
    [crew, reduced, tick],
  );
  return (
    <div ref={rootRef} className="mt-10 pt-8 md:mt-12">
      <Styles />
      <CrewLine listRef={listRef} states={states} withRoz={WITH_ROZ} reduced={reduced} />
      <div data-crew-gap>
        <p className="text-center text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600">The crew</p>
        <p className="mx-auto mt-3 max-w-[38ch] text-balance text-center font-serif text-[1.35rem] leading-snug text-stone-700 md:text-[1.6rem]">
          A small AI crew takes care of the legwork. The decisions stay with Roz.
        </p>
      </div>
      <ul ref={listRef} className="relative mx-auto mt-8 grid w-full max-w-[460px] grid-cols-1 gap-4 max-md:mt-6 max-md:gap-2.5 lg:left-1/2 lg:-translate-x-1/2 lg:w-[min(1080px,calc(100vw-5rem))] xl:w-[min(1240px,calc(100vw-5rem))] 2xl:w-[min(1320px,calc(100vw-6rem))] lg:mt-14 lg:max-w-none lg:grid-cols-3 lg:gap-5">
        {crew.map(({ role, job, Mock, Icon, status }, i) => {
          const state = states[i];
          const [line, rows] = status[state];
          return (
            <li
              key={role}
              data-spread-card
              className="group/card relative flex flex-col rounded-[20px] border border-stone-200 bg-white p-4 shadow-sm will-change-transform max-md:grid max-md:grid-cols-[4.25rem_minmax(0,1fr)] max-md:gap-x-3.5 max-md:gap-y-1.5 max-md:p-2 max-md:pr-3.5"
              style={{ transformOrigin: '50% 0%' }}
            >
              {/* Where the line joins the card; shows once the line and the card are both in place */}
              <span
                aria-hidden
                className={cn(
                  'absolute left-0 top-[34px] h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 ring-[3px] ring-white transition-[opacity,background-color] duration-500 group-data-joined/card:opacity-100 motion-reduce:transition-none lg:left-1/2 lg:top-0',
                  state === WITH_ROZ ? 'bg-gold-400' : 'bg-stone-300',
                )}
              />
              <Photos status={status} state={state} />
              <div className="mb-3 px-2 max-md:col-start-2 max-md:mb-0 max-md:self-end max-md:flex max-md:items-baseline max-md:justify-between max-md:gap-3 max-md:px-0">
                <h3 className="font-serif text-[1.35rem] font-semibold leading-none text-stone-900 max-md:text-[1.25rem]">{role}</h3>
                <p className="mt-1 text-[12.5px] text-stone-500 max-md:mt-0 max-md:whitespace-nowrap max-md:text-[12px] max-[359px]:hidden">{job}</p>
              </div>
              <div className="flex-1 max-md:hidden" aria-hidden>
                <Mock lit={{ rows, roz: state === WITH_ROZ }} work={work} />
              </div>
              <div key={state} className="mx-2 mt-3 flex min-h-[50px] items-center gap-2.5 border-t border-stone-200 pt-3.5 max-md:contents" aria-hidden>
                <StatusIcon state={state} Icon={Icon} />
                <p className="crew-in text-[13px] font-medium leading-snug text-stone-900 max-md:col-start-2 max-md:self-start max-[359px]:text-[12px]">{line}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <SampleNote className="mt-4">Sample finds, dates and orders, for illustration.</SampleNote>
    </div>
  );
};

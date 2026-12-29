import React, { useRef, useState } from 'react';
import { ArrowRight, Video } from 'lucide-react';
import { CLOSETS } from '../../data/closet';
import { SAMPLE_CLIENTS } from '../../data/sampleClients';
import { cn } from '../../utils/cn';
import { useImagePref } from '../../utils/imagePref';
import { useReducedMotion } from '../sections/year/yearData';
import '../sections/year/year.css';
import { FlatLay } from '../ui/FlatLay';
import { RozAvatar } from '../ui/RozAvatar';
import { SwapPhoto } from '../ui/SwapPhoto';
import { scrollProgress, stepIn, useScrollDriven } from '../useScrollDriven';
import { PlanLine } from './PlanLine';
import { CalendarSynced, SampleNote, eyebrow, h2, headlineWidth, lede, section, wrap } from './SiteChrome';
import { RETAINER } from './shared';

/**
 * How it works, shown once: one sample client's board meeting, followed through the three steps on a single card. The intro
 * names the three steps, not the date (Dec 28): step 1 happens weeks before any date, so a date in the intro didn't connect. Until
 * Dec 27 this was a list of the steps and then a section for each, over six phone screens. The label over each title says how
 * often the step happens, because "once, every month, when it matters" is the service at a glance.
 * The same pieces run through all three pictures (the navy suit, and the knit the closet is missing), so change a side of
 * data/sampleClients.ts as a whole. The full virtual closet and the whole month's plan are on /evergreen.
 */
const STEPS = [
  {
    when: 'Once, at the start',
    title: 'Roz gets to know you',
    body: 'First, a call about your work, and what you do and don’t like to wear. Then Roz goes through your closet with you, in person or by video, and a photographer captures every piece you’re keeping.',
  },
  {
    when: 'Every month',
    title: 'Roz plans your month',
    body: 'Connect your calendar or, if it’s confidential, we’ll build one to coordinate key events. Each month Roz texts you the plan, early enough to order a piece or book the tailor.',
  },
  {
    when: 'When it matters',
    title: 'The big days get sorted in advance',
    body: 'Roz is always a text away. For special occasions, or if you’re just stuck, you and Roz go over the outfit on a video call, early enough to change anything.',
  },
];

/** Step 1: the closet, as photos taken at home. Each row turns into flat lays, then the rest pales to leave what this date
 *  needs: the suit that's there, and the empty place of the knit that isn't (steps 1–4 the rows, 5 the picks) */
const Closet: React.FC<{ step: number }> = ({ step }) => {
  const pref = useImagePref();
  const { plan, missing } = SAMPLE_CLIENTS[pref];
  const picks = plan[0].pieces;
  const picked = step >= 5;
  return (
    <>
      <p className="text-[15px] font-semibold leading-snug text-stone-900">Your virtual closet</p>
      <p className="mt-0.5 text-pretty text-[14px] leading-snug text-stone-600">Photographed for you, so you only have to show Roz your closet once.</p>
      <div className="mt-4 grid grid-cols-6 gap-1.5" aria-hidden>
        {CLOSETS[pref].map(({ pieces }, row) => pieces.map((piece) => piece === 'new-knit' ? (
          <span key={piece} className={cn('rounded-lg border border-dashed transition-colors duration-500 motion-reduce:transition-none', picked ? 'border-brand-600 bg-brand-50' : 'border-stone-300')} />
        ) : (
          <span
            key={piece}
            className={cn(
              'relative block overflow-hidden rounded-lg bg-stone-100 transition-opacity duration-500 motion-reduce:transition-none',
              picked && !picks.includes(piece) && 'opacity-35',
            )}
          >
            <FlatLay piece={piece} />
            <FlatLay
              piece={piece}
              view="snap"
              className={cn('absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none', step > row && 'opacity-0')}
            />
          </span>
        )))}
      </div>
      <dl className={cn('mt-4 space-y-1.5 text-[15px] leading-snug', stepIn(step, 5))}>
        {[['Already yours', 'The navy suit'], ['Missing', missing]].map(([term, detail]) => (
          <div key={term} className="flex gap-3">
            <dt className="w-[6.25rem] shrink-0 text-[13px] font-semibold leading-[1.6] text-brand-700">{term}</dt>
            <dd className="text-pretty text-stone-800">{detail}</dd>
          </div>
        ))}
      </dl>
    </>
  );
};

/** Step 2: the calendar, Roz's note, this date in full, the month's other dates in a line each, then the client's yes */
const Plan: React.FC<{ step: number }> = ({ step }) => {
  const [first, ...rest] = SAMPLE_CLIENTS[useImagePref()].plan;
  const show = (from: number) => stepIn(step, from);
  return (
    <>
      <div className={show(1)}><CalendarSynced /></div>
      <div className={cn('mt-3 flex items-center gap-3', show(2))}>
        <RozAvatar />
        <p className="text-[15px] leading-snug text-stone-800">
          <span className="font-semibold text-stone-900">Roz:</span> Busy month ahead. It’s all from your wardrobe, except one new knit.
        </p>
      </div>
      <div className={cn('mt-4 border-t border-stone-200 pt-3.5', show(3))}>
        <p className="mb-0.5 text-[13px] font-semibold text-brand-700">{first.when}</p>
        <PlanLine {...first} />
      </div>
      <ul className={cn('mt-3.5 divide-y divide-stone-100 border-y border-stone-200', show(4))}>
        {rest.map(({ when, what }) => (
          <li key={when} className="grid grid-cols-[5.5rem_1fr] gap-3 py-2 text-[14px] leading-snug">
            <span className="text-[13px] font-semibold leading-[1.5] text-brand-700">{when}</span>
            <span className="text-stone-800">{what}</span>
          </li>
        ))}
      </ul>
      <p className={cn('ml-auto mt-3.5 w-fit rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-[15px] leading-snug text-white', show(5))}>Perfect. Yes to the knit.</p>
    </>
  );
};

/** Step 3: the call. A still of Roz on camera, with the client's own camera in the corner; her verdict, then the outfit */
const ROZ = '/images/call/roz-selfie.webp';
const CLIENT = {
  women: '/images/call/client-rack.webp',
  men: '/images/who-are-you/02-stepped-up-men-thumb.webp',
};
const Call: React.FC<{ step: number }> = ({ step }) => {
  const pref = useImagePref();
  const { call } = SAMPLE_CLIENTS[pref];
  return (
    <>
      <div className="grid grid-cols-[44%_1fr] items-center gap-5">
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone-800">
          <img src={ROZ} width={335} height={597} alt="Roz on a video call" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[50%_20%]" />
          <span className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent via-30% to-black/10" aria-hidden />
          <p className="absolute left-2.5 top-2 flex items-center gap-1.5 text-[12px] font-semibold text-white" aria-hidden><Video size={14} /> Roz</p>
          <span className="absolute bottom-2 right-2 block w-[30%] overflow-hidden rounded-lg ring-1 ring-white/30" aria-hidden>
            <span className="relative block aspect-[3/4]"><SwapPhoto src={CLIENT[pref]} alt="" loading="lazy" decoding="async" className="object-[50%_30%]" /></span>
          </span>
        </div>
        <p className={cn('text-pretty font-serif text-[1.35rem] leading-snug text-stone-700', stepIn(step, 1))}>“{call.line}”</p>
      </div>
      <div className={cn('mt-4', stepIn(step, 2))}>
        <p className="text-[15px] font-semibold leading-snug text-stone-900">For the board meeting</p>
        <ul className="mt-2.5 grid grid-cols-4 gap-1.5">
          {call.outfit.map(({ piece, name }) => (
            <li key={piece}>
              <FlatLay piece={piece} className="rounded-lg bg-stone-100" />
              <span className="mt-1.5 block text-[12px] leading-tight text-stone-600">{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

const PICTURES = [
  { Picture: Closet, steps: 5, label: 'Sample closet photos' },
  { Picture: Plan, steps: 5, label: 'A sample monthly plan' },
  { Picture: Call, steps: 2, label: 'A sample video call' },
];
const ALL = PICTURES.map(({ steps }) => steps);

export const OneDate: React.FC = () => {
  const reduced = useReducedMotion();
  const card = useRef<HTMLOListElement>(null);
  const [played, setPlayed] = useState(() => ALL.map(() => 0));
  // Played by scrolling, both ways. Stacked, each picture follows its own place on the screen; side by side (lg) they come
  // into view together, so they play one after another
  useScrollDriven(
    reduced,
    () => {
      const pictures = Array.from(card.current?.querySelectorAll<HTMLElement>('[data-picture]') ?? []);
      if (!pictures.length) return;
      const together = window.matchMedia('(min-width: 1024px)').matches;
      const at = together ? scrollProgress(pictures[0]) * ALL.reduce((a, b) => a + b) : 0;
      let before = 0;
      const next = ALL.map((steps, i) => {
        const p = together ? Math.min(steps, Math.max(0, at - before)) : scrollProgress(pictures[i]) * steps;
        before += steps;
        return Math.round(p);
      });
      setPlayed((now) => (next.every((step, i) => step === now[i]) ? now : next));
    },
    () => setPlayed(ALL),
  );

  return (
    <section id="how" className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-200`}>
      <div className={wrap}>
        <p className={eyebrow}>How it works</p>
        <h2 className={`${h2} ${headlineWidth} mt-4`}>How Style Forage gets you ready.</h2>
        <p className={`${lede} mt-5 max-w-[56ch] text-pretty`}>
          With Evergreen, Roz plans every date on your calendar. She gets to know you and your closet first, then plans each
          month ahead and goes over the big days with you.
        </p>
        <ol
          ref={card}
          className="mt-8 divide-y divide-stone-200 rounded-[20px] border border-stone-200 bg-white shadow-sm md:mt-14 lg:grid lg:grid-cols-3 lg:grid-rows-[auto_1fr] lg:divide-x lg:divide-y-0"
        >
          {STEPS.map(({ when, title, body }, i) => {
            const { Picture, label } = PICTURES[i];
            return (
              <li key={title} className="grid gap-5 p-5 max-md:py-7 md:grid-cols-2 md:gap-10 md:p-9 lg:row-span-2 lg:grid-cols-1 lg:grid-rows-subgrid lg:gap-8 lg:p-7 xl:p-9">
                <div>
                  <div className="flex items-center gap-4">
                    <span className="font-serif text-[2.5rem] font-semibold lining-nums leading-none text-gold-600 md:text-[3.25rem]" aria-hidden>{i + 1}</span>
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-600">{when}</p>
                      <h3 className="mt-1 text-balance font-serif text-[1.4rem] font-semibold leading-tight text-stone-900">{title}</h3>
                    </div>
                  </div>
                  <p className="mt-4 text-pretty text-[15px] leading-[1.6] text-stone-600">{body}</p>
                </div>
                <div data-picture role="group" aria-label={label}><Picture step={played[i]} /></div>
              </li>
            );
          })}
        </ol>
        <SampleNote>Sample closet, plan and call, for illustration.</SampleNote>

        <div className="mt-8 md:mt-12 md:grid md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end md:gap-16">
          <p className={`${lede} max-w-[56ch] text-pretty`}>
            After the first few weeks, Evergreen takes about 15 minutes of your time in a typical month, mostly a yes or no by text. We order what you approve, book the tailor and return anything that isn’t right.
          </p>
          <p className="mt-4 text-[15px] text-stone-600 md:mt-0">
            Only one date on your mind?{' '}
            <a href="/one-event/" className="inline-flex items-center gap-1.5 whitespace-nowrap py-2 font-medium text-brand-600 transition-colors duration-200 hover:text-brand-700">
              <span className="link-thread link-thread-rest">Start with one event, ${RETAINER.event}</span>
              <ArrowRight size={14} aria-hidden className="link-arrow" />
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};

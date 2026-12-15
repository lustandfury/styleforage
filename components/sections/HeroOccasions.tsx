import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays, Check, Clock, Gift, Luggage, RefreshCw, Scissors, type LucideIcon } from 'lucide-react';

/**
 * Hero visual: one slide per occasion (trip, keynote, new role, gifts). Each pairs a photo with the
 * shortlist the team is building for it: what we found, what the member already owns, and a swap Roz made,
 * so her taste stays in the story. Slides advance on their own (paused on hover, focus, off-screen and for
 * reduced motion) and the tabs at the top of the card switch them, like switching screens in an app.
 *
 * Photos are stand-ins until Roz shoots one per occasion (a suitcase being packed, a fitting, gifts being
 * wrapped, a closet edit).
 */

type Row = {
  name: string;
  note?: string;
  /** Thumbnail; wardrobe illustrations sit on a tinted tile, photos fill it */
  img?: string;
  illustration?: boolean;
  /** For task rows (no product photo): an icon on a tinted tile, so the row reads as a step the team is on */
  icon?: LucideIcon;
  /** done = picked, swap = Roz changed it, pending = still in progress */
  state: 'done' | 'swap' | 'pending';
};

type Slide = {
  tab: string;
  title: string;
  photo: string;
  alt: string;
  /** CSS object-position for the photo, when the subject isn't centred (default: centre) */
  focus?: string;
  /** Desktop only: zoom the photo around a point, to move its subject clear of the card (which sits over the photo's left side) */
  desktopZoom?: { scale: number; origin: string };
  progress: number;
  rows: Row[];
};

/** Product thumbnails, one per item (Unsplash; see public/images/hero-items/SOURCE.txt) */
const P = '/images/hero-items';

const SLIDES: Slide[] = [
  {
    tab: 'Trip',
    title: 'Milan + Lisbon · 9 days',
    photo: '/images/trip-resort.webp',
    alt: 'Three friends in sunglasses and summer dresses under palm trees',
    focus: '50% 38%',
    desktopZoom: { scale: 1.25, origin: '0% 38%' },
    progress: 68,
    rows: [
      { name: 'Navy blazer', note: 'Already yours · goes with 6 pieces', img: `${P}/navy-blazer.webp`, state: 'done' },
      { name: 'Silk blouse', note: 'In your size at 2 stores', img: `${P}/silk-blouse.webp`, state: 'done' },
      { name: 'Ankle boots', note: 'Roz: swap for flats (Lisbon hills)', img: `${P}/ankle-boots.webp`, state: 'swap' },
      { name: 'Packing list on its way', icon: Luggage, state: 'pending' },
    ],
  },
  {
    tab: 'Keynote',
    title: 'Keynote · March 12',
    photo: '/images/keynote-speaker.webp',
    alt: 'A speaker in a camel blazer talking into a microphone',
    focus: '45% 30%',
    desktopZoom: { scale: 1.5, origin: '0% 30%' },
    progress: 82,
    rows: [
      { name: 'Black sheath dress', note: 'Reads well on camera · in your size', img: `${P}/black-sheath-dress.webp`, state: 'done' },
      { name: 'Camel coat', note: 'For the walk in · already yours', img: `${P}/camel-coat.webp`, state: 'done' },
      { name: 'Block heels', note: 'Roz: two hours on stage, go lower', img: `${P}/block-heels.webp`, state: 'swap' },
      { name: 'Tailor booked for Thursday', icon: Scissors, state: 'done' },
    ],
  },
  {
    tab: 'New role',
    title: 'New role · starts Jan 6',
    photo: '/images/new-role-laptop.webp',
    alt: 'A woman in a taupe suit and silk neck scarf, laptop under her arm',
    focus: '47% 30%',
    desktopZoom: { scale: 1.5, origin: '0% 30%' },
    progress: 40,
    rows: [
      { name: 'Wrap dress', note: 'Board days · works with 4 pieces', img: `${P}/wrap-dress.webp`, state: 'done' },
      { name: 'Navy blazer', note: 'Already yours · re-tailored', img: `${P}/navy-blazer.webp`, state: 'done' },
      { name: 'Green midi', note: 'Roz: save it for the offsite', img: `${P}/green-midi.webp`, state: 'swap' },
      { name: 'Closet edit Saturday, 10am', icon: CalendarDays, state: 'pending' },
    ],
  },
  {
    tab: 'Gifts',
    title: 'Holiday gifts · 5 people',
    photo: '/images/gifts-holiday.webp',
    alt: 'A boy kisses his mother on the cheek as she holds a wrapped gift',
    focus: '30% 40%',
    progress: 54,
    rows: [
      { name: 'Straw hat for Dana', note: 'Right on her style · $140', img: `${P}/straw-hat.webp`, state: 'done' },
      { name: 'Cashmere knit for your sister', note: 'Her size from last year · $210', img: `${P}/cashmere-knit.webp`, state: 'done' },
      { name: 'Silk scarf for your assistant', note: "Roz: something she'll actually wear", img: `${P}/silk-scarf.webp`, state: 'swap' },
      { name: 'Ready to order by Dec 18', icon: Gift, state: 'pending' },
    ],
  },
];

/** How long each occasion shows before the card moves on */
const EVERY = 4200;

export const HeroOccasions: React.FC = () => {
  const [index, setIndexRaw] = useState(0);
  /** Which way the card's screen slides: 1 = towards the next tab, -1 = back */
  const [dir, setDir] = useState<1 | -1>(1);
  const setIndex = (next: number | ((i: number) => number), auto = false) =>
    setIndexRaw((cur) => {
      const n = typeof next === 'function' ? next(cur) : next;
      if (n !== cur) setDir(auto || n > cur ? 1 : -1);
      return n;
    });
  // The white highlight slides under the active tab, like an app's segmented control
  const tabsRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number; h: number } | null>(null);
  React.useLayoutEffect(() => {
    const measure = () => {
      const btn = tabsRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[index];
      if (btn) setPill({ x: btn.offsetLeft, w: btn.offsetWidth, h: btn.offsetHeight });
    };
    measure();
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener('resize', measure);
  }, [index]);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = visible && !paused && !reduced;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length, true), EVERY);
    return () => window.clearTimeout(t);
  }, [running, index]);

  const slide = SLIDES[index];

  return (
    <div
      ref={ref}
      className="relative mx-auto max-w-[760px] lg:max-w-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative md:h-[540px] lg:h-[620px]">
        {/* Photos, stacked and cross-faded */}
        <div className="relative h-[340px] md:absolute md:left-0 md:top-0 md:h-[520px] md:w-[400px] lg:left-auto lg:right-0 lg:h-[620px] lg:w-[74%] overflow-hidden rounded-[28px] bg-sand-200">
          {SLIDES.map((s, i) => (
            <img
              key={s.tab}
              src={s.photo}
              alt={i === index ? s.alt : ''}
              aria-hidden={i !== index}
              loading={i === 0 ? 'eager' : 'lazy'}
              style={
                {
                  objectPosition: s.focus,
                  '--z': s.desktopZoom?.scale ?? 1,
                  '--zo': s.desktopZoom?.origin ?? 'center',
                } as React.CSSProperties
              }
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 lg:[transform:scale(var(--z))] lg:[transform-origin:var(--zo)] ${i === index ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}
        </div>

        {/* The shortlist the team is building for this occasion */}
        <div
          id="occasion-panel"
          role="tabpanel"
          aria-live="polite"
          className="relative -mt-20 mx-3 md:mx-0 md:mt-0 md:absolute md:right-0 md:top-[90px] md:w-[380px] lg:right-auto lg:left-0 lg:top-auto lg:bottom-12 lg:w-[350px] rounded-[22px] bg-white text-left shadow-[0_30px_60px_-30px_rgba(28,25,23,0.45)] ring-1 ring-black/[0.04] overflow-hidden"
        >
          {/* Occasion tabs, inside the card like an app's segmented control: the highlight slides to the tab you pick,
              the screen below slides in from that side, and the active tab fills as its slide plays */}
          <div className="px-3 pt-3">
            <div ref={tabsRef} role="tablist" aria-label="Occasions" className="relative flex rounded-full bg-stone-100 p-1">
              {pill && (
                <span
                  aria-hidden
                  className="occ-pill absolute top-1 bottom-1 left-0 overflow-hidden rounded-full bg-white text-sage-600 shadow-[0_1px_3px_rgba(0,0,0,0.12),0_0_0_0.5px_rgba(0,0,0,0.04)]"
                  style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
                >
                  {/* The timer traces the pill's outline, clockwise from the top left */}
                  {running && (
                    <svg key={index} className="absolute inset-0 h-full w-full" viewBox={`0 0 ${pill.w} ${pill.h}`} aria-hidden>
                      <rect
                        className="occ-tab-progress"
                        x={1}
                        y={1}
                        width={Math.max(pill.w - 2, 0)}
                        height={Math.max(pill.h - 2, 0)}
                        rx={(pill.h - 2) / 2}
                        pathLength={100}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        strokeLinecap="round"
                        style={{ animationDuration: `${EVERY}ms` }}
                      />
                    </svg>
                  )}
                </span>
              )}
              {SLIDES.map((s, i) => (
                <button
                  key={s.tab}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-controls="occasion-panel"
                  onClick={() => setIndex(i)}
                  className={`relative z-[1] flex-1 whitespace-nowrap rounded-full px-2 py-1.5 text-[13px] font-medium cursor-pointer transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-600 ${
                    i === index ? 'text-stone-900' : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {s.tab}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-baseline justify-between px-4 pt-3.5 pb-2.5 overflow-hidden">
            <span key={index} className={`font-semibold text-stone-900 text-[15px] ${dir > 0 ? 'occ-screen-next' : 'occ-screen-prev'}`}>{slide.title}</span>
            <span className="text-xs text-stone-500">building…</span>
          </div>
          <div className="mx-4 mb-1.5 h-[3px] rounded bg-stone-100">
            <div className="h-full rounded bg-sage-600 transition-[width] duration-700 ease-out" style={{ width: `${slide.progress}%` }} />
          </div>
          <ul key={index} className={dir > 0 ? 'occ-screen-next' : 'occ-screen-prev'}>
            {slide.rows.map((r, i) => (
              <li
                key={r.name}
                className={`occ-row flex items-center gap-3 border-t border-stone-100 px-4 py-2.5 ${r.state === 'pending' ? 'text-stone-400' : ''}`}
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {r.img ? (
                  <img
                    src={r.img}
                    alt=""
                    className={`h-12 w-12 shrink-0 rounded-[10px] bg-sand-100 ${r.illustration ? 'object-contain p-1' : 'object-cover'}`}
                  />
                ) : r.icon ? (
                  <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-[10px] bg-sage-50 text-sage-700">
                    <r.icon size={20} strokeWidth={1.75} />
                  </span>
                ) : (
                  <span aria-hidden className="h-12 w-12 shrink-0 rounded-[10px] bg-stone-50" />
                )}
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block text-[15px] text-stone-900 font-medium">{r.name}</span>
                  {r.note && <span className="block text-xs text-stone-500 truncate">{r.note}</span>}
                </span>
                {r.state === 'done' && (
                  <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full bg-sage-600 text-white" aria-label="Picked">
                    <Check size={13} strokeWidth={3} />
                  </span>
                )}
                {r.state === 'swap' && (
                  <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full bg-stone-100 text-stone-500" aria-label="Swapped by Roz">
                    <RefreshCw size={12} strokeWidth={2.5} />
                  </span>
                )}
                {r.state === 'pending' && (
                  <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full border border-dashed border-stone-300 text-stone-400" aria-label="In progress">
                    <Clock size={12} strokeWidth={2.5} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

    </div>
  );
};

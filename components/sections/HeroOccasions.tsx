import React, { useEffect, useRef, useState } from 'react';
import { Check, RefreshCw } from 'lucide-react';

/**
 * Hero visual: one slide per occasion (trip, keynote, gifts, new role). Each pairs a photo with the
 * shortlist the team is building for it: what we found, what the member already owns, and a swap Roz made,
 * so her taste stays in the story. Slides advance on their own (paused on hover, focus, off-screen and for
 * reduced motion) and the tabs underneath switch them.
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
  /** done = picked, swap = Roz changed it, pending = still in progress */
  state: 'done' | 'swap' | 'pending';
};

type Slide = { tab: string; title: string; photo: string; alt: string; progress: number; rows: Row[] };

const W = '/images/wardrobe';

const SLIDES: Slide[] = [
  {
    tab: 'Trip',
    title: 'Milan + Lisbon · 9 days',
    photo: '/images/vacation-wardrobe.jpg',
    alt: 'Clothes laid out for a trip',
    progress: 68,
    rows: [
      { name: 'Navy blazer', note: 'Already yours · goes with 6 pieces', img: '/images/first-look/blazer.jpg', state: 'done' },
      { name: 'Silk blouse', note: 'In your size at 2 stores', img: '/images/first-look/blouse.jpg', state: 'done' },
      { name: 'Ankle boots', note: 'Roz: swap for flats (Lisbon hills)', img: '/images/first-look/boots.jpg', state: 'swap' },
      { name: 'Packing list on its way', state: 'pending' },
    ],
  },
  {
    tab: 'Keynote',
    title: 'Keynote · March 12',
    photo: '/images/special-events-wardrobe.webp',
    alt: 'An outfit chosen for a big event',
    progress: 82,
    rows: [
      { name: 'Black sheath dress', note: 'Reads well on camera · in your size', img: `${W}/little-black-dress.webp`, illustration: true, state: 'done' },
      { name: 'Camel coat', note: 'For the walk in · already yours', img: `${W}/camel-coat.webp`, illustration: true, state: 'done' },
      { name: 'Block heels', note: 'Roz: two hours on stage, go lower', img: '/images/first-look/boots.jpg', state: 'swap' },
      { name: 'Tailor booked for Thursday', state: 'done' },
    ],
  },
  {
    tab: 'Gifts',
    title: 'Holiday gifts · 5 people',
    photo: '/images/hero-image.webp',
    alt: 'A rail of soft neutral clothes',
    progress: 54,
    rows: [
      { name: 'Straw hat for Dana', note: 'Right on her style · $140', img: `${W}/sun-hat.webp`, illustration: true, state: 'done' },
      { name: 'Cashmere knit for your sister', note: 'Her size from last year · $210', img: `${W}/blue-top.webp`, illustration: true, state: 'done' },
      { name: 'For your assistant', note: "Roz: something she'll actually wear", img: `${W}/mustard-skirt.webp`, illustration: true, state: 'swap' },
      { name: 'Ready to order by Dec 18', state: 'pending' },
    ],
  },
  {
    tab: 'New role',
    title: 'New role · starts Jan 6',
    photo: '/images/closet overhaul.avif',
    alt: 'Hands going through a rail of shirts',
    progress: 40,
    rows: [
      { name: 'Wrap dress', note: 'Board days · works with 4 pieces', img: `${W}/wrap-dress.webp`, illustration: true, state: 'done' },
      { name: 'Navy blazer', note: 'Already yours · re-tailored', img: '/images/first-look/blazer.jpg', state: 'done' },
      { name: 'Green midi', note: 'Roz: save it for the offsite', img: `${W}/green-dress.webp`, illustration: true, state: 'swap' },
      { name: 'Closet edit Saturday, 10am', state: 'pending' },
    ],
  },
];

const EVERY = 5200;

export const HeroOccasions: React.FC = () => {
  const [index, setIndex] = useState(0);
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
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), EVERY);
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
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === index ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}

          {/* Occasion tabs: a frosted pill on the photo's top edge, like story controls; the active one fills as its slide plays */}
          <div className="absolute inset-x-0 top-3 md:top-4 flex justify-center px-3">
            <div role="tablist" aria-label="Occasions" className="flex gap-0.5 rounded-full bg-stone-900/30 p-1 backdrop-blur-md ring-1 ring-white/15">
              {SLIDES.map((s, i) => (
                <button
                  key={s.tab}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-controls="occasion-panel"
                  onClick={() => setIndex(i)}
                  className={`relative overflow-hidden whitespace-nowrap rounded-full px-3 md:px-3.5 py-1.5 text-[13px] font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    i === index ? 'bg-white text-stone-900 shadow-sm' : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {s.tab}
                  {i === index && running && (
                    <span key={index} aria-hidden className="occ-tab-progress absolute bottom-0 left-0 h-[2px] bg-stone-900/25" style={{ animationDuration: `${EVERY}ms` }} />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* The shortlist the team is building for this occasion */}
        <div
          id="occasion-panel"
          role="tabpanel"
          aria-live="polite"
          className="relative -mt-20 mx-3 md:mx-0 md:mt-0 md:absolute md:right-0 md:top-[90px] md:w-[380px] lg:right-auto lg:left-0 lg:top-auto lg:bottom-12 lg:w-[350px] rounded-[22px] bg-white text-left shadow-[0_30px_60px_-30px_rgba(28,25,23,0.45)] ring-1 ring-black/[0.04] overflow-hidden"
        >
          <div className="flex items-baseline justify-between px-4 pt-4 pb-2.5">
            <span className="font-semibold text-stone-900 text-[15px]">{slide.title}</span>
            <span className="text-xs text-stone-500">building…</span>
          </div>
          <div className="mx-4 mb-1.5 h-[3px] rounded bg-stone-100">
            <div className="h-full rounded bg-sage-600 transition-[width] duration-700 ease-out" style={{ width: `${slide.progress}%` }} />
          </div>
          <ul key={index}>
            {slide.rows.map((r, i) => (
              <li
                key={r.name}
                className={`occ-row flex items-center gap-3 border-t border-stone-100 px-4 py-2.5 ${r.state === 'pending' ? 'text-stone-400' : ''}`}
                style={{ animationDelay: `${i * 140}ms` }}
              >
                {r.img ? (
                  <img
                    src={r.img}
                    alt=""
                    className={`h-12 w-12 shrink-0 rounded-[10px] bg-sand-100 ${r.illustration ? 'object-contain p-1' : 'object-cover'}`}
                  />
                ) : (
                  <span className="h-12 w-12 shrink-0 rounded-[10px] bg-stone-50" />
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
              </li>
            ))}
          </ul>
        </div>
      </div>

    </div>
  );
};

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Quote, ArrowLeft, ArrowRight } from 'lucide-react';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { EditorialSectionHeader } from '../EditorialSectionHeader';
import { RozNote } from './RozNote';
import { useCollectAndSpread } from '../useCollectAndSpread';

// Fictional draft testimonials for visual review. Replace with approved client quotes before publishing.
const originalTestimonials = [
  {
    id: 1,
    name: "Maya Chen",
    role: "Founder · keynote speaker",
    text: "I had a keynote, investor meetings and two days of travel in one week. Roz planned around pieces I already owned, and I felt ready for every room without packing half my closet.",
  },
  {
    id: 2,
    name: "Daniel Brooks",
    role: "Partner · frequent traveler",
    text: "I used to leave outfit decisions until the night before a client meeting. Now I get a clear plan, know why each combination works, and only buy something when there’s a real gap.",
  },
  {
    id: 3,
    name: "Priya Shah",
    role: "Executive · new role",
    text: "Starting a new role meant being on camera and meeting clients every day. The plan helped me use what I had, fill a few gaps thoughtfully, and still feel like myself.",
  },
];

type T = (typeof originalTestimonials)[number];
const N = originalTestimonials.length;

// A slightly messy pile: each card's tilt and nudge while stacked (all land straight once dealt out)
const PILE = [
  { r: -3, x: -6, y: 4 },
  { r: 5, x: 10, y: -6 },
  { r: -7, x: -14, y: 10 },
  { r: 8, x: 16, y: 2 },
  { r: -2, x: 2, y: -10 },
];

const useMedia = (q: string) => {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
};

const Card: React.FC<{ t: T; className?: string }> = ({ t, className = '' }) => (
  <figure className={`relative h-full bg-white rounded-2xl md:rounded-3xl border border-stone-200 p-6 md:p-8 flex flex-col shadow-[0_10px_30px_-12px_rgba(0,0,0,0.18)] ${className}`}>
    <Quote className="text-sage-500/40 mb-3" size={28} aria-hidden />
    <blockquote className="font-sans text-stone-700 leading-relaxed md:font-light italic text-base md:text-lg flex-grow">
      "{t.text}"
    </blockquote>
    <figcaption className="pt-5 mt-5 border-t border-stone-100">
      <span className="block font-serif font-bold text-lg text-stone-900 leading-tight">{t.name}</span>
      <span className="text-xs text-sage-600 uppercase tracking-[0.2em] font-semibold mt-1 block">{t.role}</span>
    </figcaption>
  </figure>
);

/**
 * Desktop: the quotes start as a messy pile and deal out into the masonry grid as the section scrolls up.
 * Tied to scroll position (no pinning, no scroll-jacking); scrolling back up gathers them again.
 * The end state is every quote readable at once, as before.
 */
const FanGrid: React.FC = () => {
  const listRef = useCollectAndSpread<HTMLUListElement>();

  return (
    <ul ref={listRef} className="relative columns-2 lg:columns-3 gap-6" aria-label="Client testimonials">
      {originalTestimonials.map((t) => (
        <li
          key={t.id}
          data-spread-card
          className="relative break-inside-avoid mb-6 will-change-transform"
          style={{ transformOrigin: '50% 60%' }}
        >
          <Card t={t} />
        </li>
      ))}
      <li className="relative break-inside-avoid mb-6 p-2 md:p-4 flex items-center min-h-[12rem]">
        <RozNoteRotor />
      </li>
    </ul>
  );
};

/**
 * Phones: a deck. Swipe the top card away (or tap the arrows) and it tucks under the pile.
 * All cards share one grid cell, so the deck is as tall as the longest quote and nothing is clipped.
 */
const Deck: React.FC = () => {
  const [front, setFront] = useState(0);
  const [drag, setDrag] = useState(0);
  const [flying, setFlying] = useState<0 | 1 | -1>(0);
  const startX = useRef<number | null>(null);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');

  const go = useCallback(
    (dir: 1 | -1) => {
      if (reduced) {
        setFront((f) => (f + dir + N) % N);
        return;
      }
      setFlying(dir);
      window.setTimeout(() => {
        setFront((f) => (f + dir + N) % N);
        setFlying(0);
        setDrag(0);
      }, 260);
    },
    [reduced],
  );

  const onDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (startX.current !== null) setDrag(e.clientX - startX.current);
  };
  const onUp = () => {
    if (startX.current === null) return;
    startX.current = null;
    if (Math.abs(drag) > 70) go(drag < 0 ? 1 : -1);
    else setDrag(0);
  };

  return (
    <div>
      <ul className="grid pt-2 pb-6" aria-label="Client testimonials" aria-live="polite">
        {originalTestimonials.map((t, i) => {
          const depth = (i - front + N) % N;
          const isTop = depth === 0;
          const pile = PILE[i % PILE.length];
          let transform = `translateY(${depth * 14}px) scale(${1 - depth * 0.05}) rotate(${depth === 0 ? 0 : pile.r * 0.8}deg)`;
          if (isTop && flying) transform = `translateX(${flying === 1 ? -120 : 120}%) rotate(${flying === 1 ? -12 : 12}deg)`;
          else if (isTop && drag) transform = `translateX(${drag}px) rotate(${drag / 18}deg)`;
          return (
            <li
              key={t.id}
              aria-hidden={!isTop}
              className={`[grid-area:1/1] select-none ${isTop ? 'cursor-grab active:cursor-grabbing touch-pan-y' : 'pointer-events-none'}`}
              style={{
                transform,
                zIndex: N - depth,
                opacity: depth > 2 ? 0 : 1,
                transition: (isTop && drag && !flying) || reduced ? 'none' : 'transform 300ms cubic-bezier(.2,.8,.2,1), opacity 300ms',
              }}
              onPointerDown={isTop ? onDown : undefined}
              onPointerMove={isTop ? onMove : undefined}
              onPointerUp={isTop ? onUp : undefined}
              onPointerCancel={isTop ? onUp : undefined}
            >
              <Card t={t} />
            </li>
          );
        })}
      </ul>
      <div className="flex items-center justify-between mt-2">
        <button
          type="button"
          onClick={() => go(-1)}
          className="cursor-pointer w-11 h-11 rounded-full border border-stone-300 flex items-center justify-center text-stone-700"
          aria-label="Previous testimonial"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex gap-1.5" aria-hidden>
          {originalTestimonials.map((t, i) => (
            <span key={t.id} className={`h-1.5 rounded-full transition-all ${i === front ? 'w-5 bg-sage-500' : 'w-1.5 bg-stone-300'}`} />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          className="cursor-pointer w-11 h-11 rounded-full border border-stone-300 flex items-center justify-center text-stone-700"
          aria-label="Next testimonial"
        >
          <ArrowRight size={18} />
        </button>
      </div>
      <p className="text-xs text-stone-500 mt-3 text-center" aria-hidden>Swipe the card for the next story</p>
    </div>
  );
};

// Short texts from Roz, one at a time in the gap. Roz's own voice, not client quotes.
const rozMessages = [
  "Board meeting, keynote, dinner after. I’ll build each look around what’s already in your closet.",
  "Three cities this month? Let’s plan a small wardrobe that works for every stop.",
  "Your new role calls for a few changes. We’ll start with what you own and fill only the gaps.",
  "Camera day coming up. I’ll make sure your outfit feels like you and works on screen.",
  "When the calendar fills up, your wardrobe plan keeps pace.",
  "I’ll send the look, the reason behind each choice, and options for anything missing.",
  "Big week ahead? Send me the dates and I’ll take care of the wardrobe details.",
];

// One note, picked at random on each page load (no rotation). Same texting animation as "How I'm paid".
const RozNoteRotor: React.FC = () => {
  const [text] = useState(() => rozMessages[Math.floor(Math.random() * rozMessages.length)]);
  return <RozNote text={text} className="max-w-none" />;
};

export const Testimonials: React.FC = () => {
  const desktop = useMedia('(min-width: 768px)');
  return (
    <section id="testimonials" className="pt-16 md:pt-24 pb-4 relative scroll-mt-20">
      <div className="container mx-auto max-w-[1400px] px-4 relative z-10">
        <FadeInOnScroll>
          <EditorialSectionHeader
            number="07"
            label="Testimonials"
            heading="In our clients’ words"
            description="Real stories from real wardrobes."
          />
        </FadeInOnScroll>
        {desktop ? <FanGrid /> : <Deck />}
        {!desktop && <div className="mt-10"><RozNoteRotor /></div>}
      </div>
    </section>
  );
};

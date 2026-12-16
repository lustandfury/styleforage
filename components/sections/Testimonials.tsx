import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Quote, ArrowLeft, ArrowRight } from 'lucide-react';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { EditorialSectionHeader } from '../EditorialSectionHeader';

// Ordered and labelled by the moment each client was in (not the old service names), so visitors see themselves
const originalTestimonials = [
  {
    id: 2,
    name: "Ellen Bayley",
    role: "Confident again",
    text: "I loved working with Roz because she knows fashion and she knew the right fashion for me. She thrives on helping people look and feel good. Her sweet personality and non-judgemental approach made the wardrobe consultation and in-store shop a delightful experience! My family says I've never looked so beautiful and confident.",
  },
  {
    id: 1,
    name: "Christine Kwok",
    role: "Dressing for life as a mom",
    text: "Working with Roslyn was lovely. Online, she knew exactly what I wanted and sent me a few suggestions. In person, it was like chatting with a girlfriend and she was able to find me pieces that go together nicely as well as work with my existing wardrobe. As a mom herself, Roslyn understands the types of clothes moms need to be in, but she's able to find pieces that are stylish.",
  },
  {
    id: 3,
    name: "Kirsten Almon",
    role: "The best buys first",
    text: "Just had a chance to look at everything and you've totally nailed it! Thank you for all of the info and suggestions – I love that you also noted what would be best buys to begin with. I want it all!!",
  },
  {
    id: 4,
    name: "Lisa Ketchmark",
    role: "A wardrobe within budget",
    text: "I had a great experience shopping with Roz. She was very organized with outfits picked out in multiple stores. She helped me expand my wardrobe, within my budget, and made the experience fun. It was so worth the investment and my closet thanks her.",
  },
  {
    id: 5,
    name: "Amanda Magee",
    role: "Her team's professional image",
    text: "Roslyn came and talked to my team about their professional image and they were very receptive. I have noticed that they have uplevelled their style in the days since her visit. Roslyn is professional, engaging, and truly knows how to connect with a brand's vision.",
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

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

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
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const deltas = useRef<{ x: number; y: number }[]>([]);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');

  const paint = useCallback(() => {
    const ul = listRef.current;
    if (!ul) return;
    const vh = window.innerHeight;
    const top = ul.getBoundingClientRect().top;
    // 0 when the list's top enters the lower part of the screen, 1 once it reaches the upper third
    const p = reduced ? 1 : clamp((vh * 0.9 - top) / (vh * 0.55));
    itemRefs.current.forEach((li, i) => {
      if (!li) return;
      // bottom of the pile leaves first, the top card last
      const start = ((N - 1 - i) / N) * 0.35;
      const local = easeOut(clamp((p - start) / 0.65));
      const k = 1 - local;
      const d = deltas.current[i] || { x: 0, y: 0 };
      const pile = PILE[i % PILE.length];
      li.style.transform = `translate3d(${(d.x + pile.x) * k}px, ${(d.y + pile.y) * k}px, 0) rotate(${pile.r * k}deg) scale(${1 - 0.04 * k})`;
      li.style.zIndex = String(local >= 1 ? 1 : N - i + 1);
    });
  }, [reduced]);

  const measure = useCallback(() => {
    const ul = listRef.current;
    if (!ul) return;
    const items = itemRefs.current.filter(Boolean) as HTMLLIElement[];
    // offsetLeft/Top ignore transforms, so these are the dealt-out (final) positions
    const minH = Math.min(...items.map((li) => li.offsetHeight));
    const cx = ul.clientWidth / 2;
    const cy = minH / 2 + 24;
    deltas.current = itemRefs.current.map((li) =>
      li ? { x: cx - (li.offsetLeft + li.offsetWidth / 2), y: cy - (li.offsetTop + li.offsetHeight / 2) } : { x: 0, y: 0 },
    );
    paint();
  }, [paint]);

  useLayoutEffect(() => {
    measure();
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(paint);
    };
    const ro = new ResizeObserver(measure);
    if (listRef.current) ro.observe(listRef.current);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, [measure, paint]);

  return (
    <ul ref={listRef} className="relative columns-2 lg:columns-3 gap-6" aria-label="Client testimonials">
      {originalTestimonials.map((t, i) => (
        <li
          key={t.id}
          ref={(el) => (itemRefs.current[i] = el)}
          className="relative break-inside-avoid mb-6 will-change-transform"
          style={{ transformOrigin: '50% 60%' }}
        >
          <Card t={t} />
        </li>
      ))}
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

// Short texts from Roz, rotating in the gap. Roz's own voice, not client quotes.
const rozMessages = [
  { label: "Handled", text: "Your closet needs someone who knows it. Text me and I'll take it from there." },
  { label: "Travel", text: "One carry-on, the right look for every room." },
  { label: "Body changing", text: "Looking good now, not someday. We go in stages, so you never buy it twice." },
  { label: "New role", text: "New job, new room, same you." },
  { label: "Big event", text: "One occasion, one outfit, and you feel like yourself in it." },
  { label: "Learning the why", text: "Every pick comes with the why, so you learn your own rules." },
  { label: "Roz on call", text: "Text me when life changes and we'll sort it out." },
];

const RozRotator: React.FC = () => {
  const [i, setI] = useState(0);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % rozMessages.length), 6000);
    return () => window.clearInterval(id);
  }, [reduced]);

  const m = rozMessages[i];
  return (
    <figure className="mt-10 md:mt-14 mx-auto max-w-xl bg-white rounded-2xl md:rounded-3xl border border-stone-200 p-6 md:p-8 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.18)]">
      <div className="flex items-center gap-3">
        <img src="/images/roz-avatar.jpg" alt="" width={36} height={36} className="w-9 h-9 rounded-full object-cover" />
        <span className="text-xs font-medium text-stone-500">A note from Roz</span>
      </div>
      <div className="mt-4 min-h-[5.5rem] flex flex-col justify-center" aria-live="polite">
        <p key={i} className="transition-opacity duration-500 font-serif text-xl md:text-2xl text-stone-900 leading-snug">
          {m.text}
        </p>
        <span className="mt-3 text-xs text-sage-600 uppercase tracking-[0.2em] font-semibold">{m.label}</span>
      </div>
      <div className="flex gap-2 mt-5" role="group" aria-label="Choose a note from Roz">
        {rozMessages.map((r, n) => (
          <button
            key={r.label}
            type="button"
            onClick={() => setI(n)}
            aria-label={`Show note: ${r.label}`}
            aria-pressed={n === i}
            className={`cursor-pointer h-1.5 rounded-full transition-all ${n === i ? 'w-5 bg-sage-500' : 'w-1.5 bg-stone-300'}`}
          />
        ))}
      </div>
    </figure>
  );
};

export const Testimonials: React.FC = () => {
  const desktop = useMedia('(min-width: 768px)');
  return (
    <section id="testimonials" className="pt-16 md:pt-24 pb-4 relative scroll-mt-20">
      <div className="container mx-auto px-4 relative z-10">
        <FadeInOnScroll>
          <EditorialSectionHeader
            number="07"
            label="Testimonials"
            heading="Client Love"
            description="Real stories from real wardrobes."
          />
        </FadeInOnScroll>
        {desktop ? <FanGrid /> : <Deck />}
        <RozRotator />
      </div>
    </section>
  );
};

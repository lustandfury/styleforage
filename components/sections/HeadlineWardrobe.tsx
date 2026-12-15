import React, { useEffect, useState } from 'react';

/**
 * Clothes tucked into the headline (modelled on Mobbin's hero, which slots app icons between words).
 * Each slot's space is there from the start (so the headline never reflows); a tile pops into it a beat after
 * the page loads, then cycles through garments with a soft blur-and-scale swap, slots taking turns. Tap a slot to see the next piece. Decorative only: the headline still reads as text.
 * Pieces are product photos from public/images/hero-items (Unsplash): most from the hero card's shortlist, plus menswear (oxfords, a suit jacket) so men see themselves too.
 */
const WARDROBE = [
  'camel-coat',
  'oxford-shoes',
  'suit-jacket',
  'straw-hat',
  'navy-blazer',
  'ankle-boots',
  'green-midi',
  'cashmere-knit',
  'wrap-dress',
  'block-heels',
  'silk-blouse',
].map((n) => `/images/hero-items/${n}.webp`);

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const WardrobeSlot: React.FC<{
  start: number;
  openDelay: number;
  every?: number;
  /** Where in the cycle this slot changes (0–1 of `every`), so slots never change at the same moment */
  phase?: number;
  className?: string;
}> = ({ start, openDelay, every = 3000, phase = 0, className = '' }) => {
  const [i, setI] = useState(start % WARDROBE.length);
  const [prev, setPrev] = useState<number | null>(null);

  const next = () => {
    setI((cur) => {
      setPrev(cur);
      return (cur + 1) % WARDROBE.length;
    });
  };

  useEffect(() => {
    if (reducedMotion()) return;
    // Slots change one after another, not all at once
    let timer: number | undefined;
    const kick = window.setTimeout(() => {
      next();
      timer = window.setInterval(next, every);
    }, openDelay + 1400 + Math.round(every * phase));
    return () => {
      window.clearTimeout(kick);
      if (timer) window.clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <span className={`wardrobe-slot ${className}`} data-open-delay={openDelay} aria-hidden>
      <button type="button" tabIndex={-1} onClick={next} className="wardrobe-tile" style={{ animationDelay: `${openDelay}ms` }}>
        {prev !== null && <img key={`p${prev}-${i}`} src={WARDROBE[prev]} alt="" draggable={false} className="wardrobe-img wardrobe-out" />}
        <img key={`c${i}`} src={WARDROBE[i]} alt="" draggable={false} className={`wardrobe-img ${prev !== null ? 'wardrobe-in' : ''}`} />
      </button>
    </span>
  );
};

/** Preload the pieces so the first swaps don't flash */
export const usePreloadWardrobe = () => {
  useEffect(() => {
    WARDROBE.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);
};

/**
 * The headline with its wardrobe slots, and Mobbin's "gap opening" without any reflow.
 *
 * The slots' full width is part of the layout from the first paint, so line breaks are fixed. To still show the
 * gap opening, the words on each slot's line start nudged together over the gap (measured before the first paint:
 * half the gap from each side when the text is centred, all of it from the right when it's left-aligned), then
 * glide apart as the tile pops in. Only transforms move, so nothing else on the page shifts.
 */
/** 'br' breaks on tablet and up, 'brm' on phones only */
type Part = string | { slot: number; openDelay: number; phase?: number } | 'br' | 'brm';

export const WardrobeHeadline: React.FC<{ parts: Part[]; className?: string; style?: React.CSSProperties }> = ({ parts, className, style }) => {
  const ref = React.useRef<HTMLHeadingElement>(null);

  React.useLayoutEffect(() => {
    const h1 = ref.current;
    if (!h1 || reducedMotion()) return;
    const words = [...h1.querySelectorAll<HTMLElement>('[data-word]')];
    const slots = [...h1.querySelectorAll<HTMLElement>('.wardrobe-slot')];
    const css = getComputedStyle(h1);
    const centred = css.textAlign === 'center';
    const lineHeight = parseFloat(css.lineHeight) || parseFloat(css.fontSize);
    const shifts = new Map<HTMLElement, { x: number; delay: number }>();
    slots.forEach((slot) => {
      const s = slot.getBoundingClientRect();
      if (!s.width) return; // hidden on phones: no gap to open, words stay put
      // Closed = one ordinary space between the words: the slot's width plus the space beside it
      const before = slot.previousElementSibling?.getBoundingClientRect();
      const space = before && Math.abs(before.top - s.top) < lineHeight ? Math.max(0, s.left - before.right) : 0;
      const gap = s.width + space;
      const delay = Number(slot.dataset.openDelay || 0);
      words.forEach((w) => {
        const r = w.getBoundingClientRect();
        if (Math.abs(r.top - s.top) > lineHeight / 2) return; // a different line
        const x = r.left < s.left ? (centred ? gap / 2 : 0) : centred ? -gap / 2 : -gap;
        const cur = shifts.get(w) ?? { x: 0, delay };
        shifts.set(w, { x: cur.x + x, delay });
      });
    });
    const timers: number[] = [];
    shifts.forEach(({ x, delay }, w) => {
      if (!x) return;
      w.style.transform = `translateX(${x}px)`;
      timers.push(
        window.setTimeout(() => {
          w.style.transition = 'transform 0.55s cubic-bezier(0.2, 0.8, 0.2, 1)';
          w.style.transform = '';
        }, delay),
      );
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <h1 ref={ref} className={className} style={style}>
      {parts.map((p, i) =>
        p === 'br' ? (
          <br key={i} className="hidden md:block" />
        ) : p === 'brm' ? (
          <br key={i} className="md:hidden" />
        ) : typeof p === 'string' ? (
          <React.Fragment key={i}>
            <span data-word className="inline-block">
              {p}
            </span>{' '}
          </React.Fragment>
        ) : (
          <React.Fragment key={i}>
            <WardrobeSlot start={p.slot} openDelay={p.openDelay} phase={p.phase} />{' '}
          </React.Fragment>
        ),
      )}
    </h1>
  );
};

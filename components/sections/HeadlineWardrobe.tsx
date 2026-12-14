import React, { useEffect, useState } from 'react';

/**
 * Clothes tucked into the headline (modelled on Mobbin's hero, which slots app icons between words).
 * Each slot's space is there from the start (so the headline never reflows); a tile pops into it a beat after
 * the page loads, then cycles through garments with a soft blur-and-scale swap, slots taking turns. Tap a slot to see the next piece. Decorative only: the headline still reads as text.
 * Garments are cut from the "paper doll clothes set" illustration (public/images/wardrobe).
 */
const WARDROBE = [
  'floral-dress',
  'camel-coat',
  'little-black-dress',
  'sun-hat',
  'wrap-dress',
  'mustard-skirt',
  'green-dress',
  'blue-top',
  'sundress',
].map((n) => `/images/wardrobe/${n}.webp`);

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
    <span className={`wardrobe-slot ${className}`} aria-hidden>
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

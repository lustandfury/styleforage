import { useLayoutEffect, useRef } from 'react';

const STACK_OFFSETS = [
  { rotation: -3, x: -6, y: 4 },
  { rotation: 5, x: 10, y: -6 },
  { rotation: -7, x: -14, y: 10 },
];

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function useCollectAndSpread<List extends HTMLUListElement | HTMLOListElement>() {
  const listRef = useRef<List>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const cards = Array.from(list.querySelectorAll<HTMLLIElement>(':scope > [data-spread-card]'));
    if (!cards.length) return;

    const motion = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
    let offsets: { x: number; y: number }[] = [];
    let frame = 0;

    const paint = () => {
      const viewport = window.innerHeight;
      const progress = clamp((viewport * 0.9 - list.getBoundingClientRect().top) / (viewport * 0.55));

      cards.forEach((card, index) => {
        if (!motion.matches || progress === 1) {
          card.style.removeProperty('transform');
          card.style.removeProperty('z-index');
          return;
        }

        const start = ((cards.length - 1 - index) / cards.length) * 0.35;
        const remaining = Math.pow(1 - clamp((progress - start) / 0.65), 3);
        const offset = offsets[index];
        const stack = STACK_OFFSETS[index % STACK_OFFSETS.length];

        card.style.transform = `translate3d(${(offset.x + stack.x) * remaining}px, ${(offset.y + stack.y) * remaining}px, 0) rotate(${stack.rotation * remaining}deg) scale(${1 - 0.04 * remaining})`;
        card.style.zIndex = String(remaining === 0 ? 1 : cards.length - index + 1);
      });
    };

    const measure = () => {
      // Layout offsets stay fixed while the cards are transformed.
      const centerX = list.clientWidth / 2;
      const centerY = Math.min(...cards.map((card) => card.offsetHeight)) / 2 + 24;
      offsets = cards.map((card) => ({
        x: centerX - card.offsetLeft - card.offsetWidth / 2,
        y: centerY - card.offsetTop - card.offsetHeight / 2,
      }));
      paint();
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    cards.forEach((card) => observer.observe(card));
    motion.addEventListener('change', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener('change', measure);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      cards.forEach((card) => {
        card.style.removeProperty('transform');
        card.style.removeProperty('z-index');
      });
    };
  }, []);

  return listRef;
}

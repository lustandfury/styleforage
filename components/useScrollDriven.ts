import { useEffect, useRef } from 'react';

/**
 * Runs `update` on mount and then at most once a frame while the page scrolls or resizes. With reduced motion it
 * runs `still` once instead (show the finished state).
 */
export const useScrollDriven = (reduced: boolean, update: () => void, still: () => void) => {
  const fns = useRef({ update, still });
  fns.current = { update, still };
  useEffect(() => {
    if (reduced) {
      fns.current.still();
      return;
    }
    let frame = 0;
    const run = () => {
      frame = 0;
      fns.current.update();
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(run);
    };
    run();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reduced]);
};

/**
 * How far an element has risen through the viewport, 0–1: 0 as its top edge comes into view, 1 once all of it is on
 * screen (or, when it's taller than the screen, once its top nears the top), so a scroll-played sequence always
 * finishes while it's still easy to read.
 */
export const scrollProgress = (el: HTMLElement, from = 0.88): number => {
  const { top, height } = el.getBoundingClientRect();
  const { start, end } = scrollSpan(height, from);
  return Math.min(1, Math.max(0, (start - top) / Math.max(1, start - end)));
};

/** Where `scrollProgress` begins and finishes: the positions of the element's top edge, px. */
export const scrollSpan = (height: number, from: number) => {
  const vh = window.innerHeight;
  const start = vh * from; // `from`: where the top edge must reach (fraction of the viewport) before it begins
  return { start, end: Math.max(vh * 0.95 - height, vh * 0.12) };
};

/** Fade-and-rise classes for a scroll-played step: shown once `step` reaches `from`. */
export const stepIn = (step: number, from: number) =>
  `transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${step >= from ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'}`;

import React, { useEffect, useId, useRef } from 'react';
import { useReducedMotion } from '../sections/year/yearData';
import { FRONT_FRUIT, FRUIT, FRUIT_STROKE, HAND_LINES, HAND_SILHOUETTE, SEEDS } from './markArt';

/**
 * The wordmark at page width, for the footer. As it comes on screen the hand rises from the page's bottom edge to
 * take hold of the fruit. Off screen it resets, so it plays again next time.
 *
 * The mark takes the letters' colour, like Wordmark's. The hand's silhouette is cut out of the fruit, so the fruit never
 * shows through it and any background works. The parent must clip whatever hangs below the page's edge, and cut the arm
 * where the drawing's own end starts to close (y 639 in the art), so it never looks severed.
 *
 * Reduced motion: the finished mark, still.
 */

const SHEET = { x: -40, y: -40, width: 440, height: 780 };

const DURATION = 1300;
const HIDDEN = 470; // how far down the hand starts, in art units: out of sight below the page's edge
/** The hand's offset, `t` from 0 (out of sight) to 1 (the logo): quick off the mark, then a long settle, like the house easing */
const dropAt = (t: number) => HIDDEN * (1 - t) ** 4;

export const ReachMark: React.FC = () => {
  const id = useId().replace(/:/g, '');
  const reduced = useReducedMotion();
  const box = useRef<HTMLSpanElement>(null);
  const hand = useRef<SVGGElement>(null);

  useEffect(() => {
    const draw = (t: number) => hand.current?.setAttribute('transform', `translate(0 ${dropAt(t).toFixed(2)})`);
    if (reduced) {
      draw(1);
      return;
    }
    let frame = 0;
    let played = false;
    draw(0);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) {
          cancelAnimationFrame(frame);
          played = false;
          draw(0);
        } else if (e.intersectionRatio >= 0.55 && !played) {
          played = true;
          const start = performance.now();
          const step = (now: number) => {
            const t = Math.min(1, Math.max(0, (now - start) / DURATION));
            draw(t);
            if (t < 1) frame = requestAnimationFrame(step);
          };
          frame = requestAnimationFrame(step);
        }
      },
      { threshold: [0, 0.55] },
    );
    if (box.current) io.observe(box.current);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [reduced]);

  return (
    // The same optical spacing as Wordmark (FoilMark.tsx)
    <span ref={box} className="flex items-center whitespace-nowrap">
      <span className="mr-[-0.14em]">Style</span>
      <span className="sr-only"> </span>
      <span aria-hidden className="relative mx-[0.24em] inline-block aspect-[245/329] h-[1.38em] -translate-y-[0.04em] translate-x-[0.05em]">
        <svg viewBox="-5 -5 245 329" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <mask id={`${id}m`} maskUnits="userSpaceOnUse" {...SHEET}>
              {/* Back to front: the lower fruit, cut off where the upper one covers it, then the upper fruit and seeds */}
              <path d={FRUIT_STROKE} fill="none" stroke="#fff" strokeWidth="18" />
              <path d={FRONT_FRUIT} fill="#000" />
              <g fill="#fff" stroke="#fff" strokeLinejoin="round">
                <path d={FRUIT} strokeWidth="10" />
                <path d={SEEDS} strokeWidth="4" />
              </g>
              <g ref={hand} transform={`translate(0 ${HIDDEN})`}>
                <path d={HAND_SILHOUETTE} fill="#000" />
                <path d={HAND_LINES} fill="#fff" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
              </g>
            </mask>
          </defs>
          <rect {...SHEET} fill="currentColor" mask={`url(#${id}m)`} />
        </svg>
      </span>
      <span>Forage</span>
    </span>
  );
};

import React, { useEffect, useId, useRef } from 'react';
import { cn } from '../../utils/cn';
import { useReducedMotion } from '../sections/year/yearData';
import { FRUIT, FRUIT_STROKE, handAt } from './markArt';

/**
 * The wordmark at page width, for the footer. As it comes on screen the hand rises from the page's bottom edge, opens as
 * it nears the fruit, and closes to touch it; the fruit gives a little. Off screen it resets, so it plays again next time.
 *
 * Fruit and hand are cut out of one sheet of foil that never moves, so the gold runs unbroken from one into the other,
 * even while the hand is on its way. The hand's silhouette is cut out of the fruit, so the fruit never shows through it
 * and any background works. The parent must clip whatever hangs below the page's edge, and
 * cut the wrist above its cuff (y 586 in the art), so the arm never looks severed.
 *
 * Reduced motion: the finished mark, still.
 */

// FoilMark's foil, along the same 112° line across the whole mark; the bright one is for brand blue, where the browns sink
const FOIL: [number, string][] = [[0, '#6f561c'], [0.22, '#a98a3a'], [0.4, '#d8bb64'], [0.48, '#f1de9a'], [0.56, '#c9aa52'], [0.72, '#937632'], [0.86, '#6f561c'], [1, '#b3963f']];
const BRIGHT: [number, string][] = [[0, '#cfa94a'], [0.22, '#e0c169'], [0.4, '#f0d98e'], [0.48, '#fff0b8'], [0.56, '#ecd183'], [0.72, '#d6b255'], [0.86, '#cfa94a'], [1, '#ecd183']];
const SHEET = { x: -40, y: -40, width: 440, height: 780 };

const DURATION = 1600;
const part = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const inOut = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;

/** Where everything is, `t` from 0 (hand out of sight) to 1 (the logo) */
const frameAt = (t: number) => ({
  drop: 360 * (1 - out(part(t, 0, 0.6))) + 30 * (1 - inOut(part(t, 0.58, 0.9))),
  open: inOut(part(t, 0.22, 0.56)) * (1 - inOut(part(t, 0.66, 0.92))),
  lift: Math.sin(Math.PI * part(t, 0.84, 1)) * 5,
});

export const ReachMark: React.FC<{ bright?: boolean; className?: string }> = ({ bright, className }) => {
  const id = useId().replace(/:/g, '');
  const reduced = useReducedMotion();
  const box = useRef<HTMLSpanElement>(null);
  const fruit = useRef<SVGGElement>(null);
  const silhouette = useRef<SVGPathElement>(null);
  const lines = useRef<SVGPathElement>(null);

  useEffect(() => {
    const draw = (t: number) => {
      const { drop, open, lift } = frameAt(t);
      const hand = handAt(open, drop);
      silhouette.current?.setAttribute('d', hand.silhouette);
      lines.current?.setAttribute('d', hand.lines);
      fruit.current?.setAttribute('transform', `translate(0 ${(-lift).toFixed(2)})`);
    };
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

  const start = handAt(0, frameAt(0).drop);
  return (
    // The same optical spacing as Wordmark (FoilMark.tsx)
    <span ref={box} className={cn('flex items-center whitespace-nowrap', className)}>
      <span className="mr-[-0.14em]">Style</span>
      <span className="sr-only"> </span>
      <span aria-hidden className="relative mx-[0.24em] inline-block aspect-[245/329] h-[1.38em] -translate-y-[0.04em] translate-x-[0.05em]">
        <svg viewBox="-5 -5 245 329" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <linearGradient id={`${id}f`} gradientUnits="userSpaceOnUse" x1="-98" y1="240" x2="426" y2="452">
              {(bright ? BRIGHT : FOIL).map(([at, color]) => <stop key={at} offset={at} stopColor={color} />)}
            </linearGradient>
            <pattern id={`${id}g`} patternUnits="userSpaceOnUse" width="170" height="170">
              <image href="/images/mark/foil-grain.png" width="170" height="170" />
            </pattern>
            <mask id={`${id}m`} maskUnits="userSpaceOnUse" {...SHEET}>
              <g ref={fruit} strokeLinejoin="round" strokeLinecap="round" stroke="#fff">
                <path d={FRUIT} fill="#fff" strokeWidth="10" />
                <path d={FRUIT_STROKE} fill="none" strokeWidth="19" />
              </g>
              <path ref={silhouette} d={start.silhouette} fill="#000" />
              <path ref={lines} d={start.lines} fill="#fff" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
            </mask>
          </defs>
          <g mask={`url(#${id}m)`}>
            <rect {...SHEET} fill={`url(#${id}f)`} />
            <rect {...SHEET} fill={`url(#${id}g)`} />
          </g>
        </svg>
      </span>
      <span>Forage</span>
    </span>
  );
};

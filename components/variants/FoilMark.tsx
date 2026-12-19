import React from 'react';
import { cn } from '../../utils/cn';

/**
 * The hand-and-apple mark in the card's gold foil, for use on the page (/d). The line art is thin, so keep it at
 * least ~80px tall; below that it turns to a smudge. Decorative: size it with a height class.
 */
const ART = "url('/images/illustrations/pick-the-ripe-apple.svg')";
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.35' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='2.4' intercept='-.7'/%3E%3CfeFuncG type='linear' slope='2.4' intercept='-.7'/%3E%3CfeFuncB type='linear' slope='2.4' intercept='-.7'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";
const FOIL = 'linear-gradient(112deg, #6f561c 0%, #a98a3a 22%, #d8bb64 40%, #f1de9a 48%, #c9aa52 56%, #937632 72%, #6f561c 86%, #b3963f 100%)';

export const FoilMark: React.FC<{ className?: string }> = ({ className = 'h-24' }) => (
  <span
    aria-hidden
    className={`inline-block aspect-[329/693] ${className}`}
    style={{
      background: `${GRAIN} 0 0 / 90px 90px, ${FOIL}`,
      backgroundBlendMode: 'overlay, normal',
      WebkitMask: `${ART} center / contain no-repeat`,
      mask: `${ART} center / contain no-repeat`,
      filter: 'drop-shadow(0 -0.4px 0 rgb(60 45 10 / .35)) drop-shadow(0 0.6px 0 rgb(255 255 255 / .9))',
    }}
  />
);

/**
 * The wordmark with the two-apple sprig set between the words, in foil, standing a little taller than the caps.
 * Spacing is optical: the tracking after STYLE is cancelled (letter-spacing also pads the last letter), and the
 * sprig sits a touch left because its left leaf is a thin line and reads lighter than the apples on its right.
 * Inherits font size, so it works in the header and anywhere else.
 *
 * On hover (or keyboard focus of its link) the hand from the full mark fades in and rises from below, as if out of
 * the page, to take hold of the apples and complete the logo; it sinks back when the pointer leaves. The hand
 * (/images/mark/hand.svg) is the full illustration's hand alone, in the full illustration's coordinates, so placed
 * against the sprig (whose viewBox starts at -5,-5 and is 245×329 of the full 329×693) it lands exactly in its grip.
 * Reduced motion: it fades in without moving.
 */
const SPRIG = "url('/images/mark/two-apples.svg')";
const HAND = "url('/images/mark/hand.svg')";
const ink = (art: string): React.CSSProperties => ({
  backgroundColor: 'currentColor',
  WebkitMask: `${art} center / contain no-repeat`,
  mask: `${art} center / contain no-repeat`,
});
const foil = (art: string, grain: number): React.CSSProperties => ({
  background: `${GRAIN} 0 0 / ${grain}px ${grain}px, ${FOIL}`,
  backgroundBlendMode: 'overlay, normal',
  WebkitMask: `${art} center / contain no-repeat`,
  mask: `${art} center / contain no-repeat`,
});
/**
 * `tone="ink"` draws the sprig (and hand) in the text colour instead of foil, e.g. white over photos.
 * `hand` raises the hand to pick the apples without a hover (the welcome's transition plays it once); `'held'` keeps
 * it up without its blur filter, for when the mark is about to fade (see below).
 */
export const Wordmark: React.FC<{ className?: string; tone?: 'foil' | 'ink'; hand?: boolean | 'held' }> = ({ className = '', tone = 'foil', hand = false }) => (
  <span className={`group inline-flex items-center whitespace-nowrap ${className}`}>
    <span className="mr-[-0.14em]">Style</span>
    {/* A space for screen readers and copied text ("Style Forage"); the mark between the words does the spacing */}
    <span className="sr-only"> </span>
    <span
      aria-hidden
      className="relative mx-[0.24em] inline-block h-[1.38em] aspect-[245/329] translate-x-[0.05em] -translate-y-[0.04em]"
    >
      <span className="absolute inset-0" style={tone === 'ink' ? ink(SPRIG) : foil(SPRIG, 60)} />
      <span
        className={cn(
          'pointer-events-none absolute left-[2.04%] top-[1.52%] h-[210.6%] w-[134.3%] translate-y-[38%] opacity-0 blur-[2px] transition-[opacity,translate,filter] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:translate-y-0 group-hover:opacity-100 group-hover:blur-0 motion-reduce:translate-y-0 motion-reduce:blur-0 motion-reduce:duration-300 [a:focus-visible_&]:translate-y-0 [a:focus-visible_&]:opacity-100 [a:focus-visible_&]:blur-0',
          hand && 'translate-y-0 opacity-100 blur-0 duration-[1100ms]',
        )}
        // Held (the welcome, once the hand has risen), it drops its blur filter: in Safari a filtered, masked
        // element can vanish while its parent fades, so the fade-out would lose the hand before the rest
        style={{ ...(tone === 'ink' ? ink(HAND) : foil(HAND, 60)), ...(hand === 'held' ? { filter: 'none', transitionProperty: 'opacity, translate' } : {}) }}
      />
    </span>
    <span>Forage</span>
  </span>
);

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
// The same foil without its darkest browns, which sink into brand blue
const FOIL_BRIGHT = 'linear-gradient(112deg, #cfa94a 0%, #e0c169 22%, #f0d98e 40%, #fff0b8 48%, #ecd183 56%, #d6b255 72%, #cfa94a 86%, #ecd183 100%)';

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
 * (/images/mark/hand.svg) is the full illustration's hand alone, in the full illustration's coordinates (with 4 units of
 * room on each side for its thicker lines), so placed
 * against the sprig (whose viewBox starts at -5,-5 and is 245×329 of the full 329×693) it lands exactly in its grip.
 * Reduced motion: it fades in without moving.
 */
const SPRIG = "url('/images/mark/two-apples.svg')";
const HAND = "url('/images/mark/hand.svg')";
const HAND_FILL = "url('/images/mark/hand-fill.svg')";
const ink = (art: string): React.CSSProperties => ({
  backgroundColor: 'currentColor',
  WebkitMask: `${art} center / contain no-repeat`,
  mask: `${art} center / contain no-repeat`,
});
const foil = (art: string, grain: number, metal = FOIL): React.CSSProperties => ({
  background: `${GRAIN} 0 0 / ${grain}px ${grain}px, ${metal}`,
  backgroundBlendMode: 'overlay, normal',
  WebkitMask: `${art} center / contain no-repeat`,
  mask: `${art} center / contain no-repeat`,
});
/**
 * `tone="foil-bright"` is the foil for brand-blue backgrounds; `tone="ink"` draws the sprig (and hand) in the text colour instead of foil, e.g. white over photos.
 * `hand` (true or false) takes the hand out of hover control: the welcome's transition raises it once. Controlled, it
 * rises with a fade and a slide only, never a blur: Safari redraws a masked element when its filter changes and
 * blanks it for a few frames, so the hand must not change filter while it is on screen; it also keeps one layer.
 * `handFill` (with `hand`) is for the mark at display size, the footer's: a solid hand in the given colour, the
 * background's, so the fruit never shows through it. It slides up without a fade (a fade would show the fruit too), so the
 * parent must clip it below the page's edge.
 */
export const Wordmark: React.FC<{ className?: string; tone?: 'foil' | 'foil-bright' | 'ink'; hand?: boolean; handFill?: string }> = ({ className = '', tone = 'foil', hand, handFill }) => {
  const metal = tone === 'foil-bright' ? FOIL_BRIGHT : FOIL;
  return (
  <span className={`group inline-flex items-center whitespace-nowrap ${className}`}>
    <span className="mr-[-0.14em]">Style</span>
    {/* A space for screen readers and copied text ("Style Forage"); the mark between the words does the spacing */}
    <span className="sr-only"> </span>
    <span
      aria-hidden
      className="relative mx-[0.24em] inline-block h-[1.38em] aspect-[245/329] translate-x-[0.05em] -translate-y-[0.04em]"
    >
      <span className="absolute inset-0" style={tone === 'ink' ? ink(SPRIG) : foil(SPRIG, 60, metal)} />
      {handFill ? (
        <span
          className={cn(
            'pointer-events-none absolute left-[0.41%] top-[0.3%] h-[213.07%] w-[137.55%] transition-[translate] duration-[1300ms] [will-change:translate] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none',
            hand ? 'translate-y-0' : 'translate-y-[80%]',
          )}
        >
          <span className="absolute inset-0" style={{ backgroundColor: handFill, WebkitMask: `${HAND_FILL} center / contain no-repeat`, mask: `${HAND_FILL} center / contain no-repeat` }} />
          <span className="absolute inset-0" style={foil(HAND, 60, metal)} />
        </span>
      ) : (
        <span
          className={
            hand === undefined
              ? 'pointer-events-none absolute left-[0.41%] top-[0.3%] h-[213.07%] w-[137.55%] translate-y-[38%] opacity-0 blur-[2px] transition-[opacity,translate,filter] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:translate-y-0 group-hover:opacity-100 group-hover:blur-0 motion-reduce:translate-y-0 motion-reduce:blur-0 motion-reduce:duration-300 [a:focus-visible_&]:translate-y-0 [a:focus-visible_&]:opacity-100 [a:focus-visible_&]:blur-0'
              : cn(
                  'pointer-events-none absolute left-[0.41%] top-[0.3%] h-[213.07%] w-[137.55%] transition-[opacity,translate] duration-[1100ms] [will-change:opacity,translate] ease-[cubic-bezier(.2,.8,.2,1)]',
                  hand ? 'translate-y-0 opacity-100' : 'translate-y-[38%] opacity-0',
                )
          }
          // Controlled (the welcome), the foil drops its grain and blend: the noise texture is an SVG filter that Safari
          // re-rasterises when the layer settles, blanking the hand for a moment
          style={tone === 'ink' ? ink(HAND) : hand === undefined ? foil(HAND, 60) : { background: FOIL, WebkitMask: `${HAND} center / contain no-repeat`, mask: `${HAND} center / contain no-repeat` }}
        />
      )}
    </span>
    <span>Forage</span>
  </span>
  );
};

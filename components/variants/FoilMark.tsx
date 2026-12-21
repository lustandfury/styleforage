import React from 'react';
import { cn } from '../../utils/cn';

/**
 * The full hand-and-apple mark, in black (stone-900, the wordmark's colour), for use on the page (the footer). The line
 * art is thin, so keep it at least ~80px tall; below that it turns to a smudge. Decorative: size it with a height
 * class. It was gold foil until Dec 21; the logo is black everywhere now.
 */
const ART = "url('/images/illustrations/pick-the-ripe-apple.svg')";

export const FoilMark: React.FC<{ className?: string }> = ({ className = 'h-24' }) => (
  <span
    aria-hidden
    className={`inline-block aspect-[329/693] text-stone-900 ${className}`}
    style={{
      backgroundColor: 'currentColor',
      WebkitMask: `${ART} center / contain no-repeat`,
      mask: `${ART} center / contain no-repeat`,
    }}
  />
);

/**
 * The wordmark with the two-apple sprig set between the words, in the letters' colour (black, or white over photos),
 * standing a little taller than the caps.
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
/**
 * The sprig and hand take the text colour (currentColor), so the logo is black wherever the wordmark is (it was gold
 * foil until Dec 21), and white where the wordmark is white over the welcome's photos.
 * `hand` (true or false) takes the hand out of hover control: the welcome's transition raises it once. Controlled, it
 * rises with a fade and a slide only, never a blur: Safari redraws a masked element when its filter changes and
 * blanks it for a few frames, so the hand must not change filter while it is on screen; it also keeps one layer.
 */
export const Wordmark: React.FC<{ className?: string; hand?: boolean }> = ({ className = '', hand }) => (
  <span className={`group inline-flex items-center whitespace-nowrap ${className}`}>
    <span className="mr-[-0.14em]">Style</span>
    {/* A space for screen readers and copied text ("Style Forage"); the mark between the words does the spacing */}
    <span className="sr-only"> </span>
    <span
      aria-hidden
      className="relative mx-[0.24em] inline-block h-[1.38em] aspect-[245/329] translate-x-[0.05em] -translate-y-[0.04em]"
    >
      <span className="absolute inset-0" style={ink(SPRIG)} />
      <span
        className={
          hand === undefined
            ? 'pointer-events-none absolute left-[2.04%] top-[1.52%] h-[210.6%] w-[134.3%] translate-y-[38%] opacity-0 blur-[2px] transition-[opacity,translate,filter] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:translate-y-0 group-hover:opacity-100 group-hover:blur-0 motion-reduce:translate-y-0 motion-reduce:blur-0 motion-reduce:duration-300 [a:focus-visible_&]:translate-y-0 [a:focus-visible_&]:opacity-100 [a:focus-visible_&]:blur-0'
            : cn(
                'pointer-events-none absolute left-[2.04%] top-[1.52%] h-[210.6%] w-[134.3%] transition-[opacity,translate] duration-[1100ms] [will-change:opacity,translate] ease-[cubic-bezier(.2,.8,.2,1)]',
                hand ? 'translate-y-0 opacity-100' : 'translate-y-[38%] opacity-0',
              )
        }
        style={ink(HAND)}
      />
    </span>
    <span>Forage</span>
  </span>
);

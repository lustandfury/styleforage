import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import './HeroHeadline.css';

/**
 * The home hero's headline and its entrance: each letter bobs up a little after the one before it, "Your life is full"
 * fills with blue from the bottom like water, "by design." follows the same way, and its period pushes out of the n's
 * shoulder, rolls down the letter's edge and past its place, then back to it.
 *
 * The headline itself is plain text, there from the first frame in the hero's background colour (so it is painted, holds
 * the layout, and is what screen readers and search engines get). The moving letters are a decoration laid exactly over
 * it: they are drawn from `data-c` in CSS, and swap for the real text when everything has come to rest.
 *
 * Clicking "design." plays the period again: it rolls away along the line and fades, then comes out of the n once more.
 * A small surprise on the real text, not a control, so it has no button role, and reduced motion leaves it still.
 *
 * All the movement is CSS (HeroHeadline.css), so it starts with the prerendered page, before the app loads. The letter
 * positions, the n's outline and the period's path are measured from Cormorant Garamond at weight 600 with -0.02em
 * tracking and 0.98 leading: another font, weight, tracking, leading or wording needs new ones.
 */

/** Where each letter of the first line starts, in ems, so that one body of water runs through all of them */
const FIRST: [string, number][] = [
  ['Y', 0], ['o', 0.487], ['u', 0.953], ['r', 1.434], [' ', 0], ['l', 2.002], ['i', 2.247], ['f', 2.493], ['e', 2.778],
  [' ', 0], ['i', 3.386], ['s', 3.632], [' ', 0], ['f', 4.163], ['u', 4.448], ['l', 4.929], ['l', 5.174],
];
const SECOND = [...'by design'];

/** Played already since the page was loaded: coming back to the home page just fades the finished headline up */
let played = false;

/** How far the prerendered copy of the headline has got, in ms: the app draws over it and carries on from there */
const alreadyPlayed = () => {
  if (typeof document === 'undefined') return 0;
  const start = document.querySelector('[data-hero-headline] .hh-letter')?.getAnimations?.()[0]?.startTime;
  // No start time yet: held under the welcome, or this is the first copy
  return start == null ? 0 : Math.max(0, Math.round(Number(document.timeline.currentTime) - Number(start)));
};

/** Each letter's place in its line, leaving out the spaces */
const numbered = <T,>(items: T[], isSpace: (item: T) => boolean) => {
  let i = 0;
  return items.map((item) => ({ item, i: isSpace(item) ? -1 : i++ }));
};

export const HeroHeadline = React.forwardRef<HTMLHeadingElement, { className?: string }>(({ className }, ref) => {
  const [still] = useState(() => played);
  const [skip] = useState(() => (still ? 0 : alreadyPlayed()));
  useEffect(() => { played = true; }, []);
  const [replaying, setReplaying] = useState(false);
  const show = useRef<HTMLSpanElement>(null);
  const replay = () => {
    // Not until the entrance has finished, when the moving letters are hidden and the real text shows
    const arriving = show.current && getComputedStyle(show.current).visibility !== 'hidden';
    if (arriving || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setReplaying(true);
  };

  const line = cn('block whitespace-nowrap', still ? 'hero-headline' : 'hh-text');

  return (
    <h1
      ref={ref}
      data-hero-headline
      // The leading goes last: cn drops one that comes before a text size, and the period's path and the water depend on it
      className={cn('font-serif font-semibold tracking-[-0.02em] text-stone-900', !still && 'hh-play', className, 'leading-[0.98]')}
      style={skip ? { '--hh-skip': `${-skip}ms` } as React.CSSProperties : undefined}
    >
      <span className={cn(line, 'text-brand')}>Your life is full</span>{' '}
      <span className={line}>
        by{' '}
        <span className={cn('hh-design', replaying && 'hh-replay')} onClick={replay}>
          desig
          <span className="hh-n">
            n
            {replaying && (
              <span aria-hidden className="hh-outside-n">
                <span className="hh-period" data-c="." onAnimationEnd={(e) => { if (e.animationName === 'hh-ride') setReplaying(false); }} />
              </span>
            )}
          </span>
          <span className="hh-dot">.</span>
        </span>
      </span>
      {!still && (
        <span ref={show} aria-hidden className="hh-show">
          <span className="block">
            {numbered(FIRST, ([c]) => c === ' ').map(({ item: [c, x], i }, k) => (i < 0 ? ' ' : (
              <span key={k} className="hh-letter hh-water" data-c={c} style={{ '--i': i, '--x': `${x}em` } as React.CSSProperties} />
            )))}
          </span>
          <span className="hh-second block">
            {numbered(SECOND, (c) => c === ' ').map(({ item: c, i }, k) => (i < 0 ? ' ' : (
              <span key={k} className="hh-letter" data-c={c} style={{ '--i': i } as React.CSSProperties}>
                {/* The period lives in the n, so the two move together */}
                {c === 'n' && <span className="hh-outside-n"><span className="hh-period" data-c="." /></span>}
              </span>
            )))}
          </span>
        </span>
      )}
    </h1>
  );
});
HeroHeadline.displayName = 'HeroHeadline';

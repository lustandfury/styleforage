import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import { CarvedWord } from './CarvedWord';
import './FullLifeHeadline.css';

/**
 * "Your life is full by design.", the headline of the home page's What's handled (the hero's until Dec 23), and its entrance,
 * played once when it scrolls into view: each letter bobs up a little after the one before it, "Your life is full"
 * fills with blue from the bottom like water, "by design." follows the same way, and its period pushes out of the n's
 * shoulder, rolls down the letter's edge and past its place, then back to it.
 *
 * The headline itself is plain text, there from the start but see-through (so it holds the layout, and is what screen
 * readers and search engines get). The moving letters are a decoration laid exactly over
 * it: they are drawn from `data-c` in CSS, and swap for the real text when everything has come to rest.
 *
 * Clicking "design." plays the period again: it rolls away along the line and fades, then comes out of the n once more.
 * A small surprise on the real text, not a control, so it has no button role, and reduced motion leaves it still.
 *
 * Hovering it, once the entrance is over, carves the word into the stone and turns the period into a white orb
 * (CarvedWord.tsx). Only with a real pointer: a tap on a phone just replays the period.
 *
 * All the movement is CSS (FullLifeHeadline.css), held at its start until the headline is in view. The letter
 * positions, the n's outline and the period's path are measured from Cormorant Garamond at weight 600 with -0.02em
 * tracking and 0.98 leading: another font, weight, tracking, leading or wording needs new ones.
 */

/** Where each letter of the first line starts, in ems, so that one body of water runs through all of them */
const FIRST: [string, number][] = [
  ['Y', 0], ['o', 0.487], ['u', 0.953], ['r', 1.434], [' ', 0], ['l', 2.002], ['i', 2.247], ['f', 2.493], ['e', 2.778],
  [' ', 0], ['i', 3.386], ['s', 3.632], [' ', 0], ['f', 4.163], ['u', 4.448], ['l', 4.929], ['l', 5.174],
];
const SECOND = [...'by design'];

/** Each letter's place in its line, leaving out the spaces */
const numbered = <T,>(items: T[], isSpace: (item: T) => boolean) => {
  let i = 0;
  return items.map((item) => ({ item, i: isSpace(item) ? -1 : i++ }));
};

export const FullLifeHeadline: React.FC<{ className?: string }> = ({ className }) => {
  const heading = useRef<HTMLHeadingElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!heading.current) return;
    // Once the whole line is a little way up the screen, so the first letters aren't missed
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setPlaying(true);
      io.disconnect();
      // Not quite 1: at some zoom levels a fully visible element reports a shade under, and the line would never show
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.95 });
    io.observe(heading.current);
    return () => io.disconnect();
  }, []);
  const [replaying, setReplaying] = useState(false);
  const [settled, setSettled] = useState(false); // the entrance is over
  const [carvable, setCarvable] = useState(false); // and the carving's picture has loaded
  const carve = settled && window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches;
  const show = useRef<HTMLSpanElement>(null);
  const replay = () => {
    // Not until the entrance has finished, when the moving letters are hidden and the real text shows
    const arriving = show.current && getComputedStyle(show.current).visibility !== 'hidden';
    if (arriving || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setReplaying(true);
  };

  const line = 'hh-text block whitespace-nowrap';

  return (
    <h2
      ref={heading}
      // The leading goes last: cn drops one that comes before a text size, and the period's path and the water depend on it
      className={cn('font-serif font-semibold tracking-[-0.02em] text-stone-900 hh-play', !playing && 'hh-wait', className, 'leading-[0.98]')}
    >
      <span className={cn(line, 'text-brand')}>Your life is full</span>{' '}
      <span className={line}>
        by{' '}
        <span className={cn('hh-design', replaying && 'hh-replay', carvable && 'hh-carvable')} onClick={replay}>
          {carve && <CarvedWord onReady={() => setCarvable(true)} />}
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
      <span
        ref={show}
        aria-hidden
        className="hh-show"
        onAnimationEnd={(e) => { if (e.animationName === 'hh-show-out') setSettled(true); }}
      >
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
    </h2>
  );
};

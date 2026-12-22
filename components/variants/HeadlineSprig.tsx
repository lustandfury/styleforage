import React from 'react';
import { cn } from '../../utils/cn';

/**
 * Three leaves that grow out from behind the last l of a headline (the home hero's "full"): the three that stand up on
 * the logo's fruit. The leaves are the logo's own paths and coordinates (/images/mark/two-apples.svg, as in
 * markArt.ts), tilted as a group, so don't redraw them. Only the stems are added: where the logo's leaves stop at the
 * fruit, their lines run on to one point behind the letter.
 * Each leaf is filled white (the hero's background), so the one in front hides what is behind it.
 * They are cut along the l's own right edge, stem and foot, set off by an even gap (CLEAR), so they read as passing
 * behind it. That edge is Cormorant Garamond's l at weight 600 with the headline's -0.02em tracking: a different font,
 * weight, tracking or last letter needs a new one.
 * Drawn in the text colour and sized in ems, so they follow the headline. They take no width (nothing re-wraps) and
 * hang off a zero-size box on the baseline: put it straight after the l, inside a `whitespace-nowrap` span with the
 * word, at the end of a line. Each leaf grows from behind the stem once the headline is in (index.css: hero-leaf).
 */

/** Everything to the right of the l, 0.042em clear of it. In the svg's units: 1000 to the em, baseline at y 1000 */
const CLEAR = 'M-27 0V936Q-27 945 -18 945L-9 946A42 48 0 0 1 33 994V1300H1200V0Z';

/** Back to front. Each leaf: the logo's path, the shape inside it, the lines that carry it on behind the letter or the
 *  leaves in front, when it starts, how long it grows, and the turn it opens from */
const LEAVES = [
  {
    // Small leaf: behind the other two, and up last, swinging in from the other side
    d: 'M121 55.6C124.1 32.7 141.6 17.4 141.6 17.4C141.6 17.4 152.2 36.4 149.1 59.3L149.1 64.7L145.3 68.4L145.1 67.9C146 65 146.8 62.1 147.6 59.2C147.8 56.3 147.9 53.4 147.8 50.5C147.3 41 144.9 31.5 141 23C137.2 28.6 133.3 29.6 130.9 35.7C130 37.9 128 42 127.4 44.2C126.2 48 124.3 54.5 123.9 58.2L121 55.6Z',
    fill: 'M121 55.6C124.1 32.7 141.6 17.4 141.6 17.4C141.6 17.4 152.2 36.4 149.1 59.3L149.1 64.7L145.3 68.4C141 84 132 98 122 106C119 90 119 72 121 55.6Z',
    stem: 'M122.4 57C120 76 120 92 122 106M147 66C142 84 133 98 122 106',
    delay: '1.2s',
    grow: '1.15s',
    swing: '-37deg',
  },
  {
    // Wide leaf
    d: 'M209.9 33.2C209.9 33.2 151.4 46.2 129.3 85.7L129.3 88.5C129.3 88.5 148.1 65.8 159.9 58.2C171.7 50.7 188.5 47 202.5 41.7C201.1 59.3 195.7 77.2 186 93.2C183.1 98 179.8 102.7 176 107.1L179.2 108.8C210.7 74.6 209.9 33.2 209.9 33.2Z',
    fill: 'M209.9 33.2C209.9 33.2 151.4 46.2 129.3 85.7L128 104C128 118 114 136 93 146C128 143 160 126 177.5 108L179.2 108.8C210.7 74.6 209.9 33.2 209.9 33.2Z',
    stem: 'M177.5 108C160 126 128 143 93 146',
    delay: '0.85s',
    grow: '0.9s',
    swing: '41deg',
  },
  {
    // Tall leaf
    d: 'M59.7 83.1C54.4 39.6 84.4 0 84.4 0C84.5 0.1 123.5 35.3 128.3 74.8C129.7 86.1 129.8 97.6 128.8 108.2C128.1 107.8 127.5 107.4 126.8 107.1C127.3 102.4 127.6 97.7 127.6 92.9C127.7 87 127.4 81 126.8 75C125.8 69.2 124 63.5 121.8 58.1C113.5 38.4 100 21.1 85 6.2C70.3 28.8 60.5 56 63.4 82.7C63.9 87 64.5 91.3 65.3 95.5L61.7 96C60.9 91.8 60.2 87.5 59.7 83.1Z',
    fill: 'M61.5 92L59.7 83.1C54.4 39.6 84.4 0 84.4 0C84.5 0.1 123.5 35.3 128.3 74.8C129.7 86.1 129.8 97.6 128.8 108.2C126 122 112 137 93 146C75 130 64 110 61.5 92Z',
    stem: 'M61.5 92C64 110 75 130 93 146M128.3 104C128 118 114 136 93 146',
    delay: '0.7s',
    grow: '0.9s',
    swing: '41deg',
  },
];

export const HeadlineSprig: React.FC = () => (
  <span aria-hidden className="relative inline-block h-0 w-0">
    <svg
      viewBox="0 0 1000 1000"
      className="pointer-events-none absolute bottom-0 left-0 h-[1em] w-[1em] max-w-none overflow-visible"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={8.5}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <clipPath id="hero-leaves-clear">
        <path d={CLEAR} />
      </clipPath>
      <g clipPath="url(#hero-leaves-clear)">
        {/* The leaves' shared root, (93, 146) in the logo's coordinates, sits behind the l's stem */}
        <g transform="translate(-52 915) rotate(29) scale(2.9) translate(-93 -146)">
          {LEAVES.map(({ d, fill, stem, delay, grow, swing }) => (
            <g key={d} className="hero-leaf" style={{ animationDelay: delay, animationDuration: grow, '--swing': swing } as React.CSSProperties}>
              <path d={fill} fill="var(--color-white)" stroke="none" />
              <path d={stem} fill="none" strokeWidth={11} />
              <path d={d} />
            </g>
          ))}
        </g>
      </g>
    </svg>
  </span>
);

/** The whole headline with the leaves: the backup to HeroHeadline, switched in pages/VariantD.tsx (HEADLINE). The 12ch
 *  keeps "full" at the end of its line, where the leaves have clear space after it. */
export const LeavesHeadline = React.forwardRef<HTMLHeadingElement, { className?: string }>(({ className }, ref) => (
  <h1 ref={ref} className={cn('hero-headline max-w-[12ch] font-serif font-semibold tracking-[-0.02em] text-stone-900', className, 'leading-[0.98]')}>
    Your life is <span className="whitespace-nowrap">full<HeadlineSprig /></span> by design.
  </h1>
));
LeavesHeadline.displayName = 'LeavesHeadline';

import React from 'react';

/** The logo's tall leaf (as in HeadlineSprig.tsx) as a solid shape, because its fine lines disappear at this size. Its two
 *  sides are the logo's own; only the base, where the logo's leaf runs into the fruit, is closed. Tip (84, 0), base (93, 146) */
const LEAF = 'M93 146C76 133 62.2 105 59.7 83.1C54.4 39.6 84.4 0 84.4 0C84.5 0.1 123.5 35.3 128.3 74.8C131.4 100 118 129 93 146Z';

/** The branch: it starts inside the n's right-hand stem, a little narrower than it so no edge shows, and thins to the first leaf */
const BRANCH = 'M-148.5 -215L-146 -226.7L-144.1 -243.5L-142.1 -262.7L-139.8 -283.4L-137.1 -305.2L-133.8 -327.6L-129.9 -350.5L-125.2 -373.7L-119.5 -396.9L-112.7 -420.1L-104.6 -443.1L-95.2 -465.8L-84.1 -488.1L-71.3 -510L-56.5 -531.3L-39.7 -552L-20.6 -572.2L1 -591.7L13 -578.3L-6.1 -558.4L-22.6 -538.1L-36.7 -517.6L-48.6 -496.8L-58.6 -475.7L-66.9 -454.4L-73.6 -432.8L-79 -411L-83.1 -389L-86.2 -367L-88.3 -345L-89.6 -323.2L-90.2 -301.7L-90.1 -280.9L-89.5 -260.9L-88.4 -242.5L-86.9 -226.3L-84.5 -215Z';

/**
 * "Evergreen" with a small branch and two leaves growing out of its last n, for the name on the price panels. The word is
 * plain text; the branch is a decoration in the text's own colour, so the two read as one drawing.
 * Drawn in thousandths of an em from the end of the word on its baseline, and fits Cormorant Garamond at weight 600 with no
 * letter-spacing: any other font, weight or spacing needs a new one. It rises 0.17em above the capital and 0.25em
 * past the word, and takes no space, so leave it that much room.
 */
export const EvergreenName: React.FC = () => (
  <span className="whitespace-nowrap">
    Evergreen
    <span aria-hidden className="relative inline-block h-0 w-0">
      <svg viewBox="0 0 1000 1000" focusable="false" fill="currentColor" className="pointer-events-none absolute bottom-0 left-0 h-[1em] w-[1em] max-w-none overflow-visible">
        <g transform="translate(0 1000)">
          <path d={BRANCH} />
          <path transform="translate(-4.6 -574.1) rotate(50) scale(2.041) translate(-93 -146)" d={LEAF} />
          <path transform="translate(-63.8 -496.6) rotate(-24) scale(1.644) translate(-93 -146)" d={LEAF} />
        </g>
      </svg>
    </span>
  </span>
);

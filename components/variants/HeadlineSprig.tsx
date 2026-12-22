import React from 'react';

/**
 * Three leaves that sprout from the foot of the last letter of a headline (the home hero's "full"): the three that
 * stand up on the logo's fruit (a tall one, a small one tucked behind, a wide one leaning right), redrawn to sit with
 * Cormorant: they taper to one point, and each line runs from a hairline to a thick stroke as the letters do.
 * Drawn in the text colour and sized in ems, so they follow the headline. They take no width (nothing re-wraps) and
 * hang off a zero-size box on the baseline: put it straight after the last letter, inside a `whitespace-nowrap` span
 * with the word, at the end of a line. Each leaf grows from its base after the headline is in (index.css: hero-leaf).
 */
const LEAVES = [
  // Tall leaf
  'M0,0c-20.1,-33.3 -5.6,-85.6 30.7,-114c17.3,44.8 2.7,97.1 -30.7,114zM25.3,-98.4c-25.9,19.3 -35.5,55.6 -20,79c18.3,-13.1 27.9,-49.4 20,-79z',
  // Small leaf, cut away where the other two pass in front of it
  'M0,0c1.3,-7.5 4.6,-15.2 9.4,-22.8c3.2,-3.2 6.1,-7.1 8.6,-11.5c15.2,-17.7 37.8,-33 60.9,-39.4c-6.1,17.2 -17.3,33.8 -30.6,46.9c-13.2,3.7 -24.6,11.2 -30.7,21.7c-6,2.7 -12,4.4 -17.7,5zM67.7,-63.6c-24.7,8.4 -49.8,31.8 -54.5,50.8c16.6,-6.3 41.6,-29.7 54.5,-50.8z',
  // Wide leaf
  'M0,0c17.1,-29.6 64.2,-42.3 102.2,-28.7c-26.2,37.1 -73.4,49.8 -102.2,28.7zM87.6,-25.9c-26.1,-8.8 -58.4,0.5 -70.1,21.3c18.8,9.7 51.1,0.5 70.1,-21.3z',
];

export const HeadlineSprig: React.FC = () => (
  <span aria-hidden className="relative inline-block h-0 w-0">
    {/* 120 units to 0.37em; the leaves' base is the box's bottom left corner */}
    <svg viewBox="0 0 120 120" className="pointer-events-none absolute bottom-[0.045em] left-[0.08em] h-[0.37em] w-[0.37em] max-w-none overflow-visible" fill="currentColor">
      <g transform="translate(0 120)">
        {LEAVES.map((d) => <path key={d} className="hero-leaf" fillRule="evenodd" d={d} />)}
      </g>
    </svg>
  </span>
);

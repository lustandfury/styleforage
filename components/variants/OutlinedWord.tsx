import React, { useId } from 'react';
import { DESIGN_BOX, DESIGN_LETTERS } from './designOutlines';

/**
 * What hovering "design." shows in the headline of the days in between (FullLifeHeadline.tsx): the same letters as a thin
 * outline, exactly over the real ones, which fade out from under it. A decoration only; the fade and the period's ring
 * are in FullLifeHeadline.css. Drawn rather than done with -webkit-text-stroke, which would also trace the places where
 * the font's own shapes overlap inside a letter.
 */
export const OutlinedWord: React.FC = () => {
  const mask = `hh-outside-${useId().replace(/:/g, '')}`;
  const { x, y, width, height } = DESIGN_BOX;
  return (
    <span aria-hidden className="hh-at">
      <svg className="hh-outline" viewBox={`${x} ${y} ${width} ${height}`} focusable="false">
        {/* Only the half of each line outside its letter shows, which is what hides the overlaps */}
        <mask id={mask} maskUnits="userSpaceOnUse" x={x} y={y} width={width} height={height}>
          <rect x={x} y={y} width={width} height={height} fill="#fff" />
          {DESIGN_LETTERS.map((d, i) => <path key={i} d={d} fill="#000" />)}
        </mask>
        <g mask={`url(#${mask})`}>
          {DESIGN_LETTERS.map((d, i) => <path key={i} d={d} />)}
        </g>
      </svg>
    </span>
  );
};

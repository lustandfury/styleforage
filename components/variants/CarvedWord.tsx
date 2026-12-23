import React, { useId } from 'react';
import { CARVE_BOX, CARVED_LETTERS } from './carvedDesign';

/**
 * What hovering "design." lays over the word in the What's handled headline (FullLifeHeadline.tsx): the same letters as
 * outlines, standing in for the real ones, which are marked out and then cut into the stone from left to right, as
 * architectural lettering is. A decoration only; the movement and the period's white orb are in FullLifeHeadline.css.
 */
export const CarvedWord: React.FC<{ onReady: () => void }> = ({ onReady }) => {
  const mask = `hh-outside-${useId().replace(/:/g, '')}`;
  const { x, y, width, height } = CARVE_BOX;
  const viewBox = `${x} ${y} ${width} ${height}`;
  const letter = (i: number) => ({ '--i': i }) as React.CSSProperties;
  return (
    <span aria-hidden className="hh-at">
      <span className="hh-carve">
        <svg viewBox={viewBox} focusable="false">
          {CARVED_LETTERS.map((d, i) => <path key={i} className="hh-ink" style={letter(i)} d={d} />)}
        </svg>
        <img className="hh-cut" src="/images/carved-design.webp?v=3" alt="" onLoad={onReady} />
        {/* The marking out: only the half of each line outside its letter shows, which hides the font's overlaps */}
        <svg viewBox={viewBox} focusable="false">
          <mask id={mask} maskUnits="userSpaceOnUse" x={x} y={y} width={width} height={height}>
            <rect x={x} y={y} width={width} height={height} fill="#fff" />
            {CARVED_LETTERS.map((d, i) => <path key={i} d={d} fill="#000" />)}
          </mask>
          <g mask={`url(#${mask})`}>
            {CARVED_LETTERS.map((d, i) => <path key={i} className="hh-mark" style={letter(i)} pathLength={1} d={d} />)}
          </g>
        </svg>
      </span>
    </span>
  );
};

import React from 'react';
import { CLOSETS, CLOSET_COLUMNS, type PieceId } from '../../data/closet';
import { cn } from '../../utils/cn';
import { useImagePref } from '../../utils/imagePref';

/** Raise after running scripts/closet-art.mjs, so browsers fetch the new sheets */
const ART = 1;

/**
 * One piece from the sample client's closet, by the Women / Men switch: `flat`, the clean picture Roz plans with, or `snap`,
 * the photo it was made from. Every piece sits in one sheet per side (scripts/closet-art.mjs), so the whole closet is one
 * request, made only as it nears the screen. Fills its parent's width; decorative, since the pieces are named beside it.
 */
export const FlatLay: React.FC<{ piece: PieceId; view?: 'flat' | 'snap'; className?: string }> = ({ piece, view = 'flat', className }) => {
  const side = useImagePref();
  const rows = CLOSETS[side];
  const row = rows.findIndex((r) => r.pieces.includes(piece));
  if (row < 0) return null; // the switch has just changed sides and the caller's list hasn't yet
  return (
    <span className={cn('relative block aspect-square overflow-hidden', className)} aria-hidden>
      <img
        src={`/images/closet/${view}-${side}.webp?v=${ART}`}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute max-w-none"
        style={{
          width: `${CLOSET_COLUMNS * 100}%`,
          height: `${rows.length * 100}%`,
          left: `${-rows[row].pieces.indexOf(piece) * 100}%`,
          top: `${-row * 100}%`,
        }}
      />
    </span>
  );
};

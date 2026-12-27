import React from 'react';
import type { PieceId } from '../../data/closet';
import { FlatLay } from '../ui/FlatLay';

/**
 * One date in the sample monthly plan (home page and /evergreen): what it is, what to wear, and the pieces themselves, in the
 * same pictures as the client profile they come from. Beside the words, or under them on a phone.
 */
export const PlanLine: React.FC<{ what: string; note: string; pieces: PieceId[] }> = ({ what, note, pieces }) => (
  <span className="block sm:flex sm:items-center sm:justify-between sm:gap-4">
    <span className="block">
      <span className="block text-[15px] font-semibold text-stone-900">{what}</span>
      <span className="block text-pretty text-[14px] leading-snug text-stone-600">{note}</span>
    </span>
    <span className="mt-2 flex shrink-0 gap-1.5 sm:mt-0">
      {pieces.map((p) => <FlatLay key={p} piece={p} className="w-11 rounded-lg bg-stone-100" />)}
    </span>
  </span>
);

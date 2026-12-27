import React from 'react';
import { cn } from '../../utils/cn';

/**
 * What the price doesn't cover, directly under every price we show: the home page's two cards, and the opening and price
 * panel of each offer page. A test reader couldn't tell whether clothing was included (Dec 27) while this was small grey
 * print below the cards, so it is in ink, and it stays with the number instead of moving to a footnote.
 */
export const ClothingNote: React.FC<{ className?: string }> = ({ className }) => (
  <p className={cn('text-pretty text-[15px] leading-[1.5] text-stone-900', className)}>
    Clothing and alterations are separate, and you approve every cost first.
  </p>
);

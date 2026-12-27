import React from 'react';
import { cn } from '../../utils/cn';

/** Who Roz has worked for, at the top of the home page and both offer pages (Dec 27): it was six phone screens down the home
 *  page. Only names she has confirmed (AGENTS.md) */
export const RozCredits: React.FC<{ className?: string }> = ({ className }) => (
  <p className={cn('text-pretty text-[14px] leading-[1.5] text-stone-600 md:text-[15px]', className)}>
    Your stylist, Roz, has worked for <span className="font-medium text-stone-900">Sharp Magazine</span>, the{' '}
    <span className="font-medium text-stone-900">Huffington Post</span> and <span className="font-medium text-stone-900">Today’s Parent</span>.
  </p>
);

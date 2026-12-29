import React from 'react';
import { cn } from '../../utils/cn';

/** Who Roz has worked for, under the buttons at the top of both offer pages (Dec 27). It left the home page's hero on Dec 29
 *  (the owner: far too cluttered there); the home page says it in Roz's story. Only names she has confirmed, and only ones
 *  these clients would recognise as their world (docs/writing-style.md) */
export const RozCredits: React.FC<{ className?: string }> = ({ className }) => (
  <p className={cn('text-pretty text-[14px] leading-[1.5] text-stone-600 md:text-[15px]', className)}>
    Your stylist, Roz, worked for <span className="font-medium text-stone-900">Sharp Magazine</span> and did PR for food and fashion brands.
  </p>
);

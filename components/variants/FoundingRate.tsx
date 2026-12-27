import React from 'react';
import { cn } from '../../utils/cn';
import { FOUNDING_MEMBERS, FOUNDING_OPEN } from '../sections/memberCard';

/**
 * The founding clients' rate on Evergreen's price panels (home page and /evergreen). While it's open the headline says so
 * by itself ("Join now"); once it closes, the label says "Closed" (FOUNDING_OPEN in components/sections/memberCard.ts). It is a promise about the price, so it sits right under the
 * price and its ClothingNote, set in type between hairlines rather than in a box, with the benefit as the headline. The gold label matches
 * "Founding Client" on the member card above it. The reason is Roz's own business and the clients who help shape it,
 * not an exclusive club (strategy/icp-long-hours-professionals.md).
 */
export const FoundingRate: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('border-t border-stone-200 pt-6', className)}>
    <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[12px] font-semibold uppercase tracking-[0.16em]">
      <span className={FOUNDING_OPEN ? 'text-gold-700' : 'text-stone-600'}>Founding clients</span>
      {!FOUNDING_OPEN && <span className="text-stone-900">Closed</span>}
    </p>
    <p className="mt-2 font-serif text-[1.5rem] font-semibold leading-tight text-stone-900">
      {FOUNDING_OPEN ? 'Join now and your rate never goes up.' : `All ${FOUNDING_MEMBERS} founding places are taken.`}
    </p>
    <p className="mt-2 max-w-[54ch] text-[15px] leading-[1.55] text-stone-600">
      {FOUNDING_OPEN
        ? `Limited to our first ${FOUNDING_MEMBERS} clients, who help shape Style Forage. In return, you keep your starting rate for as long as you stay, plus exclusive perks throughout the year.`
        : 'You can still join Evergreen at the rate above.'}
    </p>
  </div>
);

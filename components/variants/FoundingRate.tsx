import React from 'react';
import { cn } from '../../utils/cn';
import { FOUNDING_MEMBERS } from '../sections/memberCard';

/**
 * The founding-client promise on Ongoing's price panels (home page and /ongoing). It is a promise about the price, so
 * it sits directly under the price, set in type between hairlines rather than in a box, with the benefit as the
 * headline. It is limited to the first 25 clients (FOUNDING_MEMBERS, the same count the member card uses): when they
 * have all joined, take this off the pages. The gold label matches "Founding Client" on the member card above it. The reason is Roz's own business
 * and the clients who help shape it, not an exclusive club (strategy/icp-long-hours-professionals.md).
 */
export const FoundingRate: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('border-t border-stone-200 pt-6', className)}>
    <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-gold-700">The first {FOUNDING_MEMBERS} clients</p>
    <p className="mt-2 font-serif text-[1.5rem] font-semibold leading-tight text-stone-900">Join as a founding client and your rate never goes up.</p>
    <p className="mt-2 max-w-[52ch] text-[15px] leading-[1.55] text-stone-600">
      Style Forage is Roz’s own business, and her first clients help shape it. In return, the rate you start at is yours
      for as long as you stay.
    </p>
  </div>
);

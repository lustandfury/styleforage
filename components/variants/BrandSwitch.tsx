import React from 'react';
import { cn } from '../../utils/cn';
import { ImagePreferenceToggle } from '../look/LookMenu';
import { Wordmark } from './FoilMark';

/**
 * The wordmark with the Women / Men switch beside it, a hairline between them, as one lockup: Style Forage, for women
 * or for men. In the top bar at every width, and in the same place at the top of the phone menu, so the switch never
 * leaves the screen. The wordmark narrows on small phones to leave room for both and the menu button.
 */
export const BrandSwitch: React.FC<{ hand?: boolean; floating?: boolean; dark?: boolean }> = ({ hand, floating = false, dark = false }) => (
  <div className={cn('flex min-w-0 items-center', dark ? 'text-white' : 'text-stone-900')}>
    <a
      href="/"
      className={cn(
        'font-serif font-semibold uppercase tracking-[0.14em] transition-[font-size] duration-300 ease-out motion-reduce:transition-none',
        dark && 'focus-visible:outline-white!',
        floating ? 'text-[clamp(0.75rem,3.75vw,1.05rem)] sm:text-[1.15rem]' : 'text-[clamp(0.8rem,4.1vw,1.15rem)] sm:text-[1.35rem]',
      )}
    >
      <Wordmark hand={hand} />
    </a>
    <span aria-hidden className="mx-2 h-5 w-px shrink-0 bg-current opacity-20 max-[359px]:mx-1.5 sm:mx-4" />
    <ImagePreferenceToggle dark={dark} />
  </div>
);

import React from 'react';
import { cn } from '../../utils/cn';

/**
 * Roz's round photo, as it appears beside her messages. Decorative (alt=""): the name always sits next to it.
 * The 112px WebP covers every size used (up to 40px) on 3x screens; pass the size and any ring with className.
 */
export const RozAvatar: React.FC<{ className?: string }> = ({ className }) => (
  <img
    src="/images/roz-avatar-112.webp"
    alt=""
    width={112}
    height={112}
    loading="lazy"
    decoding="async"
    className={cn('h-9 w-9 shrink-0 rounded-full object-cover', className)}
  />
);

import { RESPONSIVE_IMAGES } from './responsiveImages';

/** The srcset for a photo with a smaller copy (scripts/responsive-images.mjs), or undefined when it has none. */
export const srcSetFor = (src: string): string | undefined => {
  const entry = RESPONSIVE_IMAGES[src];
  return entry ? `${entry.small} ${entry.smallWidth}w, ${src} ${entry.width}w` : undefined;
};

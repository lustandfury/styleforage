import { RESPONSIVE_IMAGES } from './responsiveImages';

/** The srcset for a photo with smaller copies (scripts/responsive-images.mjs), or undefined when it has none. */
export const srcSetFor = (src: string): string | undefined => {
  const entry = RESPONSIVE_IMAGES[src];
  return entry ? [...entry.sizes.map((s) => `${s.src} ${s.width}w`), `${src} ${entry.width}w`].join(', ') : undefined;
};

import { RESPONSIVE_IMAGES } from './responsiveImages';

/** `sizes` for a landscape photo cropped to the tall frame of Sharp edges: only its middle shows, so the image itself is
 *  drawn about 1.5 times as wide as the frame is tall. */
export const WIDE_IN_TALL_SIZES = '(min-width: 640px) 68rem, 200vw';

/** The srcset for a photo with smaller copies (scripts/responsive-images.mjs), or undefined when it has none. */
export const srcSetFor = (src: string): string | undefined => {
  const entry = RESPONSIVE_IMAGES[src];
  return entry ? [...entry.sizes.map((s) => `${s.src} ${s.width}w`), `${src} ${entry.width}w`].join(', ') : undefined;
};

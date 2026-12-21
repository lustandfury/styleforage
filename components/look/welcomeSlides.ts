import { srcSetFor } from '../../utils/srcSet';

/**
 * The first-visit welcome's photos (LookWelcome), from the site's hero, flipping in step on each side (same count
 * for both). Kept free of React so vite.config.ts can read it: it writes the srcsets into index.html, whose pre-paint
 * script preloads the starting pair before the app's code has loaded.
 */
export const WELCOME_SLIDES = {
  women: [
    { src: '/images/keynote/outfit.webp', alt: 'Woman presenting on stage in a tailored ivory blazer', className: 'object-[67%_0%] origin-[55%_17%] scale-[1.15] group-hover:scale-[1.19] sm:origin-center sm:scale-100 sm:object-top sm:group-hover:scale-[1.04]' },
    { src: '/images/new-role-laptop.webp', alt: 'Woman in a taupe suit holding a laptop', className: 'object-center sm:group-hover:scale-[1.04] group-hover:scale-[1.04]' },
    { src: '/images/trip-woman.webp', alt: 'A woman in a camel coat pulling a black carry-on along a wet path', className: 'object-top sm:group-hover:scale-[1.04] max-sm:origin-top max-sm:object-[36%_0%] max-sm:-translate-y-[8%] max-sm:scale-[1.4]' },
  ],
  men: [
    { src: '/images/keynote/outfit-mens.webp', alt: 'Man speaking at an event in a camel blazer', className: 'object-[41%_50%] origin-[44%_100%] scale-[1.18] group-hover:scale-[1.22] sm:origin-center sm:scale-100 sm:object-center sm:group-hover:scale-[1.04]' },
    { src: '/images/hero-mens/new-role.webp', alt: 'Man in a grey wool coat and sunglasses on a city street', className: 'object-[40%_0%] sm:object-[0%_0%] origin-top -translate-y-[23%] scale-[1.25]' },
    { src: '/images/hero-mens/resort.webp', alt: 'Man in a dark coat with a suitcase, travelling through the city', className: 'object-top sm:group-hover:scale-[1.04] max-sm:origin-top max-sm:object-[88%_0%] max-sm:-translate-y-[38%] max-sm:scale-[1.4]' },
  ],
} as const;

/** Each side is half the screen; the phone crops zoom in a little (up to 1.4x), which 50vw's 480w copy still covers */
export const WELCOME_SIZES = '50vw';

/**
 * What index.html's pre-paint script preloads, and the HTML first frame (scripts/prerender.mjs) fills in: for each
 * slide index, each side's photo, srcset, alt text and crop classes
 */
export const welcomePreloads = () => {
  const side = (photos: readonly { src: string; alt: string; className: string }[]) =>
    photos.map((p) => ({ src: p.src, srcset: srcSetFor(p.src) ?? '', alt: p.alt, className: p.className }));
  return { sizes: WELCOME_SIZES, women: side(WELCOME_SLIDES.women), men: side(WELCOME_SLIDES.men) };
};

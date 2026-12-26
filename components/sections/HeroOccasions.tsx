import React, { useEffect, useRef, useState } from 'react';
import { srcSetFor } from '../../utils/srcSet';
import { useImagePref } from '../../utils/imagePref';
import { SwapPhoto } from '../ui/SwapPhoto';
import {
  tripPieces, workPieces, giftPieces,
  mensKeynotePieces, mensTripPieces, mensWorkPieces, mensGiftPieces,
} from '../../data/occasionPieces';
import { keynotePieces } from './KeynotePieces';
import { useScrollDriven } from '../useScrollDriven';
import { useReducedMotion } from './year/yearData';
import { HeroBubble, type BubbleKind } from './HeroBubble';

const ALL_EXAMPLES = [
  {
    name: 'Keynote', occasion: 'A keynote in Toronto', photo: '/images/keynote/outfit.webp',
    photoPosition: '64% 18%', menPhotoPosition: '45% 49%',
    alt: 'A keynote speaker in an ivory blazer and chocolate trousers on a blue stage',
    menPhoto: '/images/keynote/outfit-mens.webp',
    menAlt: 'A man speaking at an event in a camel blazer',
    menOccasion: 'A keynote in Toronto',
    pieces: keynotePieces,
    menPieces: mensKeynotePieces,
  },
  {
    name: 'Trip', occasion: 'Client meetings in New York', photo: '/images/trip-woman.webp',
    photoPosition: '50% 30%', menPhotoPosition: '100% 100%', menPhotoScale: 1.5, // zoomed from the bottom-right corner, so it always fills the frame
    alt: 'A woman in a camel coat pulling a black carry-on along a wet path',
    menPhoto: '/images/hero-mens/resort.webp',
    menAlt: 'A man in a dark coat with a suitcase, travelling through the city',
    menOccasion: 'Client meetings in New York',
    pieces: tripPieces,
    menPieces: mensTripPieces,
  },
  {
    name: 'Gifts', occasion: 'Holiday gifts for three', photo: '/images/gift-couple.webp',
    photoPosition: '50% 30%', menPhotoPosition: '80% top',
    alt: 'A woman in a Happy New Year star headband smiles over a man\'s shoulder as he holds a teal gift box with a blue velvet bow',
    menPhoto: '/images/hero-mens/gift.webp',
    menAlt: 'A man holding a wrapped bottle as a holiday gift',
    menOccasion: 'Holiday gifts for three',
    pieces: giftPieces,
    menPieces: mensGiftPieces,
  },
  {
    name: 'New role', occasion: 'The first day at a new job', photo: '/images/new-role-laptop.webp',
    photoPosition: '48% top', menPhotoPosition: '48% 66%',
    alt: 'A woman holding a laptop in a taupe suit, white top and rust neck scarf',
    menPhoto: '/images/hero-mens/new-role.webp',
    menAlt: 'A man in a gray coat and sunglasses',
    menOccasion: 'The first day at a new job',
    pieces: workPieces,
    menPieces: mensWorkPieces,
  },
];

export type ExampleName = 'Keynote' | 'Trip' | 'Gifts' | 'New role';

/**
 * Occasion photos with tabs; over each photo, one text from Roz carrying what she'd send at that point (HeroBubble).
 * `order` sets which situations show and in what order (default: Keynote, Trip, Gifts, New role).
 */
/** True while the welcome (or its reveal) is on screen; index.html and LookWelcome set these classes. */
const isWelcoming = () => {
  const list = document.documentElement.classList;
  return list.contains('sf-welcoming') || list.contains('sf-reveal');
};

/** `slideSeconds`: how long each situation shows before the next. `openingSeconds`: how much longer the first one shows each
 *  time the slides come round to it, for the page's own opening words. `onSelect`: told of each one the timer or a tab brings
 *  up; when the slides come round, it gets null first, then the first situation once the opening words have had their time. */
export function HeroOccasions({ order, slideSeconds = 6.5, openingSeconds = 0, onSelect }: { order?: ExampleName[]; slideSeconds?: number; openingSeconds?: number; onSelect?: (name: ExampleName | null) => void } = {}) {
  const examples = order ? order.map((name) => ALL_EXAMPLES.find((e) => e.name === name)!) : ALL_EXAMPLES;
  const [index, setIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [motion, setMotion] = useState(true);
  // Whether the slide on screen began with the opening words. It stays true for the whole slide, so its timer never jumps
  const [opening, setOpening] = useState(openingSeconds > 0);
  const example = examples[index];
  const container = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  // As the page scrolls past, the piece turns and its layers pull apart (index.css: --part, 0 flat to 1 just past
  // halfway); from there Roz's text and the tabs fade out (--gone, 0 to 1), then the photo (--photo-gone). --part keeps
  // growing past 1 at the same pace until the photo has gone, so nothing fades while standing still.
  // It starts from wherever the slideshow rests at the top of the page or, stacked below the copy, once its top is a
  // fifth of the way down the screen. Set on the element, so scrolling never re-renders.
  useScrollDriven(
    useReducedMotion(),
    () => {
      if (!container.current) return;
      const { top, height } = container.current.getBoundingClientRect(); // the container: the stage's own box is tilted
      const start = Math.min(top + window.scrollY, window.innerHeight * 0.2);
      const scrolled = (start - top) / height;
      const between = (from: number, to: number) => Math.min(1, Math.max(0, (scrolled - from) / (to - from)));
      const photoGoneAt = 0.85;
      const gone = between(0.55, 0.72);
      stage.current?.style.setProperty('--part', (between(0, photoGoneAt) * (photoGoneAt / 0.55)).toFixed(3));
      stage.current?.style.setProperty('--gone', gone.toFixed(3));
      stage.current?.style.setProperty('--photo-gone', between(0.62, photoGoneAt).toFixed(3));
      stage.current?.toggleAttribute('data-gone', gone > 0.9); // too faint to see: not clickable either
    },
    () => {
      stage.current?.style.removeProperty('--part');
      stage.current?.style.removeProperty('--gone');
      stage.current?.style.removeProperty('--photo-gone');
      stage.current?.removeAttribute('data-gone');
    },
  );
  // The welcome (/?welcome) covers the page: hold the slideshow on its first photo until the welcome has gone
  const [welcoming, setWelcoming] = useState(() => typeof document !== 'undefined' && isWelcoming());
  const imagePreference = useImagePref();
  /** The photo frame's width: the full column on phones, 36rem on tablets, about 40% of the screen beside the copy */
  const PHOTO_SIZES = '(min-width: 1024px) 40vw, (min-width: 768px) 576px, 100vw';
  const photoFor = (itemIndex: number, preference: 'women' | 'men') => {
    const item = examples[itemIndex];
    return preference === 'men' ? item.menPhoto : item.photo;
  };
  const photoStyle = (itemIndex: number): React.CSSProperties => {
    const item = examples[itemIndex];
    const position = imagePreference === 'men' ? item.menPhotoPosition : item.photoPosition;
    const scale = imagePreference === 'men' ? item.menPhotoScale : undefined;
    return {
      objectPosition: position,
      scale,
      transformOrigin: scale ? '90% 100%' : undefined,
    };
  };
  const altFor = imagePreference === 'men' ? example.menAlt : example.alt;
  const activePhoto = photoFor(index, imagePreference);

  useEffect(() => {
    setMotion(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (previousIndex === null) return;
    const timeout = window.setTimeout(() => setPreviousIndex(null), 650);
    return () => window.clearTimeout(timeout);
  }, [index, previousIndex]);

  const select = (next: number, withOpening = false) => {
    onSelect?.(withOpening ? null : (examples[next].name as ExampleName));
    if (next === index) return;
    setOpening(withOpening);
    setPreviousIndex(index);
    setIndex(next);
  };
  /** The timer's next slide. Only the timer brings the opening words back: a tapped tab says what it's for straight away */
  const advance = () => {
    const next = (index + 1) % examples.length;
    select(next, next === 0 && openingSeconds > 0);
  };

  useEffect(() => {
    const html = document.documentElement;
    const sync = () => setWelcoming(isWelcoming());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(html, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    // The page's headline follows the slides (onSelect), so they run while any of the hero is on screen, not only the
    // photo: stacked, the photo starts below the headline
    observer.observe(element.closest('section') ?? element);
    return () => observer.disconnect();
  }, []);

  const tabs = (
        <div role="group" aria-label="Choose a sample exchange" className="relative isolate z-[1] grid w-full rounded-full bg-stone-100 p-1 shadow-[0_12px_30px_-14px_rgba(28,25,23,0.45)]" style={{ gridTemplateColumns: `repeat(${examples.length}, minmax(0, 1fr))` }}>
          <div aria-hidden className="pointer-events-none absolute inset-1">
            <div className="occ-pill relative h-full rounded-full bg-white text-brand-600 shadow-sm" style={{ width: `${100 / examples.length}%`, transform: `translateX(${index * 100}%)` }}>
              <svg key={index} className="absolute inset-0 h-full w-full" aria-hidden>
                <rect className={opening ? 'occ-tab-progress occ-tab-opening' : 'occ-tab-progress'} x="1" y="1" rx="18" pathLength="100" fill="none" stroke="currentColor" strokeWidth="2"
                  style={{ width: 'calc(100% - 2px)', height: 'calc(100% - 2px)', animationDuration: opening ? `${openingSeconds + slideSeconds}s, ${openingSeconds}s` : `${slideSeconds}s`, animationPlayState: visible && !welcoming ? undefined : 'paused' }}
                  onAnimationEnd={(e) => (e.animationName === 'occ-tab-opening' ? select(index) : advance())} />
              </svg>
            </div>
          </div>
          {examples.map((item, i) => (
            <button key={item.name} type="button" aria-pressed={i === index} onClick={() => select(i)}
              className={'relative rounded-full whitespace-nowrap px-1 py-2 text-[13px] leading-5 max-[359px]:text-[12px] sm:px-2 sm:text-sm font-medium cursor-pointer lg:py-1.5 lg:text-[12px] ' + (i === index ? 'text-stone-900' : 'text-stone-600 hover:text-stone-900')}>
              {item.name}
            </button>
          ))}
        </div>
  );

  const men = imagePreference === 'men';
  return (
    <div ref={container} className="occasion-showcase relative mt-7 grid gap-3 mx-auto w-(--tall-photo) border-t border-stone-200 pt-5 md:max-w-xl lg:mt-0 lg:mr-0 lg:max-w-none lg:border-0 lg:pt-0">
      {/* The photo, Roz's text and the tabs turn together, as one piece, as the page scrolls (index.css: hero-stage) */}
      <div ref={stage} className="hero-stage grid min-w-0">
      <div
        // One fixed frame, a tall 2:3 magazine crop, for every photo, so switching situations (or women / men) never
        // shifts the layout
        className="relative min-w-0 aspect-[2/3] hero-stage-photo"
      >
        <div aria-hidden className="hero-stage-back" />
        <div className="hero-stage-image absolute inset-0 overflow-hidden">
        {previousIndex !== null && motion && <img key={examples[previousIndex].name} src={photoFor(previousIndex, imagePreference)} srcSet={srcSetFor(photoFor(previousIndex, imagePreference))} sizes={PHOTO_SIZES} alt="" aria-hidden="true" style={photoStyle(previousIndex)} className="occasion-photo absolute inset-0 w-full h-full object-cover" />}
        {/* The first photo is the page's largest paint: fetch it ahead of everything else */}
        <SwapPhoto key={example.name} src={activePhoto} sizes={PHOTO_SIZES} alt={altFor} style={photoStyle(index)} width={480} height={560}
          {...(previousIndex === null ? { fetchpriority: 'high' } : {})}
          className={previousIndex !== null && motion ? 'occasion-photo-in' : undefined} />
        </div>
        {/* Remounted when the welcome leaves, so Roz's first text types in where the visitor can see it */}
        <HeroBubble
          key={welcoming ? 'behind-welcome' : 'shown'}
          kind={example.name as BubbleKind}
          men={men}
          pieces={men ? example.menPieces : example.pieces}
          occasion={men ? example.menOccasion : example.occasion}
          className="hero-stage-note left-3 right-3 sm:right-auto sm:w-[24rem] md:left-4 sm:max-w-[calc(100%-2rem)]"
          style={{ bottom: '4.5rem' }} // clear of the tabs, which sit on the photo below it
        />
      </div>
      {/* On the photo, with the same gap below as at the sides, in line with Roz's text above them */}
      <div className="hero-stage-tabs absolute inset-x-3 bottom-3 md:inset-x-4 md:bottom-4">{tabs}</div>
      </div>
    </div>
  );
}

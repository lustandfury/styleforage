import React, { useEffect, useRef, useState } from 'react';
import { srcSetFor } from '../../utils/srcSet';
import {
  resortPieces, workPieces, giftPieces,
  mensKeynotePieces, mensTripPieces, mensWorkPieces, mensGiftPieces,
} from '../../data/occasionPieces';
import { keynotePieces } from './KeynotePieces';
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
    name: 'Trip', occasion: 'A resort weekend with friends', photo: '/images/trip-woman.webp',
    photoPosition: '50% 30%', menPhotoPosition: '100% 100%', menPhotoScale: 1.5, // zoomed from the bottom-right corner, so it always fills the frame
    alt: 'A woman in a camel coat pulling a black carry-on along a wet path',
    menPhoto: '/images/hero-mens/resort.webp',
    menAlt: 'A man in a dark coat with a suitcase, travelling through the city',
    menOccasion: 'A city trip with one carry-on',
    pieces: resortPieces,
    menPieces: mensTripPieces,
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
  {
    name: 'Gifts', occasion: 'Holiday gifts for three', photo: '/images/gift-exchange.webp',
    photoPosition: '50% 70%', menPhotoPosition: '80% top',
    alt: 'A couple in patterned holiday sweaters share a red gift box tied with a gold ribbon',
    menPhoto: '/images/hero-mens/gift.webp',
    menAlt: 'A man holding a wrapped bottle as a holiday gift',
    menOccasion: 'Holiday gifts for three',
    pieces: giftPieces,
    menPieces: mensGiftPieces,
  },
];

type ExampleName = 'Keynote' | 'Trip' | 'New role' | 'Gifts';

/**
 * Occasion photos with tabs; over each photo, one text from Roz carrying what she'd send at that point (HeroBubble).
 * `order` sets which situations show and in what order (default: Keynote, Trip, New role, Gifts).
 */
/** `slideSeconds`: how long each situation shows before the next (6.5s on the home page). */
export function HeroOccasions({ order, slideSeconds = 6.5 }: { order?: ExampleName[]; slideSeconds?: number } = {}) {
  const examples = order ? order.map((name) => ALL_EXAMPLES.find((e) => e.name === name)!) : ALL_EXAMPLES;
  const [index, setIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [motion, setMotion] = useState(true);
  const example = examples[index];
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [imagePreference, setImagePreference] = useState<'women' | 'men'>(() => {
    try { return localStorage.getItem('sf-image-preference') === 'men' ? 'men' : 'women'; } catch { return 'women'; }
  });

  useEffect(() => {
    const update = (event: Event) => setImagePreference((event as CustomEvent<'women' | 'men'>).detail);
    window.addEventListener('sf-image-preference-change', update);
    return () => window.removeEventListener('sf-image-preference-change', update);
  }, []);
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

  /** Which way the last swipe went, so the incoming photo slides in from that side (tabs and autoplay just crossfade) */
  const [swipeDirection, setSwipeDirection] = useState<'next' | 'prev' | null>(null);
  /** Once someone swipes, they're choosing for themselves: the slideshow stops advancing on its own */
  const [autoplay, setAutoplay] = useState(true);
  const select = (next: number, direction: 'next' | 'prev' | null = null) => {
    if (next === index) return;
    setSwipeDirection(direction);
    setPreviousIndex(index);
    setIndex(next);
  };

  // Swipe the photo sideways on touch screens to step through the situations (wrapping at either end).
  // `touch-action: pan-y` leaves vertical scrolling to the browser, which cancels the pointer if the page scrolls.
  const drag = useRef<{ id: number; x: number; y: number; t: number; horizontal: boolean | null } | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const endDrag = () => { drag.current = null; setDragging(false); setDragOffset(0); };
  const swipeHandlers = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse' || examples.length < 2) return;
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, horizontal: null };
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (d.horizontal === null && Math.hypot(dx, dy) > 8) {
        d.horizontal = Math.abs(dx) > Math.abs(dy);
        if (d.horizontal) setDragging(true);
      }
      // The photo follows the finger a little, with resistance, so the gesture feels attached
      if (d.horizontal && motion) setDragOffset(Math.max(-48, Math.min(48, dx * 0.35)));
    },
    onPointerUp: (e: React.PointerEvent) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x;
      const velocity = Math.abs(dx) / Math.max(1, e.timeStamp - d.t);
      if (d.horizontal && (Math.abs(dx) > 50 || (Math.abs(dx) > 20 && velocity > 0.4))) {
        const n = examples.length;
        setAutoplay(false);
        if (dx < 0) select((index + 1) % n, 'next');
        else select((index - 1 + n) % n, 'prev');
      }
      endDrag();
    },
    onPointerCancel: endDrag,
  };

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const tabs = (
        <div role="group" aria-label="Choose a sample exchange" className="relative isolate z-[1] grid w-full grid-cols-4 rounded-full bg-stone-100 p-1">
          <div aria-hidden className="pointer-events-none absolute inset-1">
            <div className="occ-pill relative h-full w-1/4 rounded-full bg-white text-sage-600 shadow-sm" style={{ transform: `translateX(${index * 100}%)` }}>
              {autoplay && <svg key={index} className="absolute inset-0 h-full w-full" aria-hidden>
                <rect className="occ-tab-progress" x="1" y="1" rx="18" pathLength="100" fill="none" stroke="currentColor" strokeWidth="2"
                  style={{ width: 'calc(100% - 2px)', height: 'calc(100% - 2px)', animationDuration: `${slideSeconds}s`, animationPlayState: visible && !dragging ? undefined : 'paused' }}
                  onAnimationEnd={() => select((index + 1) % examples.length)} />
              </svg>}
            </div>
          </div>
          {examples.map((item, i) => (
            <button key={item.name} type="button" aria-pressed={i === index} onClick={() => select(i)}
              className={'relative rounded-full px-2 py-2 text-sm font-medium cursor-pointer lg:py-1.5 lg:text-[12px] ' + (i === index ? 'text-stone-900' : 'text-stone-600 hover:text-stone-900')}>
              {item.name}
            </button>
          ))}
        </div>
  );

  const men = imagePreference === 'men';
  return (
    <div ref={container} className="occasion-showcase relative mt-7 grid gap-3 border-t border-stone-200 pt-5 md:mx-auto md:max-w-xl lg:mt-0 lg:max-w-none lg:border-0 lg:pt-0">
      <div
        // One fixed frame for every photo, so switching situations (or women / men) never shifts the layout
        className="relative min-w-0 h-[clamp(26rem,118vw,34rem)] md:h-[40rem] lg:h-[calc((clamp(28rem,43vw,38rem)+6rem)*0.85)] overflow-hidden rounded-3xl bg-stone-100 touch-pan-y select-none"
        {...swipeHandlers}
      >
        {previousIndex !== null && motion && <img key={examples[previousIndex].name} src={photoFor(previousIndex, imagePreference)} srcSet={srcSetFor(photoFor(previousIndex, imagePreference))} sizes={PHOTO_SIZES} alt="" aria-hidden="true" style={photoStyle(previousIndex)} className="occasion-photo absolute inset-0 w-full h-full object-cover rounded-3xl" />}
        {/* The first photo is the page's largest paint: fetch it ahead of everything else */}
        <img key={`${example.name}-${imagePreference}`} src={activePhoto} srcSet={srcSetFor(activePhoto)} sizes={PHOTO_SIZES} alt={altFor} width={480} height={560} draggable={false}
          style={{ ...photoStyle(index), translate: dragOffset ? `${dragOffset}px 0` : undefined, transition: dragging ? 'none' : 'translate 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)' }}
          {...(previousIndex === null ? { fetchpriority: 'high' } : {})}
          className={`absolute inset-0 w-full h-full object-cover rounded-3xl ${previousIndex !== null && motion ? (swipeDirection ? `occasion-photo-in occasion-photo-${swipeDirection}` : 'occasion-photo-in') : ''}`} />
        <HeroBubble
          kind={example.name as BubbleKind}
          men={men}
          pieces={men ? example.menPieces : example.pieces}
          occasion={men ? example.menOccasion : example.occasion}
          className="left-3 right-3 sm:right-auto sm:w-[24rem] md:left-4"
          style={{ bottom: '0.75rem' }}
        />
      </div>
      <div className="mx-auto w-full max-w-[38.88rem] lg:max-w-[33rem]">{tabs}</div>
    </div>
  );
}

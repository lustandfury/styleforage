import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useReducedMotion } from '../sections/year/yearData';
import { RozCrew } from './RozCrew';
import { FoilMark } from './FoilMark';

/**
 * /d's "Behind Style Forage" with Roz's clip (vertical, with sound and its own burned-in caption) in place of the
 * cut-out photo. The clip always keeps iPhone proportions (393×852, rounded, no phone body) at every screen
 * size; the layouts differ only in how the story sits around it. Four to choose between, on /d with
 * ?behind=reel|band|centre|card; a small picker under the section flips between them. Remove the losers once
 * one is chosen.
 *
 * The clip plays muted and looped only while on screen, starts from a poster frame, and loads nothing until it
 * nears the viewport. Reduced motion shows the poster with a play button. A sound toggle lets visitors hear it.
 */

export const BEHIND_LAYOUTS = { reel: 'Reel', band: 'Band', centre: 'Centre', card: 'Card' } as const;
export type BehindLayout = keyof typeof BEHIND_LAYOUTS;

// Roz's Reel on the four pairs of shoes every woman should own (1:40, 9:16, with sound and burned-in captions)
const SRC = '/video/roz-footwear-reel.mp4';
const POSTER = '/video/roz-footwear-reel-poster.webp';
const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-sage-600';
const headline = 'font-serif font-semibold leading-[1] tracking-[-0.02em] text-stone-900';
const dropCap =
  'first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-serif first-letter:text-[4.2rem] first-letter:font-semibold first-letter:leading-[0.8] first-letter:text-[#9a7228] md:first-letter:text-[5.4rem]';

const Story: React.FC<{ className?: string; cap?: boolean }> = ({ className = '', cap = true }) => (
  <div className={`font-serif text-[1.2rem] leading-[1.5] text-stone-800 md:text-[1.45rem] md:leading-[1.45] ${className}`}>
    <p className={cap ? dropCap : ''}>
      Style Forage began as a blog more than a decade ago and grew, season by season, into the service it is today. The
      stylist behind it is Roz.
    </p>
    <p className="mt-4">
      She styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. Now she looks
      after a small circle of clients: she learns what suits you, remembers what’s coming up, and is honest about what
      works.
    </p>
  </div>
);

const Ornament: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center gap-5 ${className}`} aria-hidden>
    <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#c9aa52]" />
    <FoilMark className="h-[72px] md:h-[84px]" />
    <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#c9aa52]" />
  </div>
);

/** The clip: muted loop while on screen, poster until then, play/pause and sound toggles. */
const RozClip: React.FC<{
  className?: string;
  style?: React.CSSProperties;
  videoClassName?: string;
  controlsClassName?: string;
}> = ({ className = '', style, videoClassName = '', controlsClassName = 'bottom-3 right-3' }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false); // load the file only once it's close
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false); // the visitor paused it: don't restart on scroll

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true);
        if (reduced || paused) return;
        if (e.intersectionRatio >= 0.35) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: [0, 0.35], rootMargin: '300px 0px' },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduced, paused]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    setNear(true);
    if (v.paused) {
      setPaused(false);
      v.play().catch(() => {});
    } else {
      setPaused(true);
      v.pause();
    }
  };
  const btn =
    'flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-white/90 backdrop-blur-sm transition-colors hover:bg-black/45';

  return (
    <div className={`relative overflow-hidden bg-black ${className}`} style={style}>
      <video
        ref={ref}
        src={near ? SRC : undefined}
        poster={POSTER}
        muted={muted}
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={`h-full w-full ${videoClassName || 'object-cover'}`}
        aria-label="Roz on the four pairs of shoes every woman should own."
      />
      <div className={`absolute flex gap-1.5 ${controlsClassName}`}>
        <button type="button" onClick={toggle} className={btn} aria-label={playing ? 'Pause video' : 'Play video'}>
          {playing ? <Pause size={13} /> : <Play size={13} className="translate-x-px" />}
        </button>
        <button type="button" onClick={() => setMuted((m) => !m)} className={btn} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
          {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
        </button>
      </div>
    </div>
  );
};

/**
 * The frame: iPhone proportions (393×852) at every screen size, as a plain rounded frame (no phone body). The
 * 9:16 clip fills it, trimmed a little at the sides; the crop leans left because Roz stands at the left edge. Its
 * width is capped by the viewport height too, so the whole frame always fits on screen.
 */
const IPHONE = 393 / 852;
const Frame: React.FC<{ width?: string; className?: string }> = ({ width = '17rem', className = '' }) => (
  <div className={`relative shrink-0 ${className}`} style={{ width: `min(${width}, calc((100svh - 7rem) * ${IPHONE.toFixed(4)}))` }}>
    <RozClip
      className="w-full shadow-[0_24px_48px_-28px_rgba(28,25,23,0.35)]"
      style={{ aspectRatio: '393 / 852', borderRadius: '9% / 4.15%' }}
      videoClassName="object-cover object-[30%_50%]"
      controlsClassName="bottom-[3.5%] right-[5%]"
    />
  </div>
);

/* ---- The four layouts: the frame is the same in each, only the story around it changes ---- */

/** Reel: the story on the left, the video on the right. */
const Reel = () => (
  <div className="mx-auto w-full max-w-[1080px] px-5 sm:px-8">
    <div className="grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_auto] md:gap-20">
      <div>
        <p className={eyebrow}>Behind Style Forage</p>
        <h2 className={`${headline} mt-4 text-[2.6rem] md:text-[4rem]`}>Someone who knows your style.</h2>
        <Ornament className="mt-6" />
        <Story className="mt-8" />
      </div>
      <Frame width="18rem" className="mx-auto" />
    </div>
  </div>
);

/** Band: a full-width dark band, a blurred still behind, the video beside the headline; the story follows. */
const Band = () => (
  <>
    <div className="relative overflow-hidden bg-stone-900">
      <img src={POSTER} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/20" aria-hidden />
      <div className="relative mx-auto grid w-full max-w-[1080px] items-center gap-10 px-5 py-14 sm:px-8 md:grid-cols-[minmax(0,1fr)_auto] md:gap-16 md:py-20">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/75">Behind Style Forage</p>
          <h2 className="mt-4 max-w-[12ch] font-serif text-[2.6rem] font-semibold leading-[1] tracking-[-0.02em] text-white md:text-[4.5rem]">
            Someone who knows your style.
          </h2>
        </div>
        <Frame width="17rem" className="mx-auto" />
      </div>
    </div>
    <div className="mx-auto w-full max-w-[780px] px-5 pt-14 sm:px-8 md:pt-20">
      <Ornament className="justify-center" />
      <Story className="mt-8" />
    </div>
  </>
);

/** Centre: the headline centred, the video between the two paragraphs (stacked on phones). */
const Centre = () => (
  <div className="mx-auto w-full max-w-[1080px] px-5 sm:px-8">
    <p className={`${eyebrow} text-center`}>Behind Style Forage</p>
    <h2 className={`${headline} mx-auto mt-4 max-w-[16ch] text-center text-[2.6rem] md:text-[4.25rem]`}>Someone who knows your style.</h2>
    <Ornament className="mt-6 justify-center" />
    <div className="mt-10 grid items-center gap-10 font-serif text-[1.2rem] leading-[1.5] text-stone-800 md:mt-14 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-14 lg:text-[1.35rem]">
      <p className={dropCap}>
        Style Forage began as a blog more than a decade ago and grew, season by season, into the service it is today.
        The stylist behind it is Roz.
      </p>
      <Frame width="17rem" className="order-first mx-auto lg:order-none" />
      <p>
        She styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. Now she
        looks after a small circle of clients: she learns what suits you, remembers what’s coming up, and is honest
        about what works.
      </p>
    </div>
  </div>
);

/** Card: the story in a soft tinted card, the video breaking out of its right edge (overlapping its foot on phones). */
const Card = () => (
  <div className="mx-auto w-full max-w-[1080px] px-5 sm:px-8">
    <div className="relative md:pr-[11rem] lg:pr-[13rem]">
      <div className="rounded-[28px] bg-[#f3ede3] px-6 py-10 md:px-12 md:py-14 md:pr-[9rem] lg:pr-[10rem]">
        <p className={eyebrow}>Behind Style Forage</p>
        <h2 className={`${headline} mt-4 max-w-[13ch] text-[2.6rem] md:text-[3.75rem]`}>Someone who knows your style.</h2>
        <Story className="mt-8 max-w-[34rem]" />
        <Ornament className="mt-8" />
      </div>
      <Frame
        width="18rem"
        className="mx-auto -mt-6 md:absolute md:right-0 md:top-1/2 md:mt-0 md:-translate-y-1/2"
      />
    </div>
  </div>
);

const LAYOUT: Record<BehindLayout, React.FC> = { reel: Reel, band: Band, centre: Centre, card: Card };

export const BehindVideo: React.FC<{ layout: BehindLayout; picker?: React.ReactNode }> = ({ layout, picker }) => {
  const Layout = LAYOUT[layout];
  const full = layout === 'band';
  return (
    <section id="behind" className={`border-t border-stone-200 ${full ? 'pb-20 md:pb-28' : 'py-20 md:py-28'}`}>
      <Layout />
      <div className="mx-auto w-full max-w-[780px] px-5 sm:px-8">
        <RozCrew />
        {picker}
      </div>
    </section>
  );
};

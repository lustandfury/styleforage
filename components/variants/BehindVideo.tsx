import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useReducedMotion } from '../sections/year/yearData';
import { RozCrew } from './RozCrew';
import { FoilMark } from './FoilMark';

/**
 * /d's "Behind Style Forage" with Roz's street clip (vertical, ~9s, with sound and its own burned-in caption) in
 * place of the cut-out photo. Four layouts to choose between, on /d with ?behind=reel|split|band|arch; a small
 * picker under the section flips between them. Remove the losers once one is chosen.
 *
 * The clip plays muted and looped only while on screen, starts from a poster frame, and loads nothing until it
 * nears the viewport. Reduced motion shows the poster with a play button. A sound toggle lets visitors hear it.
 */

export const BEHIND_LAYOUTS = { reel: 'Reel', split: 'Split', band: 'Band', arch: 'Arch' } as const;
export type BehindLayout = keyof typeof BEHIND_LAYOUTS;

const SRC = '/video/roz-in-capris.mp4';
const POSTER = '/video/roz-in-capris-poster.webp';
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
const RozClip: React.FC<{ className?: string; videoClassName?: string; controlsClassName?: string }> = ({
  className = '',
  videoClassName = '',
  controlsClassName = 'bottom-3 right-3',
}) => {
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
    'flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/65';

  return (
    <div className={`relative overflow-hidden bg-stone-200 ${className}`}>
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
        className={`h-full w-full object-cover ${videoClassName}`}
        aria-label="Roz walking down a Toronto street in a black blazer and capris."
      />
      <div className={`absolute flex gap-2 ${controlsClassName}`}>
        <button type="button" onClick={toggle} className={btn} aria-label={playing ? 'Pause video' : 'Play video'}>
          {playing ? <Pause size={15} /> : <Play size={15} className="translate-x-px" />}
        </button>
        <button type="button" onClick={() => setMuted((m) => !m)} className={btn} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
          {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
      </div>
    </div>
  );
};

/* ---- The four layouts ---- */

/** Reel: the clip as it was made, in a phone, beside the story. Embraces the caption; reads as "her feed". */
const Reel = () => (
  <div className="mx-auto w-full max-w-[1080px] px-5 sm:px-8">
    <div className="grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-16">
      <div>
        <p className={eyebrow}>Behind Style Forage</p>
        <h2 className={`${headline} mt-4 text-[2.6rem] md:text-[4rem]`}>Someone who knows your style.</h2>
        <Ornament className="mt-6" />
        <Story className="mt-8" />
      </div>
      <div className="mx-auto w-full max-w-[20rem] rounded-[2.6rem] bg-stone-900 p-2.5 shadow-[0_40px_80px_-40px_rgba(28,25,23,0.6)]">
        <RozClip className="aspect-[9/16] rounded-[2.1rem]" controlsClassName="bottom-4 right-4" />
      </div>
    </div>
  </div>
);

/** Split: a tall editorial portrait on the left, filling the column, with the story set right. */
const Split = () => (
  <div className="mx-auto w-full max-w-[1080px] px-5 sm:px-8">
    <div className="grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-center md:gap-16">
      <RozClip className="aspect-[4/5] rounded-[24px] md:aspect-[9/14]" />
      <div>
        <p className={eyebrow}>Behind Style Forage</p>
        <h2 className={`${headline} mt-4 text-[2.6rem] md:text-[3.75rem]`}>Someone who knows your style.</h2>
        <Story className="mt-8" />
        <Ornament className="mt-8" />
      </div>
    </div>
  </div>
);

/**
 * Band: a full-width dark band. A blurred still of the clip fills it; the clip plays sharp, at its own shape, beside
 * the headline. (Stretching a vertical 720px clip edge to edge crops Roz's head and goes soft, so it stays upright.)
 */
const Band = () => (
  <>
    <div className="relative overflow-hidden bg-stone-900">
      <img src={POSTER} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/20" aria-hidden />
      <div className="relative mx-auto grid w-full max-w-[1080px] items-center gap-10 px-5 py-14 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] md:gap-16 md:py-20">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/75">Behind Style Forage</p>
          <h2 className="mt-4 max-w-[12ch] font-serif text-[2.6rem] font-semibold leading-[1] tracking-[-0.02em] text-white md:text-[4.5rem]">
            Someone who knows your style.
          </h2>
        </div>
        <RozClip className="mx-auto aspect-[9/16] w-full max-w-[17rem] rounded-[22px] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.8)] md:max-w-none" />
      </div>
    </div>
    <div className="mx-auto w-full max-w-[780px] px-5 pt-14 sm:px-8 md:pt-20">
      <Ornament className="justify-center" />
      <Story className="mt-8" />
    </div>
  </>
);

/** Arch: the clip in an arched frame under the headline, like a framed portrait; the story in two columns below. */
const Arch = () => (
  <div className="mx-auto w-full max-w-[880px] px-5 sm:px-8">
    <p className={`${eyebrow} text-center`}>Behind Style Forage</p>
    <h2 className={`${headline} mt-4 text-center text-[2.6rem] md:text-[4.25rem]`}>Someone who knows your style.</h2>
    <div className="relative mx-auto mt-10 w-full max-w-[22rem]">
      <div className="absolute -inset-2 rounded-t-[999px] rounded-b-[28px] border border-[#c9aa52]/60" aria-hidden />
      <RozClip className="aspect-[9/14] rounded-t-[999px] rounded-b-[22px]" />
    </div>
    <Ornament className="mt-10 justify-center" />
    <Story className="mt-8 md:columns-2 md:gap-10 md:text-[1.3rem] [&>p:first-child]:mt-0 [&>p]:break-inside-avoid" />
  </div>
);

const LAYOUT: Record<BehindLayout, React.FC> = { reel: Reel, split: Split, band: Band, arch: Arch };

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

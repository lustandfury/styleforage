import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useReducedMotion } from '../sections/year/yearData';
import { RozCrew } from './RozCrew';
import { FoilMark } from './FoilMark';

/**
 * /d's "Behind Style Forage": the story on the left, opening on a drop cap, and Roz's footwear Reel on the right,
 * with the AI crew cards below. A second layout is being considered (Float, below; /d?behind=roz|forage).
 *
 * The Reel sits in a plain rounded frame at iPhone proportions (393×852) at every screen size: no phone body, one
 * soft shadow. The 9:16 clip fills it, trimmed a little at the sides with the crop leaning left, where Roz stands.
 * The frame's width is capped by the viewport height too, so all of it always fits on screen. The clip plays muted
 * and looped only while on screen, starts from a poster frame, and loads nothing until it nears the viewport;
 * reduced motion leaves it on the poster. Small play/pause and sound buttons sit in its corner.
 */

// Roz's Reel on the four pairs of shoes every woman should own (1:40, 9:16, with sound and burned-in captions)
const SRC = '/video/roz-footwear-reel.mp4';
const POSTER = '/video/roz-footwear-reel-poster.webp';
const IPHONE = 393 / 852;

const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-sage-600';
const dropCap =
  'first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-serif first-letter:text-[4.2rem] first-letter:font-semibold first-letter:leading-[0.8] first-letter:text-[#9a7228] md:first-letter:text-[5.4rem]';
const dropCapSmall =
  'first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-serif first-letter:text-[3.6rem] first-letter:font-semibold first-letter:leading-[0.8] first-letter:text-[#9a7228]';
const btn =
  'flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-white/90 backdrop-blur-sm transition-colors hover:bg-black/45';

const RozReel: React.FC<{ width?: string; shadow?: string }> = ({
  width = '18rem',
  shadow = 'shadow-[0_24px_48px_-28px_rgba(28,25,23,0.35)]',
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

  return (
    <div
      className="relative mx-auto shrink-0"
      style={{ width: `min(${width}, calc((100svh - 7rem) * ${IPHONE.toFixed(4)}))` }}
    >
      <div
        className={`relative w-full overflow-hidden bg-black ${shadow}`}
        style={{ aspectRatio: '393 / 852', borderRadius: '9% / 4.15%' }}
      >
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
          className="h-full w-full object-cover object-[30%_50%]"
          aria-label="Roz on the four pairs of shoes every woman should own."
        />
        <div className="absolute bottom-[3.5%] right-[5%] flex gap-1.5">
          <button type="button" onClick={toggle} className={btn} aria-label={playing ? 'Pause video' : 'Play video'}>
            {playing ? <Pause size={13} /> : <Play size={13} className="translate-x-px" />}
          </button>
          <button type="button" onClick={() => setMuted((m) => !m)} className={btn} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
            {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
        </div>
      </div>
    </div>
  );
};

/** Reel (live): the story on the left, the Reel on the right, the crew below. */
const ReelLayout: React.FC<{ picker?: React.ReactNode }> = ({ picker }) => (
  <section id="behind" className="border-t border-stone-200 py-20 md:py-28">
    <div className="mx-auto w-full max-w-[1080px] px-5 sm:px-8">
      <div className="grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_auto] md:gap-20">
        <div>
          <p className={eyebrow}>Behind Style Forage</p>
          <h2 className="mt-4 font-serif text-[2.6rem] font-semibold leading-[1] tracking-[-0.02em] text-stone-900 md:text-[4rem]">
            Someone who knows your style.
          </h2>
          {/* The card's mark, in its foil, as the section's ornament: the same hand turns up on the card just below */}
          <div className="mt-6 flex items-center gap-5" aria-hidden>
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#c9aa52]" />
            <FoilMark className="h-[72px] md:h-[84px]" />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#c9aa52]" />
          </div>
          <div className="mt-8 font-serif text-[1.2rem] leading-[1.5] text-stone-800 md:text-[1.45rem] md:leading-[1.45]">
            <p className={dropCap}>
              Style Forage began as a blog more than a decade ago and grew, season by season, into the service it is
              today. The stylist behind it is Roz.
            </p>
            <p className="mt-4">
              She styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. Now she
              looks after a small circle of clients: she learns what suits you, remembers what’s coming up, and is honest
              about what works.
            </p>
          </div>
        </div>
        <RozReel />
      </div>
    </div>
    <div className="mx-auto w-full max-w-[780px] px-5 sm:px-8">
      <RozCrew />
      {picker}
    </div>
  </section>
);

/**
 * Float (being considered, on /d?behind=roz|forage): a giant word set across the back of the section in a pale warm
 * tone, ROZ or STYLE FORAGE, drifting slightly sideways as the page scrolls, with the Reel floating in front of it
 * in the middle and the headline and story either side. Stacked on phones, the word sits behind the headline. Light, in the site's palette.
 */
const FLOAT_WORDS = { roz: 'Roz', forage: 'Style Forage' } as const;
type FloatWord = keyof typeof FLOAT_WORDS;

const FloatLayout: React.FC<{ word: FloatWord; picker?: React.ReactNode }> = ({ word, picker }) => {
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const [drift, setDrift] = useState(0); // -1 → 1 as the stage passes through the viewport
  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = stage.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh - r.top) / (vh + r.height); // 0 entering at the bottom, 1 leaving at the top
      setDrift(Math.max(-1, Math.min(1, p * 2 - 1)));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reduced]);

  const long = word === 'forage';
  return (
    <section id="behind" className="overflow-hidden border-t border-stone-200 py-20 md:py-28">
      <p className={`${eyebrow} text-center`}>Behind Style Forage</p>
      <div ref={stage} className="relative mt-10 md:mt-14">
        {/* The giant word, behind everything: behind the headline on phones, across the middle side by side (lg) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 select-none lg:top-1/2 lg:-translate-y-1/2" aria-hidden>
          <p
            className={`whitespace-nowrap text-center font-serif font-semibold uppercase leading-[0.8] tracking-[-0.03em] text-[#efe7da] ${
              long ? 'text-[24vw] lg:text-[12.5vw]' : 'text-[52vw] lg:text-[40vw]'
            }`}
            style={{ transform: `translateX(${drift * (long ? -4 : -3)}vw)` }}
          >
            {long ? (
              <>
                <span className="block lg:inline">Style</span> <span className="block lg:inline">Forage</span>
              </>
            ) : (
              FLOAT_WORDS[word]
            )}
          </p>
        </div>

        <div className="relative mx-auto grid w-full max-w-[1180px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-14">
          <div className="text-center lg:text-left">
            <h2 className="mx-auto max-w-[12ch] font-serif text-[2.4rem] font-semibold leading-[1] tracking-[-0.02em] text-stone-900 md:text-[3.25rem] lg:mx-0">
              Someone who knows your style.
            </h2>
            <div className="mt-6 flex items-center justify-center gap-4 lg:justify-start" aria-hidden>
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#c9aa52]" />
              <FoilMark className="h-[60px] md:h-[68px]" />
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#c9aa52]" />
            </div>
          </div>
          <RozReel width="17rem" shadow="shadow-[0_40px_80px_-40px_rgba(28,25,23,0.45)]" />
          <div className="mx-auto max-w-[30rem] font-serif text-[1.15rem] leading-[1.5] text-stone-800 md:text-[1.25rem] lg:mx-0">
            <p className={dropCapSmall}>
              Style Forage began as a blog more than a decade ago and grew, season by season, into the service it is
              today. The stylist behind it is Roz.
            </p>
            <p className="mt-4">
              She styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. Now she
              looks after a small circle of clients: she learns what suits you, remembers what’s coming up, and is honest
              about what works.
            </p>
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[780px] px-5 sm:px-8">
        <RozCrew />
        {picker}
      </div>
    </section>
  );
};

const CHOICES = { reel: 'Reel', roz: 'ROZ', forage: 'Style Forage' } as const;
type Choice = keyof typeof CHOICES;

/**
 * Roz's section: the Reel layout (live), or on /d?behind=roz|forage the Float layout being considered, with a small
 * picker to flip between all three. Remove the picker and the loser once one is chosen.
 */
export const BehindStory: React.FC = () => {
  const [choice, setChoice] = useState<Choice | null>(() => {
    const q = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('behind');
    return q && q in CHOICES ? (q as Choice) : null;
  });
  if (!choice) return <ReelLayout />;
  const choose = (k: Choice) => {
    const url = new URL(window.location.href);
    url.searchParams.set('behind', k);
    window.history.replaceState(null, '', url.toString());
    setChoice(k);
  };
  const picker = (
    <div className="mt-10 flex justify-center">
      <div className="flex gap-1 rounded-full border border-stone-200 bg-white p-1 shadow-lg">
        <span className="px-3 py-1.5 text-[12px] text-stone-500">Layout</span>
        {(Object.keys(CHOICES) as Choice[]).map((k) => (
          <button key={k} type="button" onClick={() => choose(k)} aria-pressed={choice === k}
            className={`rounded-full px-3 py-1.5 text-[12px] font-semibold ${choice === k ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}`}>
            {CHOICES[k]}
          </button>
        ))}
      </div>
    </div>
  );
  return choice === 'reel' ? <ReelLayout picker={picker} /> : <FloatLayout word={choice} picker={picker} />;
};

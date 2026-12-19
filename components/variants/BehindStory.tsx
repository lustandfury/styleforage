import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Instagram, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useReducedMotion } from '../sections/year/yearData';
import { RozCrew } from './RozCrew';
import { CAPS, RozStory } from './RozStoryCaps';

/**
 * /d's "Behind Style Forage": a giant ROZ set across the back of the section in a pale warm tone, drifting slightly
 * sideways as the page scrolls, with Roz's footwear Reel floating in front of it in the middle, the headline on the
 * left and her story on the right, signed by Roz, with a link to more on Instagram under the Reel; the AI crew cards follow. Stacked on phones,
 * ROZ sits behind the headline and the Reel floats in below it.
 *
 * The Reel sits in a plain rounded frame at iPhone proportions (393×852) at every screen size: no phone body, one
 * soft shadow. The 9:16 clip fills it, trimmed a little at the sides with the crop leaning left, where Roz stands.
 * The frame's width is capped by the viewport height too, so all of it always fits on screen. The clip plays muted
 * and looped only while on screen, starts from a poster frame, and loads nothing until it nears the viewport;
 * reduced motion leaves it on the poster (and ROZ still). Small play/pause and sound buttons sit in its corner.
 */

// Roz's Reel on the four pairs of shoes every woman should own (1:40, 9:16, with sound and burned-in captions)
const SRC = '/video/roz-footwear-reel.mp4';
const POSTER = '/video/roz-footwear-reel-poster.webp';
const IPHONE = 393 / 852;

const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-sage-600';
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

/**
 * Roz's signature, in ink, signing off her story. The file is a placeholder ("Roz" in a script face, outlined):
 * replace /images/roz/roz-signature.svg with her real signature, black on transparent, and nothing else needs to
 * change. It's used as a mask, so it takes the ink colour here; the box is wide and the signature sits left-aligned
 * in it, so any proportion fits.
 */
const SIGNATURE = "url('/images/roz/roz-signature.svg')";
const RozSignature: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    role="img"
    aria-label="Roz"
    className={`inline-block aspect-[5/2] bg-stone-900 ${className}`}
    style={{
      WebkitMask: `${SIGNATURE} left center / contain no-repeat`,
      mask: `${SIGNATURE} left center / contain no-repeat`,
    }}
  />
);

/** MOCK switcher for the Roz-in-the-S variations (?cap=N, from 1), shown while the section is on screen. Remove once chosen. */
const CapPicker: React.FC<{ cap: number; setCap: (n: number) => void; visible: boolean }> = ({ cap, setCap, visible }) => {
  const go = (d: number) => setCap((cap + d + CAPS.length) % CAPS.length);
  return (
    <div
      className={`fixed bottom-24 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-1 rounded-full border border-stone-200 bg-white/95 p-1 font-sans text-[13px] text-stone-800 shadow-lg backdrop-blur transition-opacity duration-300 md:bottom-6 md:left-6 md:translate-x-0 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <button type="button" onClick={() => go(-1)} className="rounded-full p-1.5 hover:bg-stone-100" aria-label="Previous version">
        <ChevronLeft size={16} />
      </button>
      <span className="min-w-[15rem] text-center tabular-nums">
        <span className="text-stone-400">Roz in the S {cap + 1}/{CAPS.length} · </span>
        {CAPS[cap]}
      </span>
      <button type="button" onClick={() => go(1)} className="rounded-full p-1.5 hover:bg-stone-100" aria-label="Next version">
        <ChevronRight size={16} />
      </button>
    </div>
  );
};

const readCap = () => {
  const n = Number(new URLSearchParams(window.location.search).get('cap')) - 1; // ?cap=1 is the first
  return Number.isInteger(n) && n >= 0 && n < CAPS.length ? n : 0;
};

export const BehindStory: React.FC = () => {
  const reduced = useReducedMotion();
  const [cap, setCapState] = useState(readCap);
  const setCap = (n: number) => {
    setCapState(n);
    const u = new URL(window.location.href);
    u.searchParams.set('cap', String(n + 1));
    window.history.replaceState(null, '', u);
  };
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '-30% 0px -30% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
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

  return (
    <section ref={sectionRef} id="behind" className="overflow-hidden border-t border-stone-200 py-20 md:py-28">
      <p className={`${eyebrow} text-center`}>Behind Style Forage</p>
      <div ref={stage} className="relative mt-10 md:mt-14">
        {/* ROZ, behind everything: behind the headline on phones, across the middle side by side (lg) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 select-none lg:top-1/2 lg:-translate-y-1/2" aria-hidden>
          <p
            className="whitespace-nowrap text-center font-serif text-[52vw] font-semibold uppercase leading-[0.8] tracking-[-0.03em] text-[#efe7da] lg:text-[40vw]"
            style={{ transform: `translateX(${drift * -3}vw)` }}
          >
            Roz
          </p>
        </div>

        <div className="relative mx-auto grid w-full max-w-[1180px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-14">
          <h2 className="mx-auto max-w-[12ch] text-center font-serif text-[2.4rem] font-semibold leading-[1] tracking-[-0.02em] text-stone-900 md:text-[3.25rem] lg:mx-0 lg:text-left">
            Someone who knows your style.
          </h2>
          <div className="flex flex-col items-center">
            <RozReel width="17rem" shadow="shadow-[0_40px_80px_-40px_rgba(28,25,23,0.45)]" />
            {/* More of Roz's Reels on Instagram, right under the clip */}
            <a
              href="https://www.instagram.com/styleforage/"
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-5 inline-flex items-center gap-2 py-2 text-[14px] font-medium text-stone-700 transition-colors hover:text-stone-900"
            >
              <Instagram size={16} aria-hidden className="shrink-0" />
              <span className="underline decoration-stone-300 underline-offset-4 transition-colors group-hover:decoration-stone-700">
                See more on Instagram
              </span>
              <ArrowUpRight size={14} aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
          <RozStory variant={cap} sign={<RozSignature className="h-[72px] md:h-[84px]" />} />
        </div>
      </div>
      <div className="mx-auto w-full max-w-[780px] px-5 sm:px-8">
        <RozCrew />
      </div>
      <CapPicker cap={cap} setCap={setCap} visible={inView} />
    </section>
  );
};

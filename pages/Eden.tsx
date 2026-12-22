import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { MessageCircle, Play, RotateCcw } from 'lucide-react';
import { Wordmark } from '../components/variants/FoilMark';
import { ROZ_NUMBER, useTextStart } from '../components/sections/TextRoz';
import { cn } from '../utils/cn';
import '../components/eden.css';

/**
 * The Easter egg behind the QR code on the back of the Evergreen card (components/sections/WardrobeCard.tsx): Eve picks
 * the apple, her clothes come right, and as she looks up the secret message appears. The code can be scanned or
 * clicked; nothing else on the site links here and it is kept out of search (noindex here and in netlify.toml), so it stays a find. The card says "Reach us any time",
 * so the page always ends on a way to text.
 *
 * On a computer the painting hangs in a gilded frame on a salon wall of blue damask (components/eden.css); as she looks
 * up it moves aside and the message appears on the wall beside it. On phones and tablets it is over the painting.
 *
 * There, nothing shows until the frame, the wall and the film have loaded (or PATIENCE runs out).
 *
 * The message never depends on the film: it also shows with reduced motion (over the last frame), if the film fails,
 * and if the browser won't start it by itself (low power mode), beside a play button.
 */
const FILM = '/video/eden.mp4';
const FIRST = '/images/eden/first.webp';
const LAST = '/images/eden/last.webp';
/** The salon on computers (components/eden.css) */
const SALON = ['/images/eden/frame.webp', '/images/eden/damask.svg'];
const COMPUTER = '(min-width: 1024px)';
/** The longest a computer waits for all of it before showing the page anyway */
const PATIENCE = 8000;
/** When Eve looks up, in seconds */
const LOOKS_UP = 6.4;
/** The password: how Roz knows they found it */
const TEXT = 'The apple sent me. Here’s what I have coming up: ';

/** Loaded and decoded, or failed: either way, no longer worth waiting for */
const picture = (src: string) => {
  const img = new Image();
  img.src = src;
  return img.decode().catch(() => {});
};
/** Enough of the film to play it through, or 3s: iPads don't load a film ahead of playing it, and its first frame (the
 *  poster) already fills the painting */
const filmReady = (v: HTMLVideoElement) => new Promise<void>((done) => {
  window.setTimeout(done, 3000);
  if (v.error || v.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) return done();
  v.addEventListener('canplaythrough', () => done(), { once: true });
  v.addEventListener('error', () => done(), { once: true });
});

/** +16472924851 → (647) 292-4851 */
const label = (number: string) => number.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');

const quiet =
  'inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[14px] font-medium text-white/85 transition-colors duration-200 hover:text-white focus-visible:outline-white';

export const Eden: React.FC = () => {
  const film = useRef<HTMLVideoElement>(null);
  /** The frame a replay starts from, held over the film while it goes back to its start */
  const held = useRef<HTMLCanvasElement>(null);
  const [told, setTold] = useState(false);
  /** The film is not playing and won't without a tap */
  const [resting, setResting] = useState(false);
  const [poster, setPoster] = useState(FIRST);
  /** On a computer the salon stays dark until the frame, the wall and the film have all arrived, then appears whole */
  const [ready, setReady] = useState(() => !window.matchMedia(COMPUTER).matches);
  const info = useTextStart();
  const number = (info?.enabled && info.number) || ROZ_NUMBER;

  const rest = () => { setPoster(LAST); setResting(true); setTold(true); };
  const play = () => {
    const v = film.current;
    if (!v) return;
    setTold(false);
    setResting(false);
    v.currentTime = 0;
    v.play().catch((e: DOMException) => { if (e.name !== 'AbortError') rest(); });
  };
  /**
   * Watch again: only the film starts over, its last frame dissolving into the first. On a computer the painting and
   * the message stay where they are; on phones and tablets the message lies over the film, so it steps back until Eve looks up.
   */
  const replay = () => {
    const [v, c] = [film.current, held.current];
    const pen = c?.getContext('2d');
    if (v && c && pen && !resting && v.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      pen.drawImage(v, 0, 0);
      c.style.transition = 'none';
      c.style.opacity = '1';
      let done = false;
      const dissolve = () => {
        if (done) return;
        done = true;
        c.style.transition = 'opacity 900ms cubic-bezier(0.2, 0.8, 0.2, 1)';
        c.style.opacity = '0';
      };
      v.addEventListener('seeked', dissolve, { once: true });
      // Never leave it covering the film if the seek doesn't report back
      window.setTimeout(dissolve, 1500);
    }
    play();
    if (window.matchMedia(COMPUTER).matches) setTold(true);
  };
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = () => (still ? rest() : play());
    if (ready) {
      start();
      return;
    }
    let left = false;
    let timer = 0;
    const everything = Promise.all([
      ...[...SALON, still ? LAST : FIRST].map(picture),
      document.fonts.ready,
      ...(still || !film.current ? [] : [filmReady(film.current)]),
    ]);
    const enough = new Promise<void>((done) => { timer = window.setTimeout(done, PATIENCE); });
    Promise.race([everything, enough]).then(() => {
      if (left) return;
      setReady(true);
      start();
    });
    return () => { left = true; window.clearTimeout(timer); };
  }, []);

  return (
    <div data-told={told || undefined} data-loading={!ready || undefined} aria-busy={!ready} className="eden fixed inset-0 z-10 overflow-hidden bg-black font-sans text-white antialiased">
      <Helmet>
        <title>You found it | Style Forage</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="theme-color" content="#000000" />
      </Helmet>
      <div aria-hidden className="eden-wall" />
      {/* Phones: the painting fills the screen. Tablets: it stands in the dark at its own shape. Computers: it hangs in its frame. */}
      <div className="eden-hang relative mx-auto h-full w-full sm:max-lg:aspect-[9/16] sm:max-lg:w-auto">
        <div aria-hidden className="eden-cords" />
        <div className="eden-painting absolute inset-0 overflow-hidden">
          <video
            ref={film}
            src={FILM}
            poster={poster}
            muted
            playsInline
            preload="auto"
            onTimeUpdate={(e) => { const v = e.currentTarget; if (!v.seeking && v.currentTime >= LOOKS_UP) setTold(true); }}
            onEnded={() => setTold(true)}
            onError={rest}
            className="absolute inset-0 h-full w-full object-cover object-[35%_50%]"
            aria-label="An old master painting comes to life. Eve picks an apple as Adam looks on; light runs from it through her clothes, which mend and fit themselves to her, then through his. She looks up at you and smiles."
          />
          <canvas ref={held} aria-hidden style={{ opacity: 0 }} className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[35%_50%]" />
        </div>
        <div aria-hidden className="eden-frame" />
      </div>
      <a href="/" className="absolute inset-x-0 top-0 mx-auto flex justify-center bg-gradient-to-b from-black/60 to-transparent pb-12 sm:max-lg:w-[56.25svh] lg:inset-x-auto lg:right-16 lg:top-14 lg:bg-none lg:p-0 pt-[calc(1.5rem+env(safe-area-inset-top))] font-serif text-[1.15rem] font-semibold uppercase tracking-[0.14em] text-white focus-visible:outline-white" aria-label="Style Forage, home">
        <Wordmark />
      </a>
      <div
        // Out of reach until it shows. React 18 only passes `inert` through as a string
        {...(told ? {} : ({ inert: '' } as object))}
        className={cn(
          'eden-message absolute inset-x-0 bottom-0 mx-auto bg-gradient-to-t from-black via-black/85 via-65% to-transparent px-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-24 text-center sm:max-lg:w-[56.25svh] lg:inset-x-auto lg:bottom-auto lg:mx-0 lg:bg-none lg:p-0 lg:text-left transition-opacity duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none',
          told ? 'opacity-100 lg:delay-300' : 'pointer-events-none opacity-0',
        )}
      >
        <div className={cn('transition-[translate] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none', told ? 'translate-y-0' : 'translate-y-4 motion-reduce:translate-y-0')}>
          <p className="eden-label text-[12px] font-semibold uppercase tracking-[0.16em] text-gold-400">You found the secret garden</p>
          <h1 className="mt-3 font-serif text-[2.4rem] font-semibold leading-[1.02] tracking-[-0.01em] lg:text-[3.5rem]">She picked well.<br />So did you.</h1>
          <p className="mx-auto mt-3 max-w-[34ch] text-balance text-[15px] leading-[1.5] text-white/85 lg:mx-0 lg:mt-5 lg:text-[17px]">
            One good choice, and everything falls into place. Tell Roz the apple sent you.
          </p>
          <a
            href={`sms:${number}?&body=${encodeURIComponent(TEXT)}`}
            className="mt-5 inline-flex h-14 w-full max-w-[22rem] items-center justify-center gap-2.5 rounded-full bg-brand px-6 text-[16px] font-semibold text-white transition-colors duration-200 hover:bg-brand-dark focus-visible:outline-white"
          >
            <MessageCircle size={18} aria-hidden /> Text Style Forage
          </a>
          {/* A computer may have no Messages app: the number itself */}
          <p className="mt-3 hidden text-[14px] text-white/85 sm:block">or text “The apple sent me” to {label(number)}</p>
          <button type="button" onClick={replay} className={cn(quiet, 'mt-1')}>
            {resting ? <><Play size={14} aria-hidden /> Play the film</> : <><RotateCcw size={14} aria-hidden /> Watch again</>}
          </button>
        </div>
      </div>
    </div>
  );
};

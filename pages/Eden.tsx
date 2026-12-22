import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { MessageCircle, Play, RotateCcw } from 'lucide-react';
import { Wordmark } from '../components/variants/FoilMark';
import { ROZ_NUMBER, useTextStart } from '../components/sections/TextRoz';
import { cn } from '../utils/cn';

/**
 * The Easter egg behind the QR code on the back of the Evergreen card (components/sections/WardrobeCard.tsx): Eve picks
 * the apple, her clothes come right, and as she looks up the secret message appears. Nothing on the site links here and
 * it is kept out of search (noindex here and in netlify.toml), so it stays a find. The card says "Reach us any time",
 * so the page always ends on a way to text.
 *
 * The message never depends on the film: it also shows with reduced motion (over the last frame), if the film fails,
 * and if the browser won't start it by itself (low power mode), beside a play button.
 */
const FILM = '/video/eden.mp4';
const FIRST = '/images/eden/first.webp';
const LAST = '/images/eden/last.webp';
/** When Eve looks up, in seconds */
const LOOKS_UP = 6.4;
/** The password: how Roz knows they found it */
const TEXT = 'The apple sent me. Here’s what I have coming up: ';

/** +16472924851 → (647) 292-4851 */
const label = (number: string) => number.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');

const quiet =
  'inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[14px] font-medium text-white/85 transition-colors duration-200 hover:text-white focus-visible:outline-white';

export const Eden: React.FC = () => {
  const film = useRef<HTMLVideoElement>(null);
  const [told, setTold] = useState(false);
  /** The film is not playing and won't without a tap */
  const [resting, setResting] = useState(false);
  const [poster, setPoster] = useState(FIRST);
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
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) rest();
    else play();
  }, []);

  return (
    <div className="fixed inset-0 z-10 overflow-hidden bg-black font-sans text-white antialiased">
      <Helmet>
        <title>You found it | Style Forage</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="theme-color" content="#000000" />
      </Helmet>
      {/* Phones: the painting fills the screen. Wider: it stands in the dark at its own shape. */}
      <div className="relative mx-auto h-full w-full overflow-hidden sm:aspect-[9/16] sm:w-auto">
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
        <a href="/" className="absolute inset-x-0 top-0 flex justify-center bg-gradient-to-b from-black/60 to-transparent pb-12 pt-[calc(1.5rem+env(safe-area-inset-top))] font-serif text-[1.15rem] font-semibold uppercase tracking-[0.14em] text-white focus-visible:outline-white" aria-label="Style Forage, home">
          <Wordmark />
        </a>
        <div
          // Out of reach until it shows. React 18 only passes `inert` through as a string
          {...(told ? {} : ({ inert: '' } as object))}
          className={cn(
            'absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/85 via-65% to-transparent px-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-24 text-center transition-opacity duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none',
            told ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
        >
          <div className={cn('transition-[translate] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none', told ? 'translate-y-0' : 'translate-y-4 motion-reduce:translate-y-0')}>
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-gold-400">You found the secret garden</p>
            <h1 className="mt-3 font-serif text-[2.4rem] font-semibold leading-[1.02] tracking-[-0.01em]">She picked well.<br />So did you.</h1>
            <p className="mx-auto mt-3 max-w-[34ch] text-balance text-[15px] leading-[1.5] text-white/85">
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
            <button type="button" onClick={play} className={cn(quiet, 'mt-1')}>
              {resting ? <><Play size={14} aria-hidden /> Play the film</> : <><RotateCcw size={14} aria-hidden /> Watch again</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, PhoneOff, RotateCcw, Video } from 'lucide-react';
import { keynotePieces } from '../sections/KeynotePieces';
import { mensKeynotePieces } from '../../data/occasionPieces';
import { useReducedMotion } from '../sections/year/yearData';

/**
 * A mock video call with Roz (/d): a still with a play button; tapping plays a short sequence of frames,
 * like a video. Still images stand in for real footage for now: swap FRAMES' images (or the whole tile for
 * a <video>) once it's filmed. Follows the site's Women / Men image switch.
 */

type Pref = 'women' | 'men';

function useImagePreference(): Pref {
  const [pref, setPref] = useState<Pref>(() => {
    try { return localStorage.getItem('sf-image-preference') === 'men' ? 'men' : 'women'; } catch { return 'women'; }
  });
  useEffect(() => {
    const update = (e: Event) => setPref((e as CustomEvent<Pref>).detail === 'men' ? 'men' : 'women');
    window.addEventListener('sf-image-preference-change', update);
    return () => window.removeEventListener('sf-image-preference-change', update);
  }, []);
  return pref;
}

/** What the camera shows on Roz's side */
const ROZ_TALKING = { src: '/images/roz.webp', position: '50% 30%' };
const ROZ_AT_THE_RAIL = { src: '/images/gallary/Roz-closet.avif', position: '50% 35%' };

const CLIENT = {
  women: '/images/who-are-you/02-stepped-up.webp',
  men: '/images/who-are-you/02-stepped-up-men-thumb.webp',
};

/** One frame per beat of the call. `pieces`: how many of the look's pieces are on screen; `ordered`: the preorder has gone in. */
const FRAMES = [
  { clock: '00:12', roz: ROZ_TALKING, caption: 'Saturday’s the gala? Show me the blazer you mentioned.', pieces: 0 },
  { clock: '01:48', roz: ROZ_TALKING, caption: 'That works beautifully. Let’s build around it.', pieces: 1 },
  { clock: '04:05', roz: ROZ_AT_THE_RAIL, caption: 'Add this top and a wide trouser, and you’re set.', pieces: 3 },
  { clock: '06:40', roz: ROZ_TALKING, caption: 'I’ll order both now. They’ll be with you Thursday.', pieces: 3, ordered: true },
];
const FRAME_MS = 3400;
const RUNTIME = '0:14';

export const CallMock: React.FC = () => {
  const pref = useImagePreference();
  const reduced = useReducedMotion();
  const pieces = (pref === 'men' ? mensKeynotePieces : keynotePieces).slice(0, 3);
  // idle: the poster · playing / paused: in the sequence · ended: the summary card
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'ended'>('idle');
  const [frame, setFrame] = useState(0);
  const timer = useRef(0);

  useEffect(() => {
    if (state !== 'playing') return;
    timer.current = window.setTimeout(() => {
      if (frame < FRAMES.length - 1) setFrame(frame + 1);
      else setState('ended');
    }, FRAME_MS);
    return () => window.clearTimeout(timer.current);
  }, [state, frame]);

  const toggle = () => {
    if (state === 'idle' || state === 'ended') {
      setFrame(0);
      setState('playing');
    } else setState(state === 'playing' ? 'paused' : 'playing');
  };

  const f = FRAMES[frame];
  const live = state === 'playing' || state === 'paused';
  const label =
    state === 'idle' ? `Play a sample video call with Roz, ${RUNTIME}` :
    state === 'ended' ? 'Replay the sample call' :
    state === 'playing' ? 'Pause' : 'Play';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        className="group relative block w-full overflow-hidden rounded-[24px] bg-stone-900 text-left shadow-[0_30px_60px_-30px_rgba(28,25,23,0.45)] outline-none focus-visible:ring-4 focus-visible:ring-sage-500/40 aspect-[4/5] sm:aspect-[16/11]"
      >
        {/* Roz's camera. Each frame cross-fades; a slow push-in while playing stands in for movement. */}
        {FRAMES.map((fr, i) => (
          <img
            key={i}
            src={fr.roz.src}
            alt=""
            style={{ objectPosition: fr.roz.position }}
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] ease-out motion-reduce:transition-none ${
              i === frame ? 'opacity-100' : 'opacity-0'
            } ${state === 'playing' && i === frame && !reduced ? 'scale-[1.06] duration-[3400ms]' : 'scale-100 duration-700'}`}
          />
        ))}
        <span className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/55" aria-hidden />

        {/* Top: who's on the call, the clock, and the progress of the sequence */}
        <span className="absolute inset-x-0 top-0 p-4 sm:p-5">
          {live && (
            <span className="mb-3 flex gap-1" aria-hidden>
              {FRAMES.map((_, i) => (
                <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
                  <span
                    className="block h-full bg-white"
                    style={{
                      width: i < frame ? '100%' : i > frame ? '0%' : undefined,
                      animation: i === frame ? `call-progress ${FRAME_MS}ms linear both` : undefined,
                      animationPlayState: state === 'paused' ? 'paused' : 'running',
                    }}
                  />
                </span>
              ))}
            </span>
          )}
          <span className="flex items-center gap-2 text-[13px] font-medium text-white">
            <span className={`h-2 w-2 rounded-full ${live ? 'bg-red-500' : 'bg-white/70'}`} aria-hidden />
            Roz · Style Forage
            <span className="ml-auto tabular-nums text-white/80">{live ? f.clock : RUNTIME}</span>
          </span>
        </span>

        {/* The client's camera, picture in picture */}
        <span className="absolute right-4 top-16 w-[26%] max-w-[150px] overflow-hidden rounded-xl border-2 border-white/80 shadow-lg sm:right-5 sm:top-20">
          <img src={CLIENT[pref]} alt="" className="aspect-[3/4] w-full object-cover" />
        </span>

        {/* The look as it comes together, on Roz's shared screen */}
        {live && f.pieces > 0 && (
          <span className="absolute left-4 top-16 w-[44%] max-w-[230px] rounded-2xl bg-white/95 p-3 shadow-lg backdrop-blur sm:left-5 sm:top-20">
            <span className="block text-[12px] font-semibold text-stone-900">Saturday’s look</span>
            <span className="mt-2 grid grid-cols-3 gap-1.5">
              {pieces.map((p, i) => (
                <span key={p.name} className={`transition-[opacity,transform] duration-500 motion-reduce:transition-none ${i < f.pieces ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}`}>
                  <img src={p.image} alt="" className="aspect-[3/4] w-full rounded-md bg-stone-100 object-cover" />
                  <span className="mt-1 block truncate text-[10px] text-stone-500">{i === 0 ? 'Yours' : p.retailer === 'Style reference' ? 'New' : p.retailer}</span>
                </span>
              ))}
            </span>
            {f.ordered && (
              <span className="mt-2 flex items-center justify-between rounded-lg bg-sage-50 px-2 py-1.5 text-[11px] font-semibold text-sage-800">
                Ordered · arrives Thu <span aria-hidden>✓</span>
              </span>
            )}
          </span>
        )}

        {/* Captions */}
        {live && (
          <span className="absolute inset-x-4 bottom-20 flex justify-center sm:bottom-24" aria-live="polite">
            <span key={frame} className="occasion-exchange-in max-w-[30rem] rounded-lg bg-black/70 px-3 py-2 text-center text-[14px] leading-snug text-white sm:text-[15px]">
              <span className="font-semibold">Roz:</span> {f.caption}
            </span>
          </span>
        )}

        {/* Call controls (decorative), with play / pause in the middle */}
        <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 p-4 sm:p-5" aria-hidden>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur"><Mic size={17} /></span>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur"><Video size={17} /></span>
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-stone-900 shadow-lg">
            {state === 'playing' ? <Pause size={19} /> : state === 'ended' ? <RotateCcw size={18} /> : <Play size={19} className="translate-x-[1px]" />}
          </span>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-red-500 text-white"><PhoneOff size={17} /></span>
        </span>

        {/* Poster: a big play button and the runtime */}
        {state === 'idle' && (
          <span className="absolute inset-0 grid place-items-center">
            <span className="flex flex-col items-center gap-3">
              <span className="grid h-20 w-20 place-items-center rounded-full bg-white/90 text-stone-900 shadow-xl transition-transform group-hover:scale-105 motion-reduce:transition-none">
                <Play size={30} className="translate-x-[2px]" />
              </span>
              <span className="rounded-full bg-black/55 px-3 py-1 text-[13px] font-medium text-white">Watch a call with Roz · {RUNTIME}</span>
            </span>
          </span>
        )}

        {/* End card */}
        {state === 'ended' && (
          <span className="absolute inset-0 grid place-items-center bg-black/45 p-6">
            <span className="occasion-exchange-in w-full max-w-[20rem] rounded-2xl bg-white p-5 text-center shadow-xl">
              <span className="block text-[13px] text-stone-500">Call ended · 7 min</span>
              <span className="mt-1 block font-serif text-[1.5rem] font-semibold leading-tight text-stone-900">Your look is in your messages.</span>
              <span className="mt-2 block text-[14px] text-stone-600">Two pieces ordered, arriving Thursday.</span>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-sage-700"><RotateCcw size={14} aria-hidden /> Watch again</span>
            </span>
          </span>
        )}
      </button>
      <style>{'@keyframes call-progress{from{width:0}to{width:100%}}'}</style>
    </div>
  );
};

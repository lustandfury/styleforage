import React, { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, PhoneOff, RotateCcw, Video } from 'lucide-react';
import { keynotePieces } from '../sections/KeynotePieces';
import { mensKeynotePieces } from '../../data/occasionPieces';
import { useReducedMotion } from '../sections/year/yearData';

/**
 * A mock video call with Roz (/d), shown as two people on a phone video call (always portrait; the client's own
 * camera bottom right): a still with a play button; tapping plays a short sequence of frames,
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

/** What the camera shows on Roz's side: her selfie-camera still, framed a little differently per beat so the
 *  sequence feels like moving video. */
const ROZ_SELFIE = '/images/call/roz-selfie.webp';
const ROZ_TALKING = { src: ROZ_SELFIE, position: '50% 30%' };
const ROZ_LEANING_IN = { src: ROZ_SELFIE, position: '46% 22%' };

const CLIENT = {
  women: '/images/call/client-rack.webp',
  men: '/images/who-are-you/02-stepped-up-men-thumb.webp',
};

/** One frame per beat of the call. `pieces`: how many of the look's pieces are on screen; `ordered`: the preorder has gone in. */
const FRAMES = [
  { clock: '00:12', roz: ROZ_TALKING, caption: 'Thursday’s the panel? Show me the blazer you mentioned.', pieces: 0 },
  { clock: '01:48', roz: ROZ_LEANING_IN, caption: 'That’s the right note for that room. Let’s build on it.', pieces: 1 },
  { clock: '04:05', roz: ROZ_TALKING, caption: 'Add this top and a wide trouser, and you’re set.', pieces: 3 },
  { clock: '06:40', roz: ROZ_TALKING, caption: 'I’ll order both now. They’ll be with you Tuesday.', pieces: 3, ordered: true },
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
    <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[320px]">
      {/* The phone: always portrait, whatever the screen */}
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        className="group relative block w-full rounded-[46px] bg-stone-900 p-[9px] text-left shadow-[0_40px_80px_-30px_rgba(28,25,23,0.55),inset_0_0_0_1.5px_#4a4743] outline-none ring-1 ring-stone-300 focus-visible:ring-4 focus-visible:ring-brand-500/40"
      >
        <span className="relative block aspect-[9/19.5] overflow-hidden rounded-[38px] bg-stone-800">
          {/* Roz, full screen. Each frame cross-fades; a slow push-in while playing stands in for movement. */}
          {FRAMES.map((fr, i) => (
            <img
              key={i}
              src={fr.roz.src}
              alt=""
              loading="lazy"
              decoding="async"
              style={{ objectPosition: fr.roz.position }}
              className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] ease-out motion-reduce:transition-none ${
                i === frame ? 'opacity-100' : 'opacity-0'
              } ${state === 'playing' && i === frame && !reduced ? 'scale-[1.06] duration-[3400ms]' : 'scale-100 duration-700'}`}
            />
          ))}
          <span className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent via-40% to-black/60" aria-hidden />

          {/* Status bar and the island */}
          <span className="absolute inset-x-0 top-0 flex items-center justify-between px-6 pt-3 text-[11px] font-semibold text-white" aria-hidden>
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <span className="flex items-end gap-[1.5px]">{[4, 6, 8, 10].map((h) => <span key={h} className="w-[2.5px] rounded-sm bg-white" style={{ height: h }} />)}</span>
              <span className="ml-1 h-[10px] w-[20px] rounded-[3px] border border-white/80 p-[1.5px]"><span className="block h-full w-3/4 rounded-[1px] bg-white" /></span>
            </span>
          </span>
          <span className="absolute left-1/2 top-2.5 h-[22px] w-[76px] -translate-x-1/2 rounded-full bg-black" aria-hidden />

          {/* Who's on the call, and how long */}
          <span className="absolute inset-x-0 top-10 flex flex-col items-center text-white">
            <span className="text-[15px] font-semibold drop-shadow">Roz</span>
            <span className="text-[11px] text-white/80 tabular-nums drop-shadow">{live ? f.clock : 'Style Forage'}</span>
            {live && (
              <span className="mt-2 flex w-24 gap-1" aria-hidden>
                {FRAMES.map((_, i) => (
                  <span key={i} className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/30">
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
          </span>

          {/* The client's own camera, small in the bottom corner, above the controls */}
          <span className="absolute bottom-[88px] right-3 w-[31%] overflow-hidden rounded-2xl shadow-[0_8px_20px_-6px_rgba(0,0,0,0.6)] ring-1 ring-white/25">
            <img src={CLIENT[pref]} alt="" loading="lazy" decoding="async" className="aspect-[3/4] w-full object-cover object-[50%_30%]" />
          </span>

          {/* The look as it comes together, shared on screen */}
          {live && f.pieces > 0 && (
            <span className="occasion-exchange-in absolute left-3 top-[49%] w-[60%] rounded-2xl bg-white/95 p-2.5 shadow-lg backdrop-blur">
              <span className="block text-[11px] font-semibold text-stone-900">Thursday’s outfit</span>
              <span className="mt-1.5 grid grid-cols-3 gap-1">
                {pieces.map((p, i) => (
                  <span key={p.name} className={`transition-[opacity,transform] duration-500 motion-reduce:transition-none ${i < f.pieces ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}`}>
                    <img src={p.image} alt="" loading="lazy" decoding="async" className="aspect-[3/4] w-full rounded-md bg-stone-100 object-cover" />
                    <span className="mt-0.5 block truncate text-[9px] text-stone-500">{i === 0 ? 'Yours' : p.retailer === 'Style reference' ? 'New' : p.retailer}</span>
                  </span>
                ))}
              </span>
              {f.ordered && (
                <span className="mt-1.5 flex items-center justify-between rounded-lg bg-brand-50 px-2 py-1 text-[10px] font-semibold text-brand-800">
                  Ordered · arrives Thu <span aria-hidden>✓</span>
                </span>
              )}
            </span>
          )}

          {/* Captions */}
          {live && (
            <span className="absolute left-3 right-[calc(31%+1.25rem)] bottom-[88px] flex justify-start" aria-live="polite">
              <span key={frame} className="occasion-exchange-in rounded-xl bg-black/65 px-3 py-2 text-left text-[12px] leading-snug text-white backdrop-blur">
                {f.caption}
              </span>
            </span>
          )}

          {/* Call controls on a frosted bar, with play / pause standing in for the camera flip */}
          <span className="absolute inset-x-3 bottom-5 flex items-center justify-around rounded-[26px] bg-white/15 px-2 py-2.5 backdrop-blur-md" aria-hidden>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white"><Mic size={17} /></span>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white"><Video size={17} /></span>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-stone-900">
              {state === 'playing' ? <Pause size={17} /> : state === 'ended' ? <RotateCcw size={16} /> : <Play size={17} className="translate-x-[1px]" />}
            </span>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-red-500 text-white"><PhoneOff size={17} /></span>
          </span>

          {/* Poster: a big play button and the runtime */}
          {state === 'idle' && (
            <span className="absolute inset-0 grid place-items-center">
              <span className="flex flex-col items-center gap-3">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-stone-900 shadow-xl transition-transform group-hover:scale-105 motion-reduce:transition-none">
                  <Play size={26} className="translate-x-[2px]" />
                </span>
                <span className="rounded-full bg-black/55 px-3 py-1 text-[12px] font-medium text-white">Watch a call · {RUNTIME}</span>
              </span>
            </span>
          )}

          {/* End card */}
          {state === 'ended' && (
            <span className="absolute inset-0 grid place-items-center bg-black/50 p-4">
              <span className="occasion-exchange-in w-full rounded-2xl bg-white p-4 text-center shadow-xl">
                <span className="block text-[12px] text-stone-500">Call ended · 7 min</span>
                <span className="mt-1 block font-serif text-[1.35rem] font-semibold leading-tight text-stone-900">Everything’s in your messages.</span>
                <span className="mt-2 block text-[13px] text-stone-600">Two pieces ordered, arriving Tuesday.</span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-700"><RotateCcw size={14} aria-hidden /> Watch again</span>
              </span>
            </span>
          )}
        </span>
      </button>
      <style>{'@keyframes call-progress{from{width:0}to{width:100%}}'}</style>
    </div>
  );
};

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Wordmark } from '../variants/FoilMark';
import { srcSetFor } from '../../utils/srcSet';
// The photos (and their srcsets, which index.html preloads for the starting pair) live in welcomeSlides.ts
import { WELCOME_SLIDES, WELCOME_SIZES } from './welcomeSlides';

const IMAGE_PREF_KEY = 'sf-image-preference';
const SLIDE_MS = 4200;
const FADE_MS = 1400;
const ZOOM_MS = 5000;


/** The visual preference welcome opens only on links that ask for it (/?welcome), never by default: see App.tsx. */
export function shouldWelcome(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).has('welcome');
}

/** Once a side is picked, take ?welcome out of the address (keeping any campaign tags), so a reload, the back button or
 *  a shared link opens the page itself */
function clearWelcomeParam(): void {
  const url = new URL(window.location.href);
  url.searchParams.delete('welcome');
  window.history.replaceState(window.history.state, '', url);
}

const WELCOME_SLOGAN = 'Personal wardrobe care';

/**
 * The Style Forage lockup (the wordmark with the apple sprig in the centre, as in the site header), scaled so it
 * is exactly as wide as the slogan under it.
 * Both spans are sized to their own text (w-max), so the slogan sets the width and the
 * wordmark's font size is fitted to match, at every screen width and once fonts load.
 */
function WelcomeWordmark({ wrapperClassName, wordmarkClassName, wordmarkStyle, taglineClassName, hand, marker }: {
  wrapperClassName: string;
  hand?: boolean;
  wordmarkClassName: string;
  wordmarkStyle?: React.CSSProperties;
  taglineClassName: string;
  /** Marks the wordmark for scripts/prerender.mjs, which records its fitted size for the HTML first frame */
  marker?: string;
}) {
  const wordmarkRef = useRef<HTMLSpanElement>(null);
  const sloganRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const word = wordmarkRef.current;
    const slogan = sloganRef.current;
    if (!word || !slogan) return;
    // Scale from the current size: letter-spacing is fixed in px, so run twice to settle
    const fit = () => {
      const size = parseFloat(window.getComputedStyle(word).fontSize);
      const natural = word.getBoundingClientRect().width;
      const target = slogan.getBoundingClientRect().width;
      if (size > 0 && natural > 0 && target > 0) word.style.fontSize = `${(size * target) / natural}px`;
    };
    const refit = () => { fit(); fit(); };
    refit();
    const observer = new ResizeObserver(refit);
    observer.observe(slogan);
    document.fonts?.ready.then(refit);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={wrapperClassName}>
      <span ref={wordmarkRef} data-welcome-wordmark={marker} className={`block w-max ${wordmarkClassName}`} style={wordmarkStyle}><Wordmark hand={hand} /></span>
      <span ref={sloganRef} className={`block w-max ${taglineClassName}`}>{WELCOME_SLOGAN}</span>
    </div>
  );
}

export const LookWelcome: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [brandFade, setBrandFade] = useState(false);
  // The transition screen: once the gold lockup is up, the hand rises to pick the apples, then the site appears
  const [handUp, setHandUp] = useState(false);
  const [picked, setPicked] = useState<'women' | 'men' | null>(null);
  // Each visit starts on a random pair, so returning visitors don't always see the same first photo. index.html's
  // pre-paint script picks it (window.sfWelcomeStart) and preloads that pair, so the photos download alongside the app
  const [slides, setSlides] = useState(() => {
    const picked = (window as Window & { sfWelcomeStart?: number }).sfWelcomeStart;
    const start = typeof picked === 'number' && picked >= 0 && picked < WELCOME_SLIDES.women.length
      ? picked : Math.floor(Math.random() * WELCOME_SLIDES.women.length);
    return { women: start, men: start };
  });
  // Only the photos already shown, and the next pair once the first has had time to arrive, are in the page: the
  // first pair downloads alone rather than sharing the connection with four photos nobody sees yet
  const [mounted, setMounted] = useState<number[]>(() => [slides.women]);
  useEffect(() => {
    const next = (slides.women + 1) % WELCOME_SLIDES.women.length;
    if (mounted.includes(next)) return;
    const id = window.setTimeout(() => setMounted((m) => (m.includes(next) ? m : [...m, next])), 1200);
    return () => window.clearTimeout(id);
  }, [slides.women, mounted]);

  // Both sides change together, in sets (a still image for reduced motion)
  useEffect(() => {
    if (picked || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setSlides((s) => {
      const next = (s.women + 1) % WELCOME_SLIDES.women.length;
      return { women: next, men: next };
    }), SLIDE_MS);
    return () => window.clearInterval(id);
  }, [picked]);

  useEffect(() => {
    const y = window.scrollY;
    const body = document.body.style;
    const previous = { position: body.position, top: body.top, left: body.left, right: body.right, width: body.width, overflow: body.overflow };
    Object.assign(body, { position: 'fixed', top: `-${y}px`, left: '0', right: '0', width: '100%', overflow: 'hidden' });
    return () => {
      Object.assign(body, previous);
      const html = document.documentElement;
      const behavior = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      window.scrollTo(0, y);
      html.style.scrollBehavior = behavior;
    };
  }, []);

  const choosePreference = (choice: 'women' | 'men') => {
    if (picked) return;
    setPicked(choice);
    try { localStorage.setItem(IMAGE_PREF_KEY, choice); } catch { /* keep the choice for this visit */ }
    window.dispatchEvent(new CustomEvent('sf-image-preference-change', { detail: choice }));
    clearWelcomeParam();
    const html = document.documentElement;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) window.setTimeout(() => setHandUp(true), 1500);
    window.setTimeout(() => setBrandFade(true), reduced ? 0 : 3300);
    window.setTimeout(() => {
      html.classList.remove('sf-welcoming');
      html.classList.add('sf-reveal');
      onDone();
      window.setTimeout(() => html.classList.remove('sf-reveal'), 300);
    }, reduced ? 0 : 3800);
  };

  // A welcome link paints the welcome's first frame from plain HTML before the app's code arrives (#sf-welcome-static,
  // written by scripts/prerender.mjs from this component). A tap on it is kept (sfWelcomePick) and carried out here;
  // the copy goes once this welcome's own photos are ready over it, so the handover never shows a gap.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const early = (window as Window & { sfWelcomePick?: string }).sfWelcomePick;
    if (early === 'women' || early === 'men') choosePreference(early);
    const staticFrame = document.getElementById('sf-welcome-static');
    if (!staticFrame) return;
    const remove = () => staticFrame.remove();
    const timer = window.setTimeout(remove, 4000);
    const images = Array.from(root.current?.querySelectorAll('img') ?? []);
    Promise.all(images.map((img) => img.decode().catch(() => undefined))).then(() => {
      window.clearTimeout(timer);
      remove();
    });
    return () => {
      window.clearTimeout(timer);
      remove();
    };
    // Once, on mount: choosePreference guards against a second pick itself
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={root} className="fixed inset-0 z-[80]" style={{ backgroundColor: '#f5f5f4', color: '#1c1917' }} role="dialog" aria-modal="true" aria-labelledby="welcome-title" data-welcome>
      <div className={`absolute inset-x-0 top-0 pointer-events-none z-10 flex flex-col items-start text-white px-5 py-5 md:px-10 md:py-8 transition-transform duration-[1100ms] ease-[cubic-bezier(.76,0,.24,1)] ${picked ? '-translate-x-full' : ''}`}>
        <WelcomeWordmark
          wrapperClassName="flex flex-col items-start"
          wordmarkClassName="text-xl font-semibold uppercase tracking-[0.14em] lg:text-2xl"
          wordmarkStyle={{ fontFamily: 'var(--font-serif)' }}
          taglineClassName="mt-1 text-[9px] uppercase tracking-[0.2em] text-white/65 md:text-[10px]"
          marker="top"
        />
      </div>
      <main className="relative grid h-full grid-cols-2 grid-rows-1 overflow-hidden" aria-labelledby="welcome-title">
        <h1 id="welcome-title" className="sr-only">Who are we dressing?</h1>
        {([
          { id: 'women' as const, label: 'For Woman' },
          { id: 'men' as const, label: 'For Man' },
        ]).map((option) => (
          <button key={option.id} type="button" data-side={option.id} onClick={() => choosePreference(option.id)} disabled={!!picked}
            className={`group relative min-h-0 min-w-0 cursor-pointer overflow-hidden text-left text-white transition-transform duration-[1100ms] ease-[cubic-bezier(.76,0,.24,1)] focus-visible:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-8px] focus-visible:outline-white ${picked && option.id === 'women' ? '-translate-x-full' : ''} ${picked && option.id === 'men' ? 'translate-x-full' : ''}`}>
            {WELCOME_SLIDES[option.id].map((photo, i) => {
              const active = slides[option.id] === i;
              if (!mounted.includes(i)) return null;
              const first = i === mounted[0];
              return (
                <div key={photo.src} aria-hidden={!active} className="absolute inset-0"
                  style={{
                    zIndex: active ? 1 : 0,
                    opacity: active ? 1 : 0,
                    transform: active ? 'scale(1)' : 'scale(1.05)',
                    transition: `opacity ${FADE_MS}ms ease-in-out, transform ${ZOOM_MS}ms ease-out`,
                  }}>
                  <img src={photo.src} srcSet={srcSetFor(photo.src)} sizes={WELCOME_SIZES} alt={active ? photo.alt : ''}
                    {...(first ? { fetchpriority: 'high' } : {})} className={`h-full w-full object-cover transition-transform duration-[1200ms] ease-out ${photo.className}`} />
                </div>
              );
            })}
            <span className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-black/75 via-black/10 to-black/30 transition-colors group-hover:from-black/65" />
            <span className="absolute inset-x-0 bottom-0 z-[2] p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-8 md:p-12 md:pb-14">
              <span className="inline-flex items-center gap-2 whitespace-nowrap font-serif text-[clamp(1.375rem,6.8vw,1.875rem)] font-normal leading-none tracking-tight md:gap-4 md:text-5xl lg:text-7xl" style={{ fontFamily: 'var(--font-serif)' }}>
                {option.label}
                <ArrowRight aria-hidden="true" strokeWidth={1.5} className="relative top-[0.055em] size-[0.65em] shrink-0 text-white/80 transition-transform group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transition-none" />
              </span>
            </span>
            <span className="absolute inset-y-0 right-0 z-[2] w-px bg-white/35" aria-hidden />
          </button>
        ))}
        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center text-center transition-opacity duration-500 [will-change:opacity] ${picked && !brandFade ? 'opacity-100 delay-[700ms]' : 'opacity-0'}`} style={{ backgroundColor: '#f5f5f4', color: '#1c1917' }}>
          <div className="px-6">
            <WelcomeWordmark
              hand={handUp}
              wrapperClassName="flex flex-col items-center"
              wordmarkClassName="text-[clamp(2.5rem,7vw,6rem)] leading-none font-semibold uppercase tracking-[0.14em]"
              wordmarkStyle={{ fontFamily: 'var(--font-serif)' }}
              // The hand rises through where the slogan sits: the slogan gives way as it comes up. The screen fades
              // as one layer (will-change above), so the lockup and the hand go together
              taglineClassName={`mt-4 text-[clamp(0.75rem,1.45vw,1.25rem)] uppercase tracking-[0.18em] text-stone-600 transition-opacity duration-500 ${handUp ? 'opacity-0' : 'opacity-100'}`}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

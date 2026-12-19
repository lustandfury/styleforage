import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Wordmark } from '../variants/FoilMark';

const IMAGE_PREF_KEY = 'sf-image-preference';
const SLIDE_MS = 4200;
const FADE_MS = 1400;
const ZOOM_MS = 5000;

/** Professional photos from the site's hero, flipping in step on each side (same count for both) */
const WELCOME_SLIDES = {
  women: [
    { src: '/images/keynote/outfit.webp', alt: 'Woman presenting on stage in a tailored ivory blazer', className: 'object-[67%_0%] origin-[55%_17%] scale-[1.15] group-hover:scale-[1.19] sm:origin-center sm:scale-100 sm:object-top sm:group-hover:scale-[1.04]' },
    { src: '/images/new-role-laptop.webp', alt: 'Woman in a taupe suit holding a laptop', className: 'object-center sm:group-hover:scale-[1.04] group-hover:scale-[1.04]' },
    { src: '/images/trip-woman.webp', alt: 'A woman in a camel coat pulling a black carry-on along a wet path', className: 'object-top sm:group-hover:scale-[1.04] max-sm:origin-top max-sm:object-[36%_0%] max-sm:-translate-y-[8%] max-sm:scale-[1.4]' },
  ],
  men: [
    { src: '/images/keynote/outfit-mens.webp', alt: 'Man speaking at an event in a camel blazer', className: 'object-[41%_50%] origin-[44%_100%] scale-[1.18] group-hover:scale-[1.22] sm:origin-center sm:scale-100 sm:object-center sm:group-hover:scale-[1.04]' },
    { src: '/images/hero-mens/new-role.webp', alt: 'Man in a grey wool coat and sunglasses on a city street', className: 'object-[40%_0%] sm:object-[0%_0%] origin-top -translate-y-[23%] scale-[1.25]' },
    { src: '/images/hero-mens/resort.webp', alt: 'Man in a dark coat with a suitcase, travelling through the city', className: 'object-top sm:group-hover:scale-[1.04] max-sm:origin-top max-sm:object-[88%_0%] max-sm:-translate-y-[38%] max-sm:scale-[1.4]' },
  ],
} as const;

/** Show the visual preference welcome once, or whenever ?welcome is present. */
export function shouldWelcome(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.has('welcome')) return true;
  if (navigator.webdriver) return false;
  try { return !localStorage.getItem(IMAGE_PREF_KEY); } catch { return true; }
}

const WELCOME_SLOGAN = 'Personal wardrobe care';

/**
 * The Style Forage lockup (the wordmark with the apple sprig in the centre, as in the site header), scaled so it
 * is exactly as wide as the slogan under it.
 * Both spans are sized to their own text (w-max), so the slogan sets the width and the
 * wordmark's font size is fitted to match, at every screen width and once fonts load.
 */
function WelcomeWordmark({ wrapperClassName, wordmarkClassName, wordmarkStyle, taglineClassName, tone = 'ink', hand = false }: {
  wrapperClassName: string;
  tone?: 'foil' | 'ink';
  hand?: boolean | 'held';
  wordmarkClassName: string;
  wordmarkStyle?: React.CSSProperties;
  taglineClassName: string;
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
      <span ref={wordmarkRef} className={`block w-max ${wordmarkClassName}`} style={wordmarkStyle}><Wordmark tone={tone} hand={hand} /></span>
      <span ref={sloganRef} className={`block w-max ${taglineClassName}`}>{WELCOME_SLOGAN}</span>
    </div>
  );
}

export const LookWelcome: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [brandFade, setBrandFade] = useState(false);
  // The transition screen: once the gold lockup is up, the hand rises to pick the apples, then the site appears
  const [handUp, setHandUp] = useState<boolean | 'held'>(false);
  const [picked, setPicked] = useState<'women' | 'men' | null>(null);
  // Each visit starts on a random pair, so returning visitors don't always see the same first photo
  const [slides, setSlides] = useState(() => {
    const start = Math.floor(Math.random() * WELCOME_SLIDES.women.length);
    return { women: start, men: start };
  });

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
    const html = document.documentElement;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      window.setTimeout(() => setHandUp(true), 1500);
      // Risen (1.1s): hold it without its blur filter before the screen fades
      window.setTimeout(() => setHandUp('held'), 2800);
    }
    window.setTimeout(() => setBrandFade(true), reduced ? 0 : 3300);
    window.setTimeout(() => {
      html.classList.remove('sf-welcoming');
      html.classList.add('sf-reveal');
      onDone();
      window.setTimeout(() => html.classList.remove('sf-reveal'), 300);
    }, reduced ? 0 : 3800);
  };

  return (
    <div className="fixed inset-0 z-[80]" style={{ backgroundColor: '#f5f5f4', color: '#1c1917' }} role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className={`absolute inset-x-0 top-0 pointer-events-none z-10 flex flex-col items-start text-white px-5 py-5 md:px-10 md:py-8 transition-transform duration-[1100ms] ease-[cubic-bezier(.76,0,.24,1)] ${picked ? '-translate-x-full' : ''}`}>
        <WelcomeWordmark
          wrapperClassName="flex flex-col items-start"
          wordmarkClassName="text-xl font-semibold uppercase tracking-[0.14em] lg:text-2xl"
          wordmarkStyle={{ fontFamily: 'var(--font-serif)' }}
          taglineClassName="mt-1 text-[9px] uppercase tracking-[0.2em] text-white/65 md:text-[10px]"
        />
      </div>
      <main className="relative grid h-full grid-cols-2 grid-rows-1 overflow-hidden" aria-labelledby="welcome-title">
        <h1 id="welcome-title" className="sr-only">Who are we dressing?</h1>
        {([
          { id: 'women' as const, label: 'For Woman' },
          { id: 'men' as const, label: 'For Man' },
        ]).map((option) => (
          <button key={option.id} type="button" onClick={() => choosePreference(option.id)} disabled={!!picked}
            className={`group relative min-h-0 min-w-0 cursor-pointer overflow-hidden text-left text-white transition-transform duration-[1100ms] ease-[cubic-bezier(.76,0,.24,1)] focus-visible:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-8px] focus-visible:outline-white ${picked && option.id === 'women' ? '-translate-x-full' : ''} ${picked && option.id === 'men' ? 'translate-x-full' : ''}`}>
            {WELCOME_SLIDES[option.id].map((photo, i) => {
              const active = slides[option.id] === i;
              return (
                <div key={photo.src} aria-hidden={!active} className="absolute inset-0"
                  style={{
                    zIndex: active ? 1 : 0,
                    opacity: active ? 1 : 0,
                    transform: active ? 'scale(1)' : 'scale(1.05)',
                    transition: `opacity ${FADE_MS}ms ease-in-out, transform ${ZOOM_MS}ms ease-out`,
                  }}>
                  <img src={photo.src} alt={active ? photo.alt : ''} className={`h-full w-full object-cover transition-transform duration-[1200ms] ease-out ${photo.className}`} />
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
              tone="foil"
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

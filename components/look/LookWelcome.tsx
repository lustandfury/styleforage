import React, { useEffect, useState } from 'react';

const IMAGE_PREF_KEY = 'sf-image-preference';

/** Show the visual preference welcome once, or whenever ?welcome is present. */
export function shouldWelcome(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.has('welcome')) return true;
  if (navigator.webdriver) return false;
  try { return !localStorage.getItem(IMAGE_PREF_KEY); } catch { return true; }
}

export const LookWelcome: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [brandFade, setBrandFade] = useState(false);
  const [darkMode, setDarkMode] = useState(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false);
  const [picked, setPicked] = useState<'women' | 'men' | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setDarkMode(media.matches);
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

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
    window.setTimeout(() => setBrandFade(true), reduced ? 0 : 2300);
    window.setTimeout(() => {
      html.classList.remove('sf-welcoming');
      html.classList.add('sf-reveal');
      onDone();
      window.setTimeout(() => html.classList.remove('sf-reveal'), 300);
    }, reduced ? 0 : 2800);
  };

  return (
    <div className="fixed inset-0 z-[80]" style={{ backgroundColor: darkMode ? '#0c0a09' : '#f5f5f4', color: darkMode ? '#ffffff' : '#1c1917' }} role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="absolute inset-x-0 top-0 z-10 flex flex-col items-start px-5 py-5 md:px-10 md:py-8">
        <span className="text-sm font-bold uppercase tracking-[0.1em] md:text-base" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Style Forage</span>
        <span className="mt-1 text-[9px] uppercase tracking-[0.2em] text-white/65 md:text-[10px]">Personal wardrobe management</span>
      </div>
      <main className="relative grid h-full grid-cols-2 overflow-hidden" aria-labelledby="welcome-title">
        <h1 id="welcome-title" className="sr-only">Who are we dressing?</h1>
        {([
          { id: 'women' as const, label: 'Woman', image: '/images/keynote/outfit.webp', alt: 'Woman presenting on stage in a tailored ivory blazer', position: '50% 0%' },
          { id: 'men' as const, label: 'Men', image: '/images/keynote/outfit-mens.webp', alt: 'Man speaking at an event in a camel blazer', position: '50% 50%' },
        ]).map((option) => (
          <button key={option.id} type="button" onClick={() => choosePreference(option.id)} disabled={!!picked}
            className={`group relative min-w-0 cursor-pointer overflow-hidden text-left transition-transform duration-[1100ms] ease-[cubic-bezier(.76,0,.24,1)] focus-visible:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-8px] focus-visible:outline-white ${picked && option.id === 'women' ? '-translate-x-full' : ''} ${picked && option.id === 'men' ? 'translate-x-full' : ''}`}>
            <img src={option.image} alt={option.alt} style={{ objectPosition: option.position }} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/30 transition-colors group-hover:from-black/65" />
            <span className="absolute inset-x-0 bottom-0 p-5 pb-[calc(2rem+env(safe-area-inset-bottom))] md:p-12 md:pb-14">
              <span className="block text-[10px] uppercase tracking-[0.22em] text-white/75 md:text-xs">Choose your image direction</span>
              <span className="mt-2 block font-serif text-4xl font-normal tracking-tight md:mt-3 md:text-7xl lg:text-8xl" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{option.label}</span>
              <span className="mt-4 inline-flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-white/90 md:mt-6 md:text-sm">Enter <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span></span>
            </span>
            <span className="absolute inset-y-0 right-0 w-px bg-white/35" aria-hidden />
          </button>
        ))}
        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center text-center transition-opacity duration-500 ${picked && !brandFade ? 'opacity-100 delay-[700ms]' : 'opacity-0'}`} style={{ backgroundColor: darkMode ? '#0c0a09' : '#f5f5f4', color: darkMode ? '#ffffff' : '#1c1917' }}>
          <div className="px-6">
            <p className="text-2xl font-bold uppercase tracking-[0.12em] sm:text-4xl" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Style Forage</p>
            <p className={`mt-3 text-[8px] uppercase tracking-[0.24em] sm:text-[10px] ${darkMode ? 'text-white/65' : 'text-stone-600'}`}>Personal wardrobe management</p>
          </div>
        </div>
      </main>
    </div>
  );
};

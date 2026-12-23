import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { chooseImagePref, dismissPrefPrompt, type ImagePref } from '../../utils/imagePref';
import { srcSetFor } from '../../utils/srcSet';
import { WELCOME_SLIDES } from './welcomeSlides';
import './WelcomeModal.css';

/** How long the photos take to part after a choice, and the whole thing to fade when closed (WelcomeModal.css) */
const PART_MS = 700;
const FADE_MS = 300;
/** Half the box: 448px at most, or half the phone's width */
const SIZES = '(min-width: 960px) 448px, 50vw';

const SIDES: { id: ImagePref; label: string }[] = [
  { id: 'women', label: 'For Woman' },
  { id: 'men', label: 'For Man' },
];

/** Downloads one random pair of the welcome's photos, so the box opens complete. Resolves to the pair's index. */
export async function loadWelcomePair(): Promise<number> {
  const pair = Math.floor(Math.random() * WELCOME_SLIDES.women.length);
  await Promise.all(SIDES.map(({ id }) => {
    const { src } = WELCOME_SLIDES[id][pair];
    const img = new Image();
    img.sizes = SIZES;
    img.srcset = srcSetFor(src) ?? '';
    img.src = src;
    return img.decode();
  }));
  return pair;
}

/**
 * The welcome's women / men choice in a box over the home page, for a first visit. WelcomePrompt decides when it opens;
 * its pattern is in docs/design-system.md, "The women / men question". A native modal <dialog>, so the browser keeps
 * focus inside it and gives it back afterwards.
 */
export const WelcomeModal: React.FC<{ pair: number; onDone: () => void }> = ({ pair, onDone }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const [leaving, setLeaving] = useState<'picked' | 'closed' | null>(null);

  useLayoutEffect(() => {
    // The page behind stays put. On <html>, not <body>, as in MenuOverlay; the padding stands in for the scrollbar
    const root = document.documentElement;
    const before = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    // On the box, not a photo: neither side looks chosen already
    el?.focus({ preventScroll: true });
    return () => {
      Object.assign(root.style, before);
      el?.close();
    };
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(onDone, still ? 0 : leaving === 'picked' ? PART_MS : FADE_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving]);

  const pick = (side: ImagePref) => {
    if (leaving) return;
    chooseImagePref(side);
    setLeaving('picked');
  };
  const close = () => {
    if (leaving) return;
    dismissPrefPrompt();
    setLeaving('closed');
  };

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby="welcome-modal-title"
      data-leaving={leaving ?? undefined}
      onCancel={(e) => { e.preventDefault(); close(); }}
      // A second Escape closes a dialog whatever onCancel says. (Open again already: React's development double mount)
      onClose={() => { if (dialog.current?.open) return; dismissPrefPrompt(); onDone(); }}
      // The box is filled by its contents, so a click on the dialog itself is a click on the shade around it
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      className="welcome-modal m-auto h-[min(72svh,540px)] max-h-none w-[calc(100vw-2rem)] max-w-[56rem] overflow-hidden bg-transparent p-0 text-white shadow-[0_12px_40px_-12px_rgba(28,25,23,0.18)] outline-none md:h-[min(80svh,620px)]"
    >
      <div className="relative grid h-full grid-cols-2 grid-rows-1">
        <div className="welcome-modal-top pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-4 p-3 pl-5 md:p-5 md:pl-8">
          <h2 id="welcome-modal-title" className="pt-1.5 font-serif text-[1.5rem] font-medium leading-tight md:pt-1 md:text-[2rem]">Who are we dressing?</h2>
          <button type="button" aria-label="Close" onClick={close}
            className="pointer-events-auto grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-stone-900/40 transition-colors duration-200 hover:bg-stone-900/70 focus-visible:outline-white!">
            <X size={22} aria-hidden />
          </button>
        </div>
        {SIDES.map(({ id, label }) => {
          const photo = WELCOME_SLIDES[id][pair];
          return (
            <button key={id} type="button" data-side={id} onClick={() => pick(id)}
              className="welcome-modal-side group relative min-h-0 min-w-0 cursor-pointer overflow-hidden text-left focus-visible:outline-offset-[-8px]! focus-visible:outline-white!">
              <img src={photo.src} srcSet={srcSetFor(photo.src)} sizes={SIZES} alt={photo.alt}
                className={`h-full w-full object-cover transition-transform duration-[1200ms] ease-out motion-reduce:transition-none ${photo.className}`} />
              <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.72),rgb(0_0_0/0.5)_5rem,rgb(0_0_0/0.08)_10rem,rgb(0_0_0/0.08)_50%,rgb(0_0_0/0.75))]" />
              <span className="absolute inset-x-0 bottom-0 flex items-center gap-2 whitespace-nowrap p-5 font-serif text-[clamp(1.25rem,6vw,1.75rem)] leading-none tracking-tight md:gap-3 md:p-8 md:text-5xl">
                {label}
                <ArrowRight aria-hidden strokeWidth={1.5} className="relative top-[0.055em] size-[0.65em] shrink-0 text-white/80 transition-[translate] duration-200 group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transition-none" />
              </span>
              {id === 'women' && <span aria-hidden className="absolute inset-y-0 right-0 w-px bg-white/35" />}
            </button>
          );
        })}
      </div>
    </dialog>
  );
};

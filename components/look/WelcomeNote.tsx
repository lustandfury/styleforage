import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { chooseImagePref, dismissPrefPrompt, onImagePrefChange, type ImagePref } from '../../utils/imagePref';
import { cn } from '../../utils/cn';
import { srcSetFor } from '../../utils/srcSet';
import { RozAvatar } from '../ui/RozAvatar';
import './WelcomeNote.css';

/** How long the chosen button shows its tick, then how long the note takes to leave (WelcomeNote.css) */
const PICKED_MS = 500;
const LEAVE_MS = 300;

/** The welcome's New role pair (welcomeSlides.ts), cropped closer: at this size the face has to carry it */
const SIDES: { id: ImagePref; label: string; src: string; crop: string }[] = [
  { id: 'women', label: 'Women', src: '/images/new-role-laptop.webp', crop: 'object-[50%_0%] origin-[22%_4%] scale-[1.5]' },
  { id: 'men', label: 'Men', src: '/images/hero-mens/new-role.webp', crop: 'object-[50%_50%] origin-[12%_0%] scale-[1.5]' },
];
/** Wider than the button, because the crops zoom in: 3x phones take the 800px copies */
const SIZES = '260px';

/** Downloads both photos, so the note arrives complete */
export const loadNotePhotos = () => Promise.all(SIDES.map(({ src }) => {
  const img = new Image();
  img.sizes = SIZES;
  img.srcset = srcSetFor(src) ?? '';
  img.src = src;
  return img.decode();
}));

/**
 * "Who are we dressing?" as a small note from Roz at the foot of the home page, for a first visit. The page stays
 * usable: nothing is covered but its own corner, the page scrolls and focus is not taken. WelcomePrompt decides when it
 * opens; its pattern is in docs/design-system.md, "The women / men question".
 */
export const WelcomeNote: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const note = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState<ImagePref | null>(null);
  const [leaving, setLeaving] = useState(false);

  // The floating text button waits meanwhile (WelcomeNote.css)
  useEffect(() => {
    const root = document.documentElement;
    if (!leaving) root.dataset.askingPref = '';
    return () => { delete root.dataset.askingPref; };
  }, [leaving]);

  useEffect(() => {
    if (!leaving) return;
    // A keyboard user was in the note: carry on from the page, not from nowhere
    if (note.current?.contains(document.activeElement)) document.getElementById('main-content')?.focus({ preventScroll: true });
    const id = window.setTimeout(onDone, LEAVE_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving]);

  useEffect(() => {
    if (!picked) return;
    const id = window.setTimeout(() => setLeaving(true), PICKED_MS);
    return () => window.clearTimeout(id);
  }, [picked]);

  const close = () => {
    dismissPrefPrompt();
    setLeaving(true);
  };

  // It also goes by itself: when they answer with the switch in the top bar, start writing to Roz, or read on for
  // another full screen (it must not keep the floating text button away)
  useEffect(() => {
    if (picked || leaving) return;
    const from = window.scrollY;
    const onScroll = () => { if (Math.abs(window.scrollY - from) > window.innerHeight) close(); };
    const onFocus = (e: FocusEvent) => { if ((e.target as Element | null)?.matches?.('input, textarea')) close(); };
    const onKey = (e: KeyboardEvent) => {
      // Escape belongs to the menu or the questions while they are open over it
      if (e.key === 'Escape' && !document.querySelector('[aria-modal="true"]:not([aria-hidden="true"])')) close();
    };
    const offChange = onImagePrefChange(setPicked);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('focusin', onFocus);
    window.addEventListener('keydown', onKey);
    return () => {
      offChange();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('focusin', onFocus);
      window.removeEventListener('keydown', onKey);
    };
  }, [picked, leaving]);

  return (
    <aside
      ref={note}
      aria-labelledby="welcome-note-question"
      data-leaving={leaving || undefined}
      className="welcome-note fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-[24rem] rounded-[20px] border border-stone-200 bg-white p-4 text-stone-900 shadow-[0_12px_40px_-12px_rgba(28,25,23,0.35)] md:right-6 md:bottom-6 md:left-auto md:mx-0 md:w-[24rem]"
    >
      <div className="flex items-start gap-3">
        <RozAvatar className="h-10 w-10" />
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-[13px] leading-tight"><span className="font-semibold">Roz</span> <span className="text-stone-500">Style Forage</span></p>
          <p className="mt-1 text-[16px] leading-snug text-stone-800"><span id="welcome-note-question">Who are we dressing?</span> I’ll show you the right examples.</p>
        </div>
        <button type="button" aria-label="Close" onClick={close} className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full text-stone-600 transition-colors duration-200 hover:bg-stone-900/[0.05] hover:text-stone-900">
          <X size={20} aria-hidden />
        </button>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {SIDES.map(({ id, label, src, crop }) => {
          const on = picked === id;
          return (
            <button key={id} type="button" aria-pressed={on} onClick={() => { if (!picked) chooseImagePref(id); }}
              className={cn(
                'group relative h-30 cursor-pointer overflow-hidden rounded-xl bg-stone-200 text-left text-white transition-opacity duration-200',
                on && 'ring-2 ring-brand-600 ring-offset-2',
                picked && !on && 'opacity-50',
              )}>
              <span aria-hidden className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                <img src={src} srcSet={srcSetFor(src)} sizes={SIZES} alt="" className={cn('h-full w-full object-cover', crop)} />
              </span>
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.8),rgb(0_0_0/0.58)_28%,rgb(0_0_0/0.2)_45%,rgb(0_0_0/0.05)_58%,transparent_68%)]" />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-between px-3.5 pb-3 font-serif text-[1.5rem] font-medium leading-none">
                {label}
                {on
                  ? <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-brand-600"><Check size={15} strokeWidth={2.5} /></span>
                  : <ArrowRight aria-hidden size={18} strokeWidth={1.75} className="transition-[translate] duration-200 group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0" />}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};

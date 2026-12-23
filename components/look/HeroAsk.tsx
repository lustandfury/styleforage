import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { ASKING_CLASS, chooseImagePref, needsPrefPrompt, onImagePrefChange, type ImagePref } from '../../utils/imagePref';
import { cn } from '../../utils/cn';
import { srcSetFor } from '../../utils/srcSet';
import { RozAvatar } from '../ui/RozAvatar';

/** How long the chosen button shows its tick before the message box takes the question's place. Under 500ms, or the
 *  page moving to fit counts as a layout shift rather than an answer to the tap */
const PICKED_MS = 400;

/** The welcome's New role pair (welcomeSlides.ts), cropped closer: at this size the face has to carry it */
const SIDES: { id: ImagePref; label: string; src: string; crop: string }[] = [
  { id: 'women', label: 'Woman', src: '/images/new-role-laptop.webp', crop: 'object-[50%_0%] origin-[22%_4%] scale-[1.5]' },
  { id: 'men', label: 'Man', src: '/images/hero-mens/new-role.webp', crop: 'object-[50%_50%] origin-[12%_0%] scale-[1.5]' },
];
/** Wider than the button, because the crops zoom in */
const SIZES = '240px';

/**
 * The hero's message box (`children`), with Roz's "Who are we dressing?" in its place until a first-time visitor to `/`
 * has chosen, here or with the switch in the top bar. Both are always in the page and `html.sf-asking` picks which one
 * shows (index.css). index.html's pre-paint script sets it, so neither a first visit nor a return flashes the wrong one.
 * Its pattern is in docs/design-system.md, "The women / men question".
 */
export const HeroAsk: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const box = useRef<HTMLDivElement>(null);
  const ask = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<ImagePref | null>(null);

  // Already right on a full page load; this covers arriving from another page inside the app
  useLayoutEffect(() => {
    const { classList } = document.documentElement;
    classList.toggle(ASKING_CLASS, needsPrefPrompt());
    return () => classList.remove(ASKING_CLASS);
  }, []);

  useEffect(() => onImagePrefChange(setPicked), []);

  useEffect(() => {
    const { classList } = document.documentElement;
    if (!picked || !classList.contains(ASKING_CLASS)) return;
    const id = window.setTimeout(() => {
      const hadFocus = ask.current?.contains(document.activeElement);
      box.current?.classList.add('hero-box-in');
      classList.remove(ASKING_CLASS);
      // The box, not its text field: on a phone the keyboard would jump up
      if (hadFocus) box.current?.focus({ preventScroll: true });
    }, PICKED_MS);
    return () => window.clearTimeout(id);
  }, [picked]);

  return (
    <>
      <div ref={ask} role="group" aria-labelledby="hero-ask-question"
        className="hero-ask rounded-[28px] border border-stone-200 bg-white p-4 text-stone-900 shadow-[0_12px_40px_-12px_rgba(28,25,23,0.18)] sm:items-center sm:gap-5 sm:p-3 sm:pl-5 lg:min-h-[152px]">
        <div className="flex items-center gap-3 sm:w-[10.5rem] sm:shrink-0 sm:flex-col sm:items-start sm:gap-2.5">
          <RozAvatar className="h-10 w-10" />
          <p id="hero-ask-question" className="font-serif text-[1.625rem] font-semibold leading-[1.05]">Who are we dressing?</p>
        </div>
        <div className="mt-4 grid min-w-0 flex-1 grid-cols-2 gap-2.5 sm:mt-0">
          {SIDES.map(({ id, label, src, crop }) => {
            const on = picked === id;
            return (
              <button key={id} type="button" aria-pressed={on} onClick={() => { if (!picked) chooseImagePref(id); }}
                className={cn(
                  'group relative h-30 cursor-pointer overflow-hidden rounded-2xl bg-stone-200 text-left text-white transition-opacity duration-200',
                  on && 'ring-2 ring-brand-600 ring-offset-2',
                  picked && !on && 'opacity-50',
                )}>
                <span aria-hidden className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                  {/* Lazy: not downloaded where the question is hidden. `loading` comes first: React sets attributes in this order, and `src` starts the download */}
                  <img loading="lazy" decoding="async" sizes={SIZES} srcSet={srcSetFor(src)} src={src} alt="" className={cn('h-full w-full object-cover', crop)} />
                </span>
                <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.8),rgb(0_0_0/0.58)_28%,rgb(0_0_0/0.2)_45%,rgb(0_0_0/0.05)_58%,transparent_68%)]" />
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-between px-3.5 pb-3 font-serif text-[1.5rem] font-medium leading-none max-[359px]:px-3 max-[359px]:text-[1.25rem]">
                  {label}
                  {on
                    ? <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-brand-600"><Check size={15} strokeWidth={2.5} /></span>
                    : <ArrowRight aria-hidden size={18} strokeWidth={1.75} className="transition-[translate] duration-200 group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div ref={box} tabIndex={-1} className="hero-box outline-none">{children}</div>
    </>
  );
};

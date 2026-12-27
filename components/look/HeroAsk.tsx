import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { ASKING_CLASS, chooseImagePref, needsPrefPrompt, onImagePrefChange, type ImagePref } from '../../utils/imagePref';
import { cn } from '../../utils/cn';
import { srcSetFor } from '../../utils/srcSet';
import { RozAvatar } from '../ui/RozAvatar';
import '../sections/year/year.css'; // the typing dots

/** How long the chosen button shows its tick before the message box takes the question's place. Under 500ms, or the
 *  page moving to fit counts as a layout shift rather than an answer to the tap */
export const PICKED_MS = 400;

/** The welcome's New role pair (welcomeSlides.ts), cropped a little closer, on the face and the jacket.
 *  `face` is the tight crop for the small round photo (StickyAsk.tsx) */
export const SIDES: { id: ImagePref; label: string; src: string; crop: string; face: string }[] = [
  { id: 'women', label: 'Woman', src: '/images/new-role-laptop.webp', crop: 'object-[46%_0%] origin-[45%_4%] scale-[1.2]', face: 'object-top origin-[42%_0%] scale-[2.4]' },
  { id: 'men', label: 'Man', src: '/images/hero-mens/new-role.webp', crop: 'object-[36%_42%] origin-[38%_34%] scale-[1.2]', face: 'object-top origin-[38%_31%] scale-[2.6]' },
];
/** Wider than the button, because the crops zoom in */
const SIZES = '(min-width: 640px) 340px, 215px';

/** The message box is shorter than the question, so what's around it moves: this makes the change, then glides each part of
 *  the hero from where it was to its new place instead of jumping (by transform, so it isn't a layout shift) */
function settle(inside: HTMLElement | null, change: () => void) {
  // Answered from further down (StickyAsk.tsx): the hero is out of sight, so hold the page still under the visitor instead.
  // Done by hand because not every browser does it, and switched off meanwhile in those that do
  const next = inside?.closest('section')?.nextElementSibling;
  if (inside && next && inside.getBoundingClientRect().bottom < 0) {
    const { style } = document.documentElement;
    style.overflowAnchor = 'none';
    const top = next.getBoundingClientRect().top;
    change();
    window.scrollBy({ top: next.getBoundingClientRect().top - top, behavior: 'instant' });
    window.setTimeout(() => { style.overflowAnchor = ''; }, 100);
    return;
  }
  const copy = inside?.closest('[data-hero-copy]');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parts = copy && !still ? [...copy.children, copy.nextElementSibling].filter((el) => el !== null) : [];
  const before = parts.map((el) => el.getBoundingClientRect().top);
  change();
  const moved = parts.map((el, i) => before[i] - el.getBoundingClientRect().top);
  parts.forEach((el, i) => {
    if (Math.abs(moved[i]) < 1) return;
    el.animate([{ transform: `translateY(${moved[i]}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
  });
}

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
      settle(ask.current, () => classList.remove(ASKING_CLASS));
      // The box, not its text field: on a phone the keyboard would jump up
      if (hadFocus) box.current?.focus({ preventScroll: true });
    }, PICKED_MS);
    return () => window.clearTimeout(id);
  }, [picked]);

  return (
    <>
      <div ref={ask} role="group" aria-labelledby="hero-ask-question" className="hero-ask text-stone-900">
        {/* Roz types, then her text pops in (the same bubble as over the hero photo, HeroBubble.tsx), then the answers
            follow. Timed in CSS (index.css), so it runs from the prerendered page without waiting for the script */}
        <div className="grid justify-items-start">
          <div aria-hidden className="hero-ask-typing col-start-1 row-start-1 inline-flex items-center gap-2 self-end rounded-2xl rounded-bl-sm border border-stone-200 bg-white px-3 py-2.5 shadow-lg">
            <RozAvatar className="h-6 w-6" />
            <span className="year-dots text-stone-500"><i /><i /><i /></span>
          </div>
          <div className="hero-ask-text col-start-1 row-start-1 flex items-start gap-2.5 rounded-2xl rounded-bl-sm border border-stone-200 bg-white py-3 pl-3 pr-5 shadow-lg">
            <RozAvatar className="h-9 w-9" />
            <div>
              <p className="flex items-baseline gap-1.5 text-[12px]">
                <span className="font-semibold">Roz</span>
                <span className="text-stone-500">now</span>
              </p>
              <p id="hero-ask-question" className="mt-0.5 text-[17px] leading-snug">Who are we dressing?</p>
            </div>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {SIDES.map(({ id, label, src, crop }) => {
            const on = picked === id;
            return (
              <button key={id} type="button" aria-pressed={on} onClick={() => { if (!picked) chooseImagePref(id); }}
                className={cn(
                  'hero-ask-answer group relative h-[clamp(9rem,calc(100svh-33rem),20rem)] cursor-pointer overflow-hidden rounded-2xl bg-stone-200 text-left text-white transition-opacity duration-200 md:h-[clamp(10rem,calc(100svh-35.5rem),14rem)]',
                  on && 'ring-2 ring-brand-600 ring-offset-2',
                  picked && !on && 'opacity-50',
                )}>
                <span aria-hidden className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                  {/* Lazy: not downloaded where the question is hidden. `loading` comes first: React sets attributes in this order, and `src` starts the download */}
                  <img loading="lazy" decoding="async" sizes={SIZES} srcSet={srcSetFor(src)} src={src} alt="" className={cn('h-full w-full object-cover', crop)} />
                </span>
                <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.75),rgb(0_0_0/0.52)_20%,rgb(0_0_0/0.18)_36%,rgb(0_0_0/0.05)_46%,transparent_56%)]" />
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 pb-4 font-serif text-[1.75rem] font-medium leading-none max-[359px]:px-3 max-[359px]:text-[1.5rem]">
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

import React, { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { chooseImagePref, needsPrefPrompt, onImagePrefChange, type ImagePref } from '../../utils/imagePref';
import { cn } from '../../utils/cn';
import { srcSetFor } from '../../utils/srcSet';
import { RozAvatar } from '../ui/RozAvatar';
import { StickyCta } from '../variants/SiteChrome';
import { useStickyCta } from '../variants/shared';
import { PICKED_MS, SIDES } from './HeroAsk';

const CLOSED_KEY = 'sf-sticky-ask-closed';
/** Closed for the rest of this visit. With storage blocked the question never shows (needsPrefPrompt) */
const wasClosed = (): boolean => { try { return sessionStorage.getItem(CLOSED_KEY) !== null; } catch { return false; } };
const rememberClosed = (): void => { try { sessionStorage.setItem(CLOSED_KEY, '1'); } catch { /* closed until the page reloads */ } };
/** How long the closed question takes to fade before the usual button comes in */
const CLOSE_MS = 200;

/** The question and its two answers, where and when the floating text button would show */
const AskPills: React.FC<{ picked: ImagePref | null; closing: boolean; onClose: () => void }> = ({ picked, closing, onClose }) => {
  const show = useStickyCta('d-hero') && !closing;
  // Not in the page until it first shows, so its photos wait too
  const [seen, setSeen] = useState(false);
  useEffect(() => { if (show) setSeen(true); }, [show]);
  if (!seen) return null;
  return (
    <div role="group" aria-labelledby="sticky-ask-question" aria-hidden={!show || undefined}
      className={cn(
        'pointer-events-none fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-[24rem] text-stone-900 transition-opacity ease-out motion-reduce:transition-none',
        closing ? 'duration-200' : 'duration-500',
        show ? 'opacity-100' : 'opacity-0',
      )}>
      <div className="flex items-center justify-between gap-2">
        <div className="sf-bubble inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-stone-200 bg-white py-2 pl-2 pr-3.5 shadow-lg">
          <RozAvatar className="h-7 w-7" />
          <p id="sticky-ask-question" className="text-[15px] leading-snug"><span className="sr-only">Roz: </span>Who are we dressing?</p>
        </div>
        <button type="button" aria-label="Close question" tabIndex={show ? 0 : -1} onClick={() => { if (!picked) onClose(); }}
          className={cn(
            'sf-bubble grid h-11 w-11 shrink-0 place-items-center rounded-full border border-stone-200 bg-white text-stone-600 shadow-lg cursor-pointer transition-[border-color,color] duration-200 hover:border-stone-400 hover:text-stone-900',
            show && 'pointer-events-auto',
          )}>
          <X size={20} aria-hidden />
        </button>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {SIDES.map(({ id, label, src, face }) => {
          const on = picked === id;
          return (
            <button key={id} type="button" aria-pressed={on} tabIndex={show ? 0 : -1} onClick={() => { if (!picked) chooseImagePref(id); }}
              className={cn(
                'sf-bubble flex h-14 items-center gap-3 rounded-full border border-stone-200 bg-white pl-2 pr-4 text-[16px] font-semibold shadow-[0_10px_30px_-8px_rgba(28,25,23,0.35)] cursor-pointer transition-[translate,background-color,border-color,color,opacity] duration-200 hover:-translate-y-0.5 hover:border-stone-400 active:translate-y-0 motion-reduce:hover:translate-y-0',
                show && 'pointer-events-auto',
                on && 'border-brand bg-brand text-white hover:border-brand',
                picked && !on && 'text-stone-400',
              )}>
              <span aria-hidden className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-stone-200">
                <img loading="lazy" decoding="async" sizes="100px" srcSet={srcSetFor(src)} src={src} alt="" className={cn('h-full w-full object-cover', face)} />
              </span>
              {label}
              {on && <Check aria-hidden size={18} strokeWidth={2.5} className="ml-auto" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/**
 * The home page's floating button. For someone who scrolled past the hero's "Who are we dressing?" (HeroAsk.tsx) it is
 * that question, until they choose or close it; then it is the usual "Text Style Forage". Closing answers nothing: the
 * hero still asks, and the page stays on Women.
 */
export const StickyAsk: React.FC = () => {
  const root = useRef<HTMLDivElement>(null);
  const [asking, setAsking] = useState(() => needsPrefPrompt() && !wasClosed());
  const [picked, setPicked] = useState<ImagePref | null>(null);
  const [closing, setClosing] = useState(false);

  // The pressed button is about to go: keep the keyboard's place
  const keepFocus = () => { if (root.current?.contains(document.activeElement)) root.current.focus({ preventScroll: true }); };

  useEffect(() => onImagePrefChange(setPicked), []);
  useEffect(() => {
    if (!picked && !closing) return;
    const id = window.setTimeout(() => { keepFocus(); setAsking(false); }, closing ? CLOSE_MS : PICKED_MS);
    return () => window.clearTimeout(id);
  }, [picked, closing]);

  const close = () => { rememberClosed(); keepFocus(); setClosing(true); };

  return <div ref={root} tabIndex={-1} className="outline-none">{asking ? <AskPills picked={picked} closing={closing} onClose={close} /> : <StickyCta />}</div>;
};

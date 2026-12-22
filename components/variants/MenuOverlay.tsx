import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { ArrowRight, MessageCircle, X } from 'lucide-react';
import { cn } from '../../utils/cn';
import { ImagePreferenceToggle } from '../look/LookMenu';
import { CHAT_RETAINER, startChat } from './shared';
import { Wordmark } from './FoilMark';

export interface MenuItem { href: string; label: string; note?: string; current?: 'location' | 'page' }

/**
 * The top bar's menu below 1280px: a full-screen leather panel. The panel fades in while its rows rise into place one
 * after another (32px, 60ms apart), then the Women / Men switch and the text button. Closing fades it all at once.
 * Reduced motion: it opens and closes without moving.
 */
export const MenuOverlay: React.FC<{
  id: string;
  open: boolean;
  onClose: () => void;
  items: MenuItem[];
  /** For a page with no text box of its own, as in TopBar */
  textHref?: string;
}> = ({ id, open, onClose, items, textHref }) => {
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  // The page behind stays put. On <html>, not <body>: the page scrolls there, and `overflow` on the body would break
  // its sticky parts. A layout effect, so the page can scroll again before a link or startChat moves it.
  useLayoutEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = before; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !panel.current) return;
      const stops = panel.current.querySelectorAll<HTMLElement>('a, button');
      const [first, last] = [stops[0], stops[stops.length - 1]];
      const at = document.activeElement;
      if (e.shiftKey ? at === first : at === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    // Wide enough for the links in the bar: the menu is hidden, so let the page go
    const wide = window.matchMedia('(min-width: 1280px)');
    const onWide = () => wide.matches && onClose();
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open, onClose]);

  const rise = (i: number) => ({
    className: cn(
      'motion-reduce:translate-y-0 motion-reduce:transition-none',
      // Closed, the rows wait 32px down; they drop back only once the panel has faded out
      open
        ? 'translate-y-0 opacity-100 transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]'
        : 'translate-y-8 opacity-0 transition-[opacity,translate] delay-300 duration-0',
    ),
    style: open ? { transitionDelay: `${50 + i * 60}ms` } : undefined,
  });
  const cta = 'flex h-14 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-white/40 text-[16px] font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-brand-900 active:bg-brand-100 md:max-w-sm';
  const ctaText = <><MessageCircle size={18} aria-hidden />Text Style Forage</>;

  return (
    <div
      ref={panel}
      id={id}
      role="dialog"
      aria-modal
      aria-label="Menu"
      aria-hidden={!open}
      className={cn(
        'mobile-menu-leather fixed inset-0 flex flex-col overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] text-white duration-300 ease-out motion-reduce:transition-none xl:hidden',
        open ? 'pointer-events-auto visible opacity-100 transition-opacity' : 'pointer-events-none invisible opacity-0 transition-[opacity,visibility]',
      )}
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-5 sm:px-8 md:h-20 lg:px-10">
        <a href="/" aria-label="Style Forage, home" className="font-serif text-[1.15rem] font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-80 sm:text-[1.35rem]">
          <Wordmark hand={false} />
        </a>
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="-mr-2 grid h-11 w-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-white/10"
        >
          <X size={22} aria-hidden />
        </button>
      </div>

      <nav aria-label="Menu" className="px-5 pt-3 sm:px-8 lg:px-10">
        <ul>
          {items.map((item, i) => (
            <li key={item.label} {...rise(i)}>
              <a
                href={item.href}
                onClick={onClose}
                aria-current={item.current}
                className="group flex min-h-[72px] items-center gap-4 border-b border-white/15 py-3.5"
              >
                <span aria-hidden className="w-6 shrink-0 text-[12px] font-medium tabular-nums tracking-[0.12em] text-brand-300">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block font-serif text-[clamp(1.75rem,7vw,2.4rem)] font-semibold leading-none transition-colors duration-200', item.current ? 'text-white' : 'text-white/85 group-hover:text-white')}>
                    {item.label}
                  </span>
                  {item.note && <span className="mt-1.5 block text-[14px] leading-snug text-brand-200">{item.note}</span>}
                </span>
                <ArrowRight size={20} aria-hidden className="shrink-0 text-brand-300 transition-[translate,color] duration-300 group-hover:translate-x-1 group-hover:text-white motion-reduce:group-hover:translate-x-0" />
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div {...rise(items.length)}>
        <div className="px-5 pt-7 sm:px-8 lg:px-10">
          <p className="mb-2.5 text-[14px] text-brand-200">Show photos of</p>
          <ImagePreferenceToggle dark className="max-w-sm [&_button]:min-h-11" />
        </div>
      </div>

      <div className="mt-auto">
        <div {...rise(items.length + 1)}>
          <div className="px-5 pt-8 pb-6 sm:px-8 lg:px-10">
            {textHref ? (
              <a href={textHref} onClick={onClose} className={cta}>{ctaText}</a>
            ) : (
              // Closed first, so the page can scroll to the text box
              <button type="button" onClick={() => { flushSync(onClose); startChat(CHAT_RETAINER.general); }} className={cta}>{ctaText}</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

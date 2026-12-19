import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { ImagePreferenceToggle } from '../look/LookMenu';

export type MenuOverlayItem = { id: string; label: string; description: string; onSelect: () => void; active?: boolean };

/**
 * The phone menu: a full-screen leather panel with numbered serif links that fade in one after another,
 * the Women / Men switch, and a text button at the foot. Shared by the home page's top bar and the site header.
 */
export const MenuOverlay: React.FC<{
  open: boolean;
  onClose: () => void;
  id?: string;
  brand: React.ReactNode;
  items: MenuOverlayItem[];
  /** The foot button: a link (`href`) or an action (`onClick`) */
  cta: { label: string; href?: string; onClick?: () => void };
}> = ({ open, onClose, id, brand, items, cta }) => {
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    // The page behind stays put while the menu covers it
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);

  const fade = `transition-opacity duration-500 ease-in-out motion-reduce:transition-none ${open ? 'opacity-100' : 'opacity-0'}`;
  const ctaClass = 'block w-full cursor-pointer border border-white/20 py-4 text-center font-sans text-xs font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-sage-900';

  return (
    <div
      id={id}
      className={`mobile-menu-leather fixed inset-0 z-50 flex flex-col overflow-y-auto transition-[opacity,visibility] duration-500 ease-in-out motion-reduce:transition-none lg:hidden ${
        open ? 'visible pointer-events-auto opacity-100' : 'invisible pointer-events-none opacity-0'
      }`}
      role="dialog"
      aria-modal
      aria-label="Menu"
      aria-hidden={!open}
    >
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-4 md:h-20">
        <div className="min-w-0 text-white">{brand}</div>
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          className="-mr-1 grid h-11 w-11 cursor-pointer place-items-center rounded-full text-white transition-colors hover:bg-sage-800"
          aria-label="Close menu"
        >
          <X size={24} aria-hidden />
        </button>
      </div>

      <nav className="flex flex-col px-4 pt-5 md:px-10" aria-label="Main navigation">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => { onClose(); item.onSelect(); }}
            className={`group flex w-full cursor-pointer touch-manipulation items-center justify-between border-b border-sage-700/50 py-3 text-left ${fade}`}
            style={{ transitionDelay: open ? `${i * 45 + 60}ms` : '0ms' }}
          >
            <span className="flex min-w-0 items-baseline gap-4">
              <span className="shrink-0 font-sans text-[10px] uppercase tabular-nums tracking-[0.3em] text-sage-400">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span>
                <span
                  className={`block font-serif font-bold leading-none transition-colors duration-200 ${item.active ? 'text-white' : 'text-white/80 group-hover:text-white'}`}
                  style={{ fontSize: 'clamp(1.6rem, 6vw, 2.4rem)' }}
                >
                  {item.label}
                </span>
                <span className="mt-1 block font-sans text-[10px] uppercase tracking-[0.25em] text-sage-400">{item.description}</span>
              </span>
            </span>
            <span className="ml-4 shrink-0 text-xl text-sage-400 transition-transform duration-300 group-hover:translate-x-1" aria-hidden>→</span>
          </button>
        ))}
      </nav>

      {/* Women / Men imagery */}
      <div className={`px-4 pt-8 md:px-10 ${fade}`} style={{ transitionDelay: open ? `${items.length * 45 + 60}ms` : '0ms' }}>
        <p className="mb-2.5 font-sans text-[10px] uppercase tracking-[0.25em] text-sage-400">Show looks for</p>
        <ImagePreferenceToggle dark className="max-w-xs" />
      </div>

      <div className={`mt-auto shrink-0 px-4 pt-8 pb-8 md:px-10 ${fade}`} style={{ transitionDelay: open ? `${items.length * 45 + 110}ms` : '0ms' }}>
        {cta.href ? (
          <a href={cta.href} onClick={onClose} className={ctaClass}>{cta.label}</a>
        ) : (
          <button type="button" onClick={() => { onClose(); cta.onClick?.(); }} className={ctaClass}>{cta.label}</button>
        )}
      </div>
    </div>
  );
};

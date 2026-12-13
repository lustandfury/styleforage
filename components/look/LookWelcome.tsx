import React, { useEffect, useRef, useState } from 'react';
import { chooseLook, getSavedLook, lookById, LOOKS, type LookId } from '../../utils/look';

/**
 * First-visit welcome: a text from Roz ("Glad you found us! Pick your style below."), then three looks.
 *
 * Feels like an app: the site stays hidden from the first frame (index.html decides before paint),
 * Roz's messages pop in and the looks rise in one after another; picking a look floods its colour out
 * from the tap, then the welcome wipes away as the dressed site rises in beneath it. One question only:
 * each look comes with its own statement colour (changeable later from "Your look").
 * The choice is saved, so it's only shown once ("?welcome" in the address shows it again).
 */

/** Whether to show it: first visit, a real browser (not the prerender bot), or asked for with ?welcome */
export function shouldWelcome(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.has('welcome')) return true;
  if (navigator.webdriver) return false;
  return !getSavedLook();
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Staggered entrance: each piece rises in a beat after the one before */
const rise = (delay: number) => ({ className: 'sf-rise', style: { animationDelay: `${delay}s` } });

export const LookWelcome: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [leaving, setLeaving] = useState(false);
  /** The chosen look's colour, flooding out from the tap */
  const [flood, setFlood] = useState<{ x: number; y: number; color: string } | null>(null);
  const busy = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Hold the page still behind the welcome (iOS ignores overflow:hidden on the body)
  useEffect(() => {
    const y = window.scrollY;
    const body = document.body.style;
    const prev = { position: body.position, top: body.top, left: body.left, right: body.right, width: body.width, overflow: body.overflow };
    Object.assign(body, { position: 'fixed', top: `-${y}px`, left: '0', right: '0', width: '100%', overflow: 'hidden' });
    return () => {
      Object.assign(body, prev);
      const html = document.documentElement;
      const behaviour = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      window.scrollTo(0, y);
      html.style.scrollBehavior = behaviour;
    };
  }, []);

  // Focus the first choice (without scrolling)
  useEffect(() => {
    panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
  }, []);

  const pickLook = (id: LookId, e?: React.MouseEvent) => {
    if (busy.current) return;
    busy.current = true;
    const next = lookById(id);
    const reduced = reducedMotion();
    if (!reduced) {
      // Flood the look's colour out from where they tapped (from the middle for a keyboard)
      const x = e && e.clientX ? e.clientX : window.innerWidth / 2;
      const y = e && e.clientY ? e.clientY : window.innerHeight / 2;
      setFlood({ x, y, color: next.preview.bg });
    }
    // Then save it, and wipe the welcome away as the dressed site rises in beneath it
    window.setTimeout(
      () => {
        chooseLook({ look: id, accent: next.accent }, 'welcome');
        const html = document.documentElement;
        html.classList.remove('sf-welcoming');
        html.classList.add('sf-reveal');
        setLeaving(true);
        const out = reduced ? 220 : 880;
        window.setTimeout(onDone, out);
        window.setTimeout(() => html.classList.remove('sf-reveal'), out + 300);
      },
      reduced ? 0 : 560
    );
  };

  return (
    <div
      className={`fixed inset-0 z-[80] overflow-y-auto ${leaving ? 'sf-wipe-up' : ''}`}
      style={{ backgroundColor: '#FBF7EF', color: '#151413' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
    >
      {flood && (
        <div
          className="sf-flood fixed inset-0 z-10"
          style={{ backgroundColor: flood.color, ['--x' as string]: `${flood.x}px`, ['--y' as string]: `${flood.y}px` }}
          aria-hidden
        />
      )}
      <div ref={panelRef} className="min-h-full max-w-md mx-auto px-5 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] flex flex-col gap-4">
        <p {...rise(0.05)}>
          <span className="font-bold uppercase tracking-[0.14em] text-sm" style={{ fontFamily: "'Libre Baskerville', serif" }}>
            Style Forage
          </span>
        </p>

        {/* A text from Roz: her avatar, then the messages arrive one after another */}
        <div className="mt-3 flex items-end gap-2.5">
          <img
            src="/images/roz-avatar.jpg"
            alt=""
            width={40}
            height={40}
            className="sf-rise w-10 h-10 rounded-full object-cover shrink-0"
            style={{ animationDelay: '0.15s' }}
          />
          <div className="flex flex-col items-start gap-1.5 min-w-0">
            <span className="sf-rise text-xs text-[#5c5853] px-1" style={{ animationDelay: '0.2s' }}>
              Roz
            </span>
            <h1
              id="welcome-title"
              className="sf-bubble rounded-[1.4rem] rounded-bl-md bg-[#e9e9eb] text-[#151413] px-4 py-2.5 text-[1.35rem] leading-snug font-semibold"
              style={{ animationDelay: '0.3s' }}
            >
              Glad you found us! Pick your style below.
            </h1>
            <p
              className="sf-bubble rounded-[1.4rem] rounded-bl-md bg-[#e9e9eb] text-[#2d2a27] px-4 py-2.5 text-[15px] leading-snug"
              style={{ animationDelay: '0.75s' }}
            >
              Go with your gut. I'll dress the whole site to match and remember it, so I'll only ask once.
            </p>
          </div>
        </div>

        <ul className="mt-2 space-y-3">
          {LOOKS.map((l, i) => (
            <li key={l.id} {...rise(1.05 + i * 0.09)}>
              <button
                type="button"
                data-autofocus={i === 0 ? '' : undefined}
                onClick={(e) => pickLook(l.id, e)}
                className="w-full min-h-[6.5rem] flex items-stretch text-left rounded-[1.1rem] overflow-hidden border border-[#d9d2c5] bg-white cursor-pointer transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#151413]"
              >
                <span className="w-[6.5rem] shrink-0 flex flex-col items-center justify-center gap-2" style={{ background: l.preview.bg }} aria-hidden>
                  <span className="text-[2.4rem] leading-none" style={{ fontFamily: l.preview.font, color: l.preview.ink }}>
                    Aa
                  </span>
                  <span className="flex gap-1">
                    {l.preview.dots.map((d) => (
                      <span key={d} className="w-3.5 h-3.5 rounded-full" style={{ background: d }} />
                    ))}
                  </span>
                </span>
                <span className="px-4 py-3 flex flex-col justify-center gap-1 text-[#151413]">
                  <span className="text-[1.2rem] font-bold leading-tight" style={{ fontFamily: l.preview.font }}>
                    {l.name}
                  </span>
                  <span className="text-sm leading-snug text-[#4a4642]">{l.line}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={(e) => pickLook('classic', e)}
          className="sf-rise mt-auto self-center py-3 px-2 text-sm underline underline-offset-4 text-[#4a4642] cursor-pointer"
          style={{ animationDelay: '1.4s' }}
        >
          Can't decide? I'll pick for you
        </button>
      </div>
    </div>
  );
};

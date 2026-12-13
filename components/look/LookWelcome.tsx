import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ACCENTS, applyLook, chooseLook, getSavedLook, lookById, LOOKS, type LookId } from '../../utils/look';

/**
 * First-visit welcome, in Roz's voice: "Choose the look that suits you." Picking a look re-dresses
 * the site behind it straight away; Roz gives her take and asks which statement piece they'd grab
 * first (the accent colour); then the welcome fades out onto the dressed site. The choice is saved,
 * so it's only shown once ("?welcome" in the address shows it again, for testing).
 */

/** Whether to show it: first visit, a real browser (not the prerender bot), or asked for with ?welcome */
export function shouldWelcome(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.has('welcome')) return true;
  if (navigator.webdriver) return false;
  return !getSavedLook();
}

export const LookWelcome: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [step, setStep] = useState<'pick' | 'take'>('pick');
  const [lookId, setLookId] = useState<LookId>('classic');
  const [leaving, setLeaving] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const look = lookById(lookId);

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

  // Focus the first choice on each step
  useEffect(() => {
    panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
  }, [step]);

  const pickLook = (id: LookId) => {
    setLookId(id);
    applyLook({ look: id, accent: lookById(id).accent }); // dress the site behind, not saved yet
    setStep('take');
  };

  const finish = (accent: (typeof ACCENTS)[number]['id']) => {
    chooseLook({ look: lookId, accent }, 'welcome');
    setLeaving(true);
    window.setTimeout(onDone, 450);
  };

  const onPick = step === 'pick';
  const bg = onPick ? '#FBF7EF' : look.preview.bg;
  const ink = onPick ? '#151413' : look.preview.ink;

  return (
    <div
      className={`fixed inset-0 z-[80] overflow-y-auto transition-[opacity,background-color] duration-500 ${leaving ? 'opacity-0' : 'opacity-100'}`}
      style={{ backgroundColor: bg, color: ink }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
    >
      <div ref={panelRef} className="min-h-full max-w-md mx-auto px-5 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] flex flex-col">
        {onPick ? (
          <div key="pick" className="sf-screen-in flex flex-col gap-4 flex-1">
            <p className="font-bold uppercase tracking-[0.14em] text-sm" style={{ fontFamily: "'Libre Baskerville', serif" }}>
              Style Forage
            </p>
            <h1 id="welcome-title" className="mt-2 text-[1.9rem] leading-[1.15] font-bold" style={{ fontFamily: "'Libre Baskerville', serif" }}>
              Hi, I'm Roz. Choose the look that suits you.
            </h1>
            <p className="text-[15px] leading-relaxed text-[#3a3632]">
              Go with your gut. I'll dress the whole site to match and remember it, so I'll only ask once.
            </p>
            <ul className="mt-2 space-y-3">
              {LOOKS.map((l, i) => (
                <li key={l.id}>
                  <button
                    type="button"
                    data-autofocus={i === 0 ? '' : undefined}
                    onClick={() => pickLook(l.id)}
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
              onClick={() => pickLook('classic')}
              className="mt-auto self-center py-3 px-2 text-sm underline underline-offset-4 text-[#4a4642] cursor-pointer"
            >
              Can't decide? I'll pick for you
            </button>
          </div>
        ) : (
          <div key="take" className="sf-screen-in flex flex-col gap-4 flex-1">
            <button
              type="button"
              onClick={() => setStep('pick')}
              className="self-start inline-flex items-center gap-1.5 py-2 text-sm cursor-pointer"
            >
              <ArrowLeft size={16} aria-hidden /> Change my mind
            </button>
            <div className="flex gap-3 items-start rounded-[1.1rem] p-4 bg-white/70">
              <img src="/images/roz-avatar.jpg" alt="" width={44} height={44} className="w-11 h-11 rounded-full object-cover shrink-0" />
              <div>
                <p className="text-xs uppercase tracking-[0.16em] font-semibold">My take</p>
                <p className="mt-1.5 text-base leading-relaxed">{look.take}</p>
              </div>
            </div>
            <h1 id="welcome-title" className="mt-2 text-[1.75rem] leading-[1.15] font-bold" style={{ fontFamily: look.preview.font }}>
              Now, which statement piece would you grab first?
            </h1>
            <ul className="space-y-2.5">
              {ACCENTS.map((a, i) => (
                <li key={a.id}>
                  <button
                    type="button"
                    data-autofocus={i === 0 ? '' : undefined}
                    onClick={() => finish(a.id)}
                    className="w-full min-h-[3.5rem] flex items-center gap-3.5 px-4 rounded-2xl bg-white/80 text-left text-[17px] font-medium cursor-pointer transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
                  >
                    <span className="w-7 h-7 rounded-full shrink-0" style={{ background: a.color }} aria-hidden />
                    {a.piece}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

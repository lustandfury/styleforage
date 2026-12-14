import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { chooseLook, getSavedLook, lookById, LOOKS, type LookId } from '../../utils/look';

/**
 * First-visit welcome, as a Messages-style chat with Roz.
 *
 * The site stays hidden from the first frame (index.html decides before paint). Roz "types", then her
 * texts pop in like iOS bubbles ("Glad you found us!" in bold, then "Pick your style below."), and a
 * picker slides up from the bottom like a keyboard tray. Picking a look sends it as the visitor's own
 * blue bubble, the look's colour floods out from the tap, and the welcome wipes away onto the dressed
 * site. One question only: each look comes with its own statement colour (changeable later from
 * "Your look"). Saved, so it's shown once ("?welcome" in the address shows it again).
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

/** Roz's messages, in order */
const MESSAGES = ['Glad you found us!', 'Pick your style below.'];

/**
 * The chat's timeline. Steps: 0 typing, 1 first text, 2 typing, 3 second text, 4 picker up.
 * Each value is when that step starts, in ms.
 */
const TIMELINE = [250, 1150, 1500, 2150, 2500];

const Typing: React.FC = () => (
  <div className="sf-im sf-im-pop sf-tail-in self-start rounded-[20px] bg-[var(--sf-in)] px-4 py-3 flex gap-1" aria-hidden>
    {[0, 0.15, 0.3].map((d) => (
      <span key={d} className="sf-im-dot w-2 h-2 rounded-full bg-stone-400" style={{ animationDelay: `${d}s` }} />
    ))}
  </div>
);

export const LookWelcome: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [step, setStep] = useState(-1);
  /** What the visitor "sent" */
  const [sent, setSent] = useState<string | null>(null);
  const [chosen, setChosen] = useState<LookId | null>(null);
  const [leaving, setLeaving] = useState(false);
  /** The chosen look's colour, flooding out from the tap */
  const [flood, setFlood] = useState<{ x: number; y: number; color: string } | null>(null);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  // Play the conversation in (all at once for reduced motion)
  useEffect(() => {
    if (reducedMotion()) setStep(4);
    else TIMELINE.forEach((at, i) => later(() => setStep(i), at));
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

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

  const pickLook = (id: LookId, label: string, e?: React.MouseEvent) => {
    if (busy.current) return;
    busy.current = true;
    const next = lookById(id);
    const reduced = reducedMotion();
    const x = e && e.clientX ? e.clientX : window.innerWidth / 2;
    const y = e && e.clientY ? e.clientY : window.innerHeight / 2;
    setChosen(id);
    // The picker drops away and their choice goes out as a blue bubble…
    later(() => setSent(label), reduced ? 0 : 150);
    // …then the look's colour floods out from where they tapped…
    if (!reduced) later(() => setFlood({ x, y, color: next.preview.bg }), 480);
    // …and the welcome wipes away as the dressed site rises in beneath it
    later(
      () => {
        chooseLook({ look: id, accent: next.accent }, 'welcome');
        const html = document.documentElement;
        html.classList.remove('sf-welcoming');
        html.classList.add('sf-reveal');
        setLeaving(true);
        const out = reduced ? 220 : 660;
        later(onDone, out);
        later(() => html.classList.remove('sf-reveal'), out + 300);
      },
      reduced ? 0 : 880
    );
  };

  const trayUp = step >= 4 && !chosen;
  const time = useRef(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })).current;
  /** The sidebar's preview of the latest message, as Messages shows it */
  const preview = sent ?? (step >= 3 ? MESSAGES[1] : step >= 1 ? MESSAGES[0] : '');
  /** How far along the conversation is, shown as the nav's progress line */
  const progress = sent ? 1 : step >= 4 ? 0.75 : step >= 3 ? 0.5 : step >= 1 ? 0.25 : 0.06;
  const label = 'font-mono text-[10.5px] uppercase tracking-[0.14em]';
  const glass = 'bg-[#FBF9F5]/80 backdrop-blur-xl ring-1 ring-black/[0.06] shadow-[0_1px_0_rgb(0_0_0/0.04),0_12px_40px_-20px_rgb(0_0_0/0.35)]';
  const bubble = 'sf-im max-w-[80%] md:max-w-[min(60%,28rem)] rounded-[20px] px-4 py-2.5 text-[16px] leading-[22px] tracking-[-0.005em]';

  return (
    <div
      className={`sf-chat fixed inset-0 z-[80] bg-[var(--sf-bg)] text-stone-900 font-sans ${leaving ? 'sf-wipe-up' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
    >
      {flood && (
        <div
          className="sf-flood fixed inset-0 z-30"
          style={{ backgroundColor: flood.color, ['--x' as string]: `${flood.x}px`, ['--y' as string]: `${flood.y}px` }}
          aria-hidden
        />
      )}
      <div className="h-full flex">
      {/* Desktop: a clean conversation list, Messages-like without the Mac chrome */}
      <aside className="hidden lg:flex w-[19rem] shrink-0 flex-col border-r border-black/[0.06] bg-[#FBF9F5]/60" aria-hidden>
        <div className="px-6 pt-7 pb-6">
          <p className="text-[15px] font-bold uppercase tracking-[0.14em]" style={{ fontFamily: "'Libre Baskerville', serif" }}>
            Style Forage
          </p>
          <p className={`mt-2 ${label} text-stone-400`}>Messages · 01</p>
        </div>
        <div className="px-3">
          <div className="flex items-center gap-3 rounded-2xl bg-white px-3 py-3 ring-1 ring-black/[0.06] shadow-[0_12px_32px_-22px_rgb(0_0_0/0.4)]">
            <img src="/images/roz-avatar.jpg" alt="" width={44} height={44} className="w-11 h-11 rounded-full object-cover shrink-0" />
            <span className="flex-1 min-w-0">
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-[15px] font-semibold truncate">Roz</span>
                <span className="text-[12px] text-stone-400 shrink-0">{time}</span>
              </span>
              <span className="block text-[13px] leading-[18px] text-stone-500 truncate">{preview || 'Style Forage'}</span>
            </span>
            <span className={`w-2 h-2 rounded-full bg-stone-900 shrink-0 transition-opacity ${preview && !sent ? 'opacity-100' : 'opacity-0'}`} />
          </div>
        </div>
        <p className={`mt-auto px-6 pb-6 ${label} text-stone-400`}>Your style team, one text away</p>
      </aside>

      <div className="sf-grid relative flex-1 min-w-0 h-full flex flex-col overflow-hidden">
        {/* Conversation header: a floating glass pill, like the site's nav, with the same progress line */}
        <div className="absolute inset-x-0 top-0 z-10 px-3 md:px-8 pt-[calc(0.75rem+env(safe-area-inset-top))] md:pt-5 pointer-events-none">
        <header className={`relative pointer-events-auto mx-auto md:max-w-3xl flex items-center gap-3 rounded-full py-2 pl-2 pr-4 md:pr-5 ${glass}`}>
          <span className="relative shrink-0">
            <img src="/images/roz-avatar.jpg" alt="" width={40} height={40} className="w-10 h-10 rounded-full object-cover" />
            <span className="absolute -right-0.5 -bottom-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-[#FBF9F5]" aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold leading-5">Roz</span>
            <span className={`block ${label} text-stone-500 leading-4 truncate`}>Lead stylist</span>
          </span>
          <span className="ml-auto flex items-center gap-1.5 text-stone-900" aria-hidden>
            <span className="lg:hidden text-[11px] font-bold uppercase tracking-[0.16em]" style={{ fontFamily: "'Libre Baskerville', serif" }}>
              Style Forage
            </span>
            <span className={`hidden lg:flex items-center gap-1.5 ${label} text-stone-500`}>
              <span className="sf-live w-1.5 h-1.5 rounded-full bg-emerald-500" /> Online
            </span>
          </span>
          <span className="pointer-events-none absolute inset-x-7 bottom-[2px] h-[2px] overflow-hidden rounded-full" aria-hidden>
            <span className="absolute inset-y-0 left-0 rounded-full bg-brand transition-[width] duration-500 ease-out" style={{ width: `${progress * 100}%` }} />
          </span>
        </header>
        </div>

        {/* The conversation */}
        <div className="flex-1 overflow-y-auto" aria-live="polite">
        <div className="min-h-full px-4 md:px-8 pt-[calc(5.5rem+env(safe-area-inset-top))] md:pt-28 pb-6 flex flex-col gap-1 md:max-w-3xl md:mx-auto">
          <p className={`text-center ${label} text-stone-400 mb-4`}>
            Today · {time}
          </p>

          {step >= 1 && (
            <h1 id="welcome-title" className={`${bubble} sf-im-pop self-start bg-[var(--sf-in)] text-stone-900 shadow-[0_1px_2px_rgb(0_0_0/0.05),0_8px_24px_-16px_rgb(0_0_0/0.25)] font-semibold ${step < 2 ? 'sf-tail-in' : ''}`}>
              {MESSAGES[0]}
            </h1>
          )}
          {step >= 3 && <p className={`${bubble} sf-im-pop sf-tail-in self-start bg-[var(--sf-in)] text-stone-900 shadow-[0_1px_2px_rgb(0_0_0/0.05),0_8px_24px_-16px_rgb(0_0_0/0.25)]`}>{MESSAGES[1]}</p>}
          {(step === 0 || step === 2) && <Typing />}

          {sent && (
            <div className="mt-3 w-full flex flex-col items-end gap-1">
              <p className={`${bubble} sf-im-pop-out sf-tail-out bg-[var(--sf-out)] text-white`}>{sent}</p>
              <span className={`${label} text-stone-400 pr-1`}>Delivered</span>
            </div>
          )}
        </div>

        </div>

        {/* The picker, sliding up like a keyboard tray once Roz has asked */}
        {step >= 4 && (
          <div
            className={`shrink-0 px-3 md:px-8 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-6 ${
              trayUp ? 'sf-tray-up' : 'sf-tray-down'
            }`}
            aria-hidden={!trayUp}
          >
            <div className={`md:max-w-3xl md:mx-auto rounded-[28px] p-2.5 md:p-3 ${glass}`}>
            <p className={`flex items-center justify-between px-2 pt-1 pb-2.5 ${label} text-stone-500`}>
              <span>Pick your style</span>
              <span className="text-stone-400">{LOOKS.length} looks</span>
            </p>
            <ul className="flex flex-col gap-2 md:grid md:grid-cols-3 md:gap-3">
              {LOOKS.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    tabIndex={trayUp ? 0 : -1}
                    onClick={(e) => pickLook(l.id, l.name, e)}
                    className={`relative w-full h-full flex md:flex-col items-center md:items-stretch gap-3 p-2.5 md:p-3 text-left cursor-pointer rounded-[20px] border bg-white transition-[background-color,box-shadow,transform] active:scale-[0.99] active:bg-white hover:bg-white md:hover:bg-white md:hover:-translate-y-0.5 md:hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stone-900 ${
                      chosen === l.id ? 'border-stone-900 ring-1 ring-stone-900' : 'border-black/[0.06]'
                    }`}
                  >
                    <span
                      className="w-12 h-12 md:w-full md:h-24 shrink-0 rounded-xl flex flex-col items-center justify-center gap-0.5 md:gap-1.5 border border-black/[0.06]"
                      style={{ background: l.preview.bg }}
                      aria-hidden
                    >
                      <span className="text-[1.2rem] md:text-[2rem] leading-none" style={{ fontFamily: l.preview.font, color: l.preview.ink }}>
                        Aa
                      </span>
                      <span className="flex gap-0.5">
                        {l.preview.dots.map((d) => (
                          <span key={d} className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full" style={{ background: d }} />
                        ))}
                      </span>
                    </span>
                    <span className="flex-1 min-w-0 md:pr-7">
                      <span className="block text-[16px] leading-[21px] font-semibold">{l.name}</span>
                      <span className="block text-[13.5px] leading-[19px] text-stone-500">{l.line}</span>
                    </span>
                    <span
                      className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center transition-colors md:absolute md:right-3 md:bottom-3 ${
                        chosen === l.id ? 'bg-stone-900 text-white' : 'border-[1.5px] border-stone-300'
                      }`}
                      aria-hidden
                    >
                      {chosen === l.id && <Check className="w-4 h-4" strokeWidth={3} />}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              tabIndex={trayUp ? 0 : -1}
              onClick={(e) => pickLook('classic', 'You pick for me!', e)}
              className="w-full md:w-auto md:block md:mx-auto mt-1 md:mt-2 py-2.5 md:py-2 md:px-4 text-[15px] font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 hover:decoration-stone-900 cursor-pointer rounded-2xl active:bg-black/[0.04] focus:outline-none focus-visible:bg-black/[0.04]"
            >
              Can't decide? You pick for me
            </button>
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

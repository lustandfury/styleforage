import React, { useEffect, useRef, useState } from 'react';
import { Check, Search } from 'lucide-react';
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
  <div className="sf-im sf-im-pop sf-tail-in self-start rounded-[18px] bg-[#e9e9eb] px-4 py-3 flex gap-1" aria-hidden>
    {[0, 0.15, 0.3].map((d) => (
      <span key={d} className="sf-im-dot w-2 h-2 rounded-full bg-[#8e8e93]" style={{ animationDelay: `${d}s` }} />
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
  const bubble = 'sf-im max-w-[78%] md:max-w-[min(60%,28rem)] rounded-[18px] px-3.5 py-2 text-[17px] leading-[22px]';

  return (
    <div
      className={`fixed inset-0 z-[80] bg-white text-black font-sans ${leaving ? 'sf-wipe-up' : ''}`}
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
      {/* Desktop: the conversation list, like Messages on a Mac */}
      <aside className="hidden lg:flex w-80 shrink-0 flex-col bg-[#f5f5f7] border-r border-black/10" aria-hidden>
        <div className="px-4 pt-4 pb-3 flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
          <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
          <span className="w-3 h-3 rounded-full bg-[#28c840]" />
        </div>
        <div className="px-3 pb-3">
          <div className="h-8 rounded-lg bg-black/[0.06] px-3 flex items-center gap-2 text-[13px] text-[#8e8e93]">
            <Search className="w-3.5 h-3.5" /> Search
          </div>
        </div>
        <div className="px-2">
          <div className="flex items-center gap-3 rounded-[10px] bg-[#0b84fe] text-white px-2.5 py-2.5">
            <img src="/images/roz-avatar.jpg" alt="" width={40} height={40} className="w-10 h-10 rounded-full object-cover shrink-0" />
            <span className="flex-1 min-w-0">
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-[14px] font-semibold truncate">Roz · Style Forage</span>
                <span className="text-[12px] text-white/80 shrink-0">{time}</span>
              </span>
              <span className="block text-[13px] leading-[17px] text-white/85 line-clamp-2 min-h-[34px]">{preview}</span>
            </span>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden bg-white">
        {/* Conversation header, like Messages: Roz's photo and name (stacked on phones, in a row on desktop) */}
        <header className="shrink-0 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-2 md:pt-3 md:pb-3 flex flex-col md:flex-row items-center md:justify-center gap-1 md:gap-2.5 border-b border-black/10 bg-[#f9f9f9] md:bg-white">
          <img src="/images/roz-avatar.jpg" alt="" width={52} height={52} className="w-[52px] h-[52px] md:w-8 md:h-8 rounded-full object-cover" />
          <span className="text-[12px] md:text-[14px] leading-none">
            <span className="md:font-semibold">Roz</span> <span className="text-[#8e8e93]">· Style Forage</span>
          </span>
        </header>

        {/* The conversation */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 lg:px-12 pt-4 md:pt-6 pb-6 flex flex-col gap-[3px]" aria-live="polite">
          <p className="text-center text-[12px] text-[#8e8e93] mb-3">
            <span className="font-semibold">Today</span> {time}
          </p>

          {step >= 1 && (
            <h1 id="welcome-title" className={`${bubble} sf-im-pop self-start bg-[#e9e9eb] font-semibold ${step < 2 ? 'sf-tail-in' : ''}`}>
              {MESSAGES[0]}
            </h1>
          )}
          {step >= 3 && <p className={`${bubble} sf-im-pop sf-tail-in self-start bg-[#e9e9eb]`}>{MESSAGES[1]}</p>}
          {(step === 0 || step === 2) && <Typing />}

          {sent && (
            <div className="mt-3 w-full flex flex-col items-end gap-1">
              <p className={`${bubble} sf-im-pop-out sf-tail-out bg-[#0b84fe] text-white`}>{sent}</p>
              <span className="text-[11px] text-[#8e8e93] pr-1">Delivered</span>
            </div>
          )}
        </div>

        {/* The picker, sliding up like a keyboard tray once Roz has asked */}
        {step >= 4 && (
          <div
            className={`shrink-0 bg-[#f2f2f7] border-t border-black/10 rounded-t-[1.25rem] md:rounded-none px-3 md:px-8 lg:px-12 pt-3 md:pt-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-5 ${
              trayUp ? 'sf-tray-up' : 'sf-tray-down'
            }`}
            aria-hidden={!trayUp}
          >
            <div className="md:max-w-4xl md:mx-auto">
            <p className="px-2 md:px-0 pb-2 md:pb-3 text-[13px] text-[#6c6c70]">Pick your style</p>
            <ul className="rounded-[14px] bg-white overflow-hidden divide-y divide-black/[0.08] md:bg-transparent md:overflow-visible md:divide-y-0 md:grid md:grid-cols-3 md:gap-3">
              {LOOKS.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    tabIndex={trayUp ? 0 : -1}
                    onClick={(e) => pickLook(l.id, l.name, e)}
                    className={`relative w-full h-full flex md:flex-col items-center md:items-stretch gap-3 px-3 py-2.5 md:p-3 text-left cursor-pointer transition-[background-color,box-shadow,transform] active:bg-black/[0.06] hover:bg-black/[0.03] md:bg-white md:rounded-[14px] md:border md:hover:bg-white md:hover:-translate-y-0.5 md:hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0b84fe] ${
                      chosen === l.id ? 'md:border-[#0b84fe] md:ring-1 md:ring-[#0b84fe]' : 'md:border-black/10'
                    }`}
                  >
                    <span
                      className="w-12 h-12 md:w-full md:h-24 shrink-0 rounded-[10px] flex flex-col items-center justify-center gap-0.5 md:gap-1.5 border border-black/[0.06]"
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
                      <span className="block text-[17px] leading-[22px] font-semibold">{l.name}</span>
                      <span className="block text-[14px] leading-[19px] text-[#6c6c70]">{l.line}</span>
                    </span>
                    <span
                      className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center transition-colors md:absolute md:right-3 md:bottom-3 ${
                        chosen === l.id ? 'bg-[#0b84fe] text-white' : 'border-2 border-[#c7c7cc]'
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
              className="w-full md:w-auto md:block md:mx-auto mt-2 md:mt-3 py-3 md:py-2 md:px-4 text-[17px] md:text-[15px] text-[#0b84fe] cursor-pointer rounded-[14px] active:bg-black/[0.05] focus:outline-none focus-visible:bg-black/[0.05]"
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

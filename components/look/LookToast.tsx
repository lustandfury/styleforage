import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { LOOK_EVENT, nextQuip } from '../../utils/look';

const SHOW_MS = 4500;
/** Right after the welcome the message sits over the hero copy, so it leaves sooner (Dec 14) */
const SHOW_AFTER_WELCOME_MS = 2200;
/** How long the exit (scrolling up and away, like an old message in a thread) takes */
const OUT_MS = 420;

/**
 * When the look changes (after the welcome, or from the menu), Roz sends a little message: an
 * iPhone-style bubble in the top right, under the menu. If the floating "Get my first look" button
 * is showing, it sits just above that instead, as if the button is texting you, and glides between
 * the two if the button comes or goes. It pops in like a Messages bubble and, after a few seconds
 * (paused while hovered or focused) or when dismissed, scrolls up and away like an old message in a
 * long thread.
 */

/** Whether the floating "Get my first look" button is on screen (it marks <html> when it is) */
function useFloatingCta(): boolean {
  const read = () => typeof document !== 'undefined' && document.documentElement.hasAttribute('data-floating-cta');
  const [on, setOn] = useState(read);
  useEffect(() => {
    const update = () => setOn(read());
    window.addEventListener('sf-floating-cta', update);
    return () => window.removeEventListener('sf-floating-cta', update);
  }, []);
  return on;
}
export const LookToast: React.FC = () => {
  const [quip, setQuip] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [key, setKey] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const aboveCta = useFloatingCta();
  const paused = useRef(false);

  const hide = () => {
    window.clearTimeout(timer.current);
    setLeaving(true);
    timer.current = window.setTimeout(() => {
      setVisible(false);
      setLeaving(false);
    }, OUT_MS);
  };
  const lastMs = useRef(SHOW_MS);
  const schedule = (ms = lastMs.current) => {
    lastMs.current = ms;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (!paused.current) hide();
    }, ms);
  };

  useEffect(() => {
    const onChange = (e: Event) => {
      const fromWelcome = (e as CustomEvent<{ source?: string }>).detail?.source === 'welcome';
      const show = () => {
        setQuip(nextQuip());
        setKey((k) => k + 1);
        setLeaving(false);
        setVisible(true);
        schedule(fromWelcome ? SHOW_AFTER_WELCOME_MS : SHOW_MS);
      };
      // After the welcome, let the site finish revealing before the message arrives
      if (fromWelcome) window.setTimeout(show, 450);
      else show();
    };
    window.addEventListener(LOOK_EVENT, onChange);
    return () => {
      window.removeEventListener(LOOK_EVENT, onChange);
      window.clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!quip) return null;

  return (
    <div
      aria-live="polite"
      className="fixed z-[65] right-4 md:right-6 w-[min(20rem,calc(100vw-2rem))] pointer-events-none transition-[top,transform] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
      style={
        aboveCta
          ? { top: 'calc(100dvh - 5.5rem - env(safe-area-inset-bottom))', transform: 'translateY(-100%)' }
          : { top: 'calc(5.5rem + env(safe-area-inset-top))', transform: 'none' }
      }
    >
      {visible && (
        <div
          key={key}
          className={`${leaving ? 'sf-thread-out' : 'sf-im-pop'} pointer-events-auto`}
          style={{ transformOrigin: aboveCta ? '100% 100%' : '100% 0' }}
          onMouseEnter={() => (paused.current = true)}
          onMouseLeave={() => {
            paused.current = false;
            schedule();
          }}
          onFocus={() => (paused.current = true)}
          onBlur={() => {
            paused.current = false;
            schedule();
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5 px-1">
            <span className="flex items-center gap-2 text-xs text-stone-600">
              <img src="/images/roz-avatar.jpg" alt="" width={20} height={20} className="w-5 h-5 rounded-full object-cover" />
              <span className="font-semibold text-stone-800">Roz</span>
              <span>now</span>
            </span>
            <button
              type="button"
              onClick={hide}
              aria-label="Dismiss message"
              className="p-1.5 -m-1 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-200/70 cursor-pointer"
            >
              <X size={14} aria-hidden />
            </button>
          </div>
          {/* Grey incoming bubble; its tail points to the button below, or up to the menu */}
          <div className={`relative ml-auto w-fit max-w-full rounded-[1.25rem] ${aboveCta ? 'rounded-br-md' : 'rounded-tr-md'} bg-[#e9e9eb] text-stone-900 px-4 py-2.5 text-[15px] leading-snug shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)]`}>
            {quip}
          </div>
        </div>
      )}
    </div>
  );
};

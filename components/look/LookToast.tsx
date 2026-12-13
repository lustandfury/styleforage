import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { LOOK_EVENT, nextQuip } from '../../utils/look';

const SHOW_MS = 6000;

/**
 * When the look changes (after the welcome, or from the menu), Roz sends a little message: an
 * iPhone-style bubble in the bottom right, just above the "Get my first look" button, as if the
 * button is texting you. It fades after a few seconds (paused while hovered or focused), and can
 * be dismissed.
 */
export const LookToast: React.FC = () => {
  const [quip, setQuip] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [key, setKey] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const paused = useRef(false);

  const hide = () => {
    window.clearTimeout(timer.current);
    setVisible(false);
  };
  const schedule = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (!paused.current) setVisible(false);
    }, SHOW_MS);
  };

  useEffect(() => {
    const onChange = (e: Event) => {
      const show = () => {
        setQuip(nextQuip());
        setKey((k) => k + 1);
        setVisible(true);
        schedule();
      };
      // After the welcome, let the site finish revealing before the message arrives
      if ((e as CustomEvent<{ source?: string }>).detail?.source === 'welcome') window.setTimeout(show, 1100);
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
      className="fixed z-[65] right-4 md:right-6 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] w-[min(20rem,calc(100vw-2rem))] pointer-events-none"
    >
      {visible && (
        <div
          key={key}
          className="sf-toast-in pointer-events-auto"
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
          style={{ animationDelay: '0.35s' }}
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
          {/* Grey incoming bubble with a tail pointing down to the button */}
          <div className="relative ml-auto w-fit max-w-full rounded-[1.25rem] rounded-br-md bg-[#e9e9eb] text-stone-900 px-4 py-2.5 text-[15px] leading-snug shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)]">
            {quip}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { ChatPreview, EXAMPLES } from './ChatPreview';

/**
 * The hero's phone (modelled on Alta's hero): a phone frame under the message box, peeking up from the bottom
 * of the first screen, showing a member's real-feeling thread with Style Forage (the trip example: Road Warrior).
 * The thread plays once the phone is mostly in view. Phone and frame are drawn in CSS, no images.
 */
export const HeroPhone: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setPlay(true);
          io.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="hero-phone-in relative mx-auto w-[300px] md:w-[360px]">
      {/* Frame */}
      <div className="relative rounded-[3.1rem] bg-stone-900 p-[10px] shadow-[0_40px_80px_-30px_rgba(28,25,23,0.55)] ring-1 ring-black/30">
        {/* Side buttons */}
        <span aria-hidden className="absolute -left-[3px] top-[120px] h-8 w-[3px] rounded-l bg-stone-800" />
        <span aria-hidden className="absolute -left-[3px] top-[170px] h-14 w-[3px] rounded-l bg-stone-800" />
        <span aria-hidden className="absolute -right-[3px] top-[150px] h-20 w-[3px] rounded-r bg-stone-800" />

        {/* Screen */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-white h-[600px] md:h-[720px] flex flex-col">
          {/* Status bar and the island */}
          <div aria-hidden className="relative flex items-center justify-between px-7 pt-3.5 pb-1 text-[13px] font-semibold text-stone-900">
            <span>9:41</span>
            <span className="absolute left-1/2 top-2.5 -translate-x-1/2 h-[26px] w-[92px] rounded-full bg-stone-900" />
            <span className="flex items-center gap-1">
              <span className="flex items-end gap-[2px]">
                {[4, 6, 8, 10].map((h) => (
                  <span key={h} className="w-[3px] rounded-sm bg-stone-900" style={{ height: h }} />
                ))}
              </span>
              <span className="ml-1 h-[11px] w-[22px] rounded-[3px] border border-stone-900 p-[1px]">
                <span className="block h-full w-3/4 rounded-[1px] bg-stone-900" />
              </span>
            </span>
          </div>

          {/* Conversation header */}
          <div className="flex flex-col items-center gap-1 border-b border-stone-100 pb-2.5 pt-2">
            <img src="/images/roz-avatar.jpg" alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
            <span className="text-[11px] text-stone-900">
              Style Forage <span className="text-stone-500">· Roz and her team</span>
            </span>
          </div>

          {/* The thread */}
          {/* Anchored to the bottom like a real thread: the newest messages always show, older ones scroll off the top */}
          <div className="flex-1 min-h-0 overflow-hidden px-3.5 pt-3 text-left flex flex-col justify-end">
            <ChatPreview bare play={play} example="trip" />
          </div>
          <p className="pb-3 pt-2 text-center text-[11px] text-stone-400">{EXAMPLES.trip.caption}</p>
        </div>
      </div>
    </div>
  );
};

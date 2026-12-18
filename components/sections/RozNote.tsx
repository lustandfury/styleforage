import React, { useEffect, useRef, useState } from 'react';

/**
 * Texts from Roz that pop in when they scroll into view: typing dots, then her bubble, one message at a time.
 * Used in the empty slot at the end of the "Who are you?" grid, for "How I'm paid" in Membership, and in Testimonials.
 * Pass one string or several (several read like a real run of texts). Colours come from stone-* so it follows the look.
 * `ask`: a client's question that arrives first, on the right in the brand blue (client texts are always blue), so Roz's texts read as her answer.
 * The block is sized to its finished conversation from the first frame, so the page below never moves as the texts arrive.
 */
export const RozNote: React.FC<{ text: string | string[]; ask?: string; className?: string }> = ({ text, ask, className = '' }) => {
  const messages = Array.isArray(text) ? text : [text];
  const ref = useRef<HTMLDivElement>(null);
  // How many messages are sent so far, and whether Roz is "typing" the next one
  const [sent, setSent] = useState(0);
  const [typing, setTyping] = useState(false);
  const [asked, setAsked] = useState(false);
  const started = typing || sent > 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        if (reduced) {
          setAsked(true);
          return setSent(messages.length);
        }
        let t = 0;
        if (ask) {
          setAsked(true);
          t = 700;
        }
        messages.forEach((m, i) => {
          timers.push(setTimeout(() => setTyping(true), t));
          // First message after a short pause; later ones take a little longer the longer they are
          t += i === 0 ? 1100 : Math.min(1800, 600 + m.length * 12);
          timers.push(setTimeout(() => { setTyping(false); setSent(i + 1); }, t));
          t += 350;
        });
      },
      { rootMargin: '0px 0px -15% 0px' }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bubble = 'relative rounded-[20px] px-4 py-2.5 text-base md:text-[17px] leading-snug text-stone-900 bg-stone-100';
  const askBubble = 'relative self-end max-w-[85%] rounded-[20px] rounded-br-[6px] bg-[#1F5FD6] px-4 py-2.5 text-base md:text-[17px] leading-snug text-[#FFFFFF]';

  // `final` renders the conversation in its finished state. It is drawn invisibly underneath the live one,
  // so the block already has its full height before anything appears.
  const conversation = (final: boolean) => (
    <>
      {ask && (
        <p className={final ? askBubble : asked ? `sf-im-pop ${askBubble}` : 'sr-only'}>
          {ask}
          {(final || asked) && <Tail side="right" />}
        </p>
      )}
      <div className="flex items-end gap-2.5">
        <img
          src="/images/roz-avatar.jpg"
          alt=""
          width={36}
          height={36}
          className={`w-9 h-9 shrink-0 rounded-full object-cover transition-opacity duration-300 ${final || started ? 'opacity-100' : 'opacity-0'}`}
        />
        <div className="min-w-0 flex flex-col items-start gap-1">
          <p className={`ml-3 text-xs font-medium text-stone-500 transition-opacity duration-300 ${final || started ? 'opacity-100' : 'opacity-0'}`}>
            Roz
          </p>
          {/* Every message is always in the DOM for screen readers and the prerender; each shows once "sent" */}
          {messages.map((m, i) => {
            const shown = final || i < sent;
            // Like iMessage: only the last visible bubble in the run gets the tail and the tight corner
            const last = !final && shown && i === sent - 1 && !typing;
            return (
              <p key={i} className={shown ? `${bubble} ${final ? '' : 'sf-im-pop'} ${last ? 'rounded-bl-[6px]' : ''}` : 'sr-only'}>
                {m}
                {last && <Tail />}
              </p>
            );
          })}
          {!final && typing && (
            <div className="sf-im-pop relative inline-flex gap-1 rounded-[20px] rounded-bl-[6px] bg-stone-100 px-4 py-3" aria-hidden>
              {[0, 0.15, 0.3].map((d) => (
                <span key={d} className="sf-im-dot w-2 h-2 rounded-full bg-stone-400" style={{ animationDelay: `${d}s` }} />
              ))}
              <Tail />
            </div>
          )}
        </div>
      </div>
    </>
  );

  return (
    <div ref={ref} className={`grid ${className}`}>
      <div aria-hidden className="invisible col-start-1 row-start-1 flex flex-col gap-3">
        {conversation(true)}
      </div>
      <div className="col-start-1 row-start-1 flex flex-col gap-3">{conversation(false)}</div>
    </div>
  );
};

/** iMessage-style tail on the bubble's bottom corner, in the bubble's colour (left for Roz, right for the client) */
const Tail: React.FC<{ side?: 'left' | 'right' }> = ({ side = 'left' }) => (
  <svg
    aria-hidden
    viewBox="0 0 12 16"
    className={`absolute bottom-0 w-3 h-4 ${side === 'left' ? '-left-[5px] text-stone-100' : '-right-[5px] -scale-x-100 text-[#1F5FD6]'}`}
    fill="currentColor"
  >
    <path d="M0 16 Q6 15 7 5 L12 5 L12 16 Z" />
  </svg>
);

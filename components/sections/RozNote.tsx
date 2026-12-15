import React, { useEffect, useRef, useState } from 'react';

/**
 * A text from Roz that pops in when it scrolls into view: typing dots first, then her bubble.
 * Used in the empty slot at the end of the "Who are you?" grid. Colours come from stone-* so it follows the look.
 */
export const RozNote: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<'idle' | 'typing' | 'sent'>('idle');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        if (reduced) return setStage('sent');
        setStage('typing');
        timer = setTimeout(() => setStage('sent'), 1100);
      },
      { rootMargin: '0px 0px -15% 0px' }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={ref} className={`flex items-end gap-2.5 ${className}`}>
      <img
        src="/images/roz-avatar.jpg"
        alt=""
        width={36}
        height={36}
        className={`w-9 h-9 shrink-0 rounded-full object-cover transition-opacity duration-300 ${stage === 'idle' ? 'opacity-0' : 'opacity-100'}`}
      />
      <div className="min-w-0">
        <p className={`mb-1 ml-3 text-xs font-medium text-stone-500 transition-opacity duration-300 ${stage === 'idle' ? 'opacity-0' : 'opacity-100'}`}>
          Roz
        </p>
        <div className="relative">
          {stage === 'typing' && (
            <div className="sf-im-pop relative inline-flex gap-1 rounded-[20px] rounded-bl-[6px] bg-stone-100 px-4 py-3" aria-hidden>
              {[0, 0.15, 0.3].map((d) => (
                <span key={d} className="sf-im-dot w-2 h-2 rounded-full bg-stone-400" style={{ animationDelay: `${d}s` }} />
              ))}
              <Tail />
            </div>
          )}
          {/* Always in the DOM for screen readers and the prerender; shown once "sent" */}
          <p
            className={`relative rounded-[20px] rounded-bl-[6px] bg-stone-100 px-4 py-2.5 text-base md:text-[17px] leading-snug text-stone-900 ${
              stage === 'sent' ? 'sf-im-pop' : 'sr-only'
            }`}
          >
            {text}
            {stage === 'sent' && <Tail />}
          </p>
        </div>
      </div>
    </div>
  );
};

/** iMessage-style tail on the bubble's bottom left, in the bubble's colour */
const Tail: React.FC = () => (
  <svg aria-hidden viewBox="0 0 12 16" className="absolute -left-[5px] bottom-0 w-3 h-4 text-stone-100" fill="currentColor">
    <path d="M0 16 Q6 15 7 5 L12 5 L12 16 Z" />
  </svg>
);

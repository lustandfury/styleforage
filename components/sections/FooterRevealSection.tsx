import React, { useRef, useEffect, useState } from 'react';
import { ClosingComposer } from './TextRoz';

const LINE1 = 'Let me handle';
const LINE2 = 'the year ahead.';

/**
 * Closing call to action. The headline's two lines slide up from behind their own masks, once, as the
 * section comes into view (a single calm reveal; replaces the old letter-by-letter scroll scrub, which
 * re-rendered on every scroll event and left the line half-written until you scrolled far enough).
 * Reduced motion shows it at once.
 */
export const FooterRevealSection: React.FC = () => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -15% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="footer-reveal"
      className="relative z-20 md:min-h-[70vh] flex flex-col items-start justify-center px-4 md:px-12 lg:px-20 pt-16 pb-24 md:py-16 bg-stone-50"
      aria-label="Text Style Forage"
    >
      <h2
        ref={headingRef}
        className={`font-serif text-[2.6rem] sm:text-5xl md:text-6xl lg:text-7xl font-medium text-stone-900 tracking-tight leading-[1.15] text-left max-w-5xl ${shown ? 'closing-in' : ''}`}
      >
        <span className="closing-line">
          <span>{LINE1}</span>
        </span>
        <span className="closing-line">
          <span className="italic text-stone-700">{LINE2}</span>
        </span>
      </h2>
      {/* The floating button hands over to this message box as it comes into view */}
      <div className="mt-8 md:mt-10 w-full max-w-5xl">
        <ClosingComposer />
      </div>
    </section>
  );
};

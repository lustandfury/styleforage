import React, { useEffect, useState } from 'react';
import { HeroComposer } from './TextRoz';

const HEADING_LINE1 = 'Never wonder';
const HEADING_LINE2 = 'what to wear again.';

/**
 * Hero: light, text-first and mobile-first, and about the outcome (how it works, including the AI,
 * is explained further down in Team). The call to action is a message box: an example request
 * types itself out, and "Get my first look" opens a text conversation.
 */
export const Hero: React.FC = () => {
  const [headingVisible, setHeadingVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setHeadingVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section
      id="start"
      className="relative overflow-hidden bg-sand-100 md:min-h-[100svh] flex items-center pt-28 pb-16 md:pt-28 md:pb-20"
      aria-label="Start"
    >
      {/* Soft paper grain so the cream isn't flat */}
      <div aria-hidden className="absolute inset-0 opacity-[0.35] mix-blend-multiply pointer-events-none hero-paper" />

      <div className="relative container mx-auto px-4">
        <div className="space-y-6 md:space-y-8 max-w-3xl">
          <div className="flex items-center gap-4">
            <span className="text-stone-500 font-sans text-xs uppercase tracking-[0.2em] md:tracking-[0.3em] shrink-0">Wardrobe membership</span>
            <div className="h-px w-8 bg-stone-400 shrink-0" />
            <span className="text-stone-500 font-sans text-xs uppercase tracking-[0.2em] md:tracking-[0.3em] shrink-0">Toronto</span>
          </div>

          {/* One style throughout; on wider screens it breaks after "wonder", on phones it wraps evenly */}
          <h1
            className={`hero-heading-in font-serif font-black text-stone-900 leading-[1.02] tracking-tight text-balance text-[clamp(2.6rem,12.5vw,4.4rem)] md:text-[clamp(4rem,6.2vw,6rem)] ${headingVisible ? 'is-visible' : ''}`}
            style={{ fontWeight: 900 }}
          >
            {HEADING_LINE1}
            <br className="hidden md:block" /> {HEADING_LINE2}
          </h1>

          <p className="text-stone-700 text-[17px] md:text-xl md:text-stone-600 md:font-light leading-relaxed max-w-xl text-pretty">
            A keynote, a new role, ten days in Milan. Text Style Forage what's coming up, and Roz and her team will have you ready, all year.
          </p>

          <div className="max-w-xl">
            <HeroComposer />
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useEffect, useState } from 'react';
import { HeroComposer } from './TextRoz';
import { ChatPreview } from './ChatPreview';

const HEADING_LINE1 = 'Never wonder';
const HEADING_LINE2 = 'what to wear again.';
const REVEAL_START_DELAY = 0.25;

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
      className="relative overflow-hidden bg-sand-100 min-h-[100svh] flex items-center pt-24 pb-14 md:pt-28 md:pb-20"
      aria-label="Start"
    >
      {/* Soft paper grain so the cream isn't flat */}
      <div aria-hidden className="absolute inset-0 opacity-[0.35] mix-blend-multiply pointer-events-none hero-paper" />

      <div className="relative container mx-auto px-4">
        <div className="grid md:grid-cols-[1.1fr_0.9fr] gap-10 md:gap-16 items-center">
          <div className="space-y-6 md:space-y-8 max-w-xl">
            <div className="flex items-center gap-4">
              <span className="text-stone-500 font-sans text-xs uppercase tracking-[0.2em] md:tracking-[0.3em] shrink-0">Wardrobe membership</span>
              <div className="h-px w-8 bg-stone-400 shrink-0" />
              <span className="text-stone-500 font-sans text-xs uppercase tracking-[0.2em] md:tracking-[0.3em] shrink-0">Toronto</span>
            </div>

            <h1
              className={`hero-heading-in font-serif font-black text-stone-900 leading-[1] tracking-tight text-[clamp(2.4rem,11.2vw,4.2rem)] md:text-[clamp(3.5rem,4.6vw,5.5rem)] ${headingVisible ? 'is-visible' : ''}`}
              style={{ fontWeight: 900 }}
            >
              <span className="hero-reveal-line block">
                <span className="hero-reveal-word" style={{ animationDelay: `${REVEAL_START_DELAY}s` }}>{HEADING_LINE1}</span>
              </span>
              <span className="hero-reveal-line block">
                <span
                  className="hero-reveal-word italic font-medium text-sage-600"
                  style={{ animationDelay: `${REVEAL_START_DELAY + 0.1}s`, fontWeight: 500 }}
                >
                  {HEADING_LINE2}
                </span>
              </span>
            </h1>

            <p className="text-stone-700 text-[17px] md:text-lg md:text-stone-600 md:font-light leading-relaxed max-w-md text-pretty">
              A keynote, a new role, ten days in Milan. Text Style Forage what's coming up, and Roz and her team will have you ready, all year.
            </p>

            <HeroComposer />
          </div>

          <div className="w-full">
            <ChatPreview />
          </div>
        </div>
      </div>
    </section>
  );
};

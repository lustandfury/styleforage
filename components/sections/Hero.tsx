import React, { useEffect, useState } from 'react';
import { HeroTextStart } from './TextRoz';
import { ChatPreview } from './ChatPreview';

const HEADING_LINE1 = 'Always';
const HEADING_LINE2 = 'in season.';
const LINE1_WORDS = HEADING_LINE1.split(' ');
const WORD_STAGGER = 0.08;
const REVEAL_START_DELAY = 0.25;

/**
 * Hero: text-first and mobile-first, and about the outcome (how it works, including the AI,
 * is explained further down in Team). No photography; the dark sage leather texture,
 * the headline and an example conversation carry it. The call to action is texting Roz.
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
      data-nav-theme="dark"
      className="relative overflow-hidden mobile-menu-leather min-h-[100svh] flex items-center pt-24 pb-14 md:pt-28 md:pb-20 scroll-mt-0"
      aria-label="Start"
    >
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-[1.15fr_0.85fr] gap-10 md:gap-16 items-center">
          <div className="space-y-6 md:space-y-8 max-w-xl">
            <div className="flex items-center gap-4">
              <span className="text-sage-300 font-sans text-xs uppercase tracking-[0.3em] shrink-0">Wardrobe membership</span>
              <div className="h-px w-8 bg-sage-600 shrink-0" />
              <span className="text-sage-300 font-sans text-xs uppercase tracking-[0.3em] shrink-0">Toronto</span>
            </div>

            <h1
              className={`hero-heading-in font-serif font-black text-white leading-[0.95] tracking-tight text-[clamp(2.4rem,11vw,3.4rem)] md:text-[clamp(3.2rem,5.2vw,5.6rem)] ${headingVisible ? 'is-visible' : ''}`}
              style={{ fontWeight: 900 }}
            >
              <span className="hero-reveal-line block">
                {LINE1_WORDS.map((word, i) => (
                  <span
                    key={i}
                    className="hero-reveal-word"
                    style={{ animationDelay: `${REVEAL_START_DELAY + i * WORD_STAGGER}s`, marginRight: i < LINE1_WORDS.length - 1 ? '0.25em' : undefined }}
                  >
                    {word}
                  </span>
                ))}
              </span>
              <span className="hero-reveal-line block">
                <span
                  className="hero-reveal-word italic font-medium text-[#FDD245]"
                  style={{ animationDelay: `${REVEAL_START_DELAY + LINE1_WORDS.length * WORD_STAGGER}s`, fontWeight: 500 }}
                >
                  {HEADING_LINE2}
                </span>
              </span>
            </h1>

            <p className="text-sage-100/90 text-base md:text-lg font-light leading-relaxed max-w-md">
              Text Roz what's coming up. She and her team hand-pick what you need and keep you put together, all year.
            </p>

            <HeroTextStart />
          </div>

          <div className="w-full">
            <ChatPreview />
          </div>
        </div>
      </div>
    </section>
  );
};

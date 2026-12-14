import React, { useEffect, useState } from 'react';
import { PickTheApple } from '../illustrations/PickTheApple';
import { HeroComposer } from './TextRoz';
import { OccasionCountdown } from './OccasionCountdown';

const HEADING_LINE1 = 'Never wonder';
const HEADING_LINE2 = 'what to wear again.';

/**
 * Hero: light, text-first and mobile-first, and about the outcome (how it works, including the AI,
 * is explained further down in Team). The call to action is a message box: an example request
 * types itself out, and "Get my first look" opens a text conversation.
 */
export const Hero: React.FC = () => {
  const [headingVisible, setHeadingVisible] = useState(false);
  const [leadOccasion, setLeadOccasion] = useState<string | undefined>();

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

      {/* The brand illustration: a hand reaching up to pick the ripe apple (foraging), rising in from the bottom edge.
          Bold colour fills from the visitor's look, under an ink outline. Wide screens only, where the side is free of the centred text. */}
      <PickTheApple className="hero-hand-in hidden xl:block absolute bottom-0 right-[2%] 2xl:right-[6%] h-[52%] 2xl:h-[62%] max-h-[560px]" />

      <div className="relative container mx-auto px-4">
        <div className="space-y-6 md:space-y-8 max-w-3xl md:mx-auto md:text-center">
          {/* Countdown to the next dress-up moment of the year; that occasion is also the first one the box types */}
          <div className="md:flex md:justify-center">
            <OccasionCountdown onOccasion={(o) => setLeadOccasion(o.phrase)} />
          </div>

          {/* One style throughout; on wider screens it breaks after "wonder", on phones it wraps evenly */}
          <h1
            className={`hero-heading-in font-serif font-black text-stone-900 leading-[1.02] tracking-tight text-balance text-[clamp(2.6rem,12.5vw,4.4rem)] md:text-[clamp(4rem,6.2vw,6rem)] ${headingVisible ? 'is-visible' : ''}`}
            style={{ fontWeight: 900 }}
          >
            {HEADING_LINE1}
            <br className="hidden md:block" /> {HEADING_LINE2}
          </h1>

          <p className="text-stone-700 text-[17px] md:text-xl md:text-stone-600 md:font-light leading-relaxed max-w-xl md:mx-auto text-pretty">
            A keynote, a new role, clothes that don't fit anymore. Text Style Forage what's coming up, and my team and I will have you ready, all year. I do the picking; you keep what you love.
          </p>

          <div className="max-w-xl md:mx-auto md:text-left">
            <HeroComposer leadOccasion={leadOccasion} />
          </div>
        </div>
      </div>
    </section>
  );
};

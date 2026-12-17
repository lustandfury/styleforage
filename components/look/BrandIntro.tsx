import React, { useEffect, useRef } from 'react';

const SEEN_KEY = 'sf-brand-intro-seen';
const ENTER_MS = 1400;
const PAUSE_MS = 1300;
const EXIT_MS = 1300;

/** The brand intro plays once, after the welcome screen on a first visit. Returning visitors skip it. */
export function shouldBrandIntro(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.webdriver) return false;
  try { return !localStorage.getItem(SEEN_KEY); } catch { return false; }
}

function markBrandIntroSeen() {
  try { localStorage.setItem(SEEN_KEY, '1'); } catch { /* the intro may replay on the next visit */ }
}

const embossed: React.CSSProperties = {
  color: '#e8d3a2',
  textShadow: '0 1px 0 rgba(255,255,255,.22), 0 -1px 1px rgba(0,0,0,.75)',
};

/** A business-card style brand card: spins up from the bottom, pauses at centre, spins out to the top */
export const BrandIntro: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const card = useRef<HTMLDivElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    markBrandIntroSeen();
    let pause: number | undefined;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      doneRef.current();
    };

    const enter = el.animate(
      [
        { transform: 'translateY(115vh) rotateY(-540deg)' },
        { transform: 'translateY(0) rotateY(0deg)' },
      ],
      { duration: ENTER_MS, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' },
    );
    enter.onfinish = () => {
      pause = window.setTimeout(() => {
        const exit = el.animate(
          [
            { transform: 'translateY(0) rotateY(0deg)' },
            { transform: 'translateY(-115vh) rotateY(540deg)' },
          ],
          { duration: EXIT_MS, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' },
        );
        exit.onfinish = finish;
      }, PAUSE_MS);
    };

    return () => {
      if (pause !== undefined) window.clearTimeout(pause);
      enter.cancel();
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center" aria-hidden="true"
      style={{ perspective: '1400px', backgroundColor: 'rgba(12,10,9,0.45)' }}>
      <div ref={card} className="relative" style={{ width: 'min(86vw, 420px)', aspectRatio: '1.586', transformStyle: 'preserve-3d' }}>
        {/* Front: embossed brand face */}
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[18px] text-center"
          style={{
            ...embossed,
            backfaceVisibility: 'hidden',
            background: 'linear-gradient(135deg,#1f2b24 0%,#101713 60%,#18221d 100%)',
            border: '1px solid rgba(214,183,122,.35)',
            boxShadow: '0 30px 60px -20px rgba(0,0,0,.6)',
          }}>
          <p className="font-bold uppercase leading-none" style={{ ...embossed, fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(1.75rem,7vw,2.6rem)', letterSpacing: '0.06em' }}>Style Forage</p>
          <p className="mt-3 text-[clamp(0.55rem,2vw,0.72rem)] uppercase" style={{ ...embossed, letterSpacing: '0.22em' }}>Personal wardrobe management</p>
        </div>
        {/* Back: gold pattern */}
        <div className="absolute inset-0 rounded-[18px]"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: 'linear-gradient(135deg,#d6b77a 0%,#a8863f 50%,#e8d3a2 100%)',
            border: '1px solid rgba(214,183,122,.6)',
          }} />
      </div>
    </div>
  );
};

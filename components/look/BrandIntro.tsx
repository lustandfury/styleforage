import React, { useEffect, useRef } from 'react';

const SEEN_KEY = 'sf-brand-intro-seen';
const ENTER_MS = 1000;
const PAUSE_MS = 1400;
const EXIT_MS = 1000;
// Same curve as the site's own fade-in (sf-site-in)
const SITE_EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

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

/** A business-card style brand card: rises from below, pauses at centre, fades out upward */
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
        { opacity: 0, transform: 'translateY(60vh)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: ENTER_MS, easing: SITE_EASE, fill: 'both' },
    );
    enter.onfinish = () => {
      pause = window.setTimeout(() => {
        const exit = el.animate(
          [
            { opacity: 1, transform: 'translateY(0)' },
            { opacity: 0, transform: 'translateY(-60vh)' },
          ],
          { duration: EXIT_MS, easing: SITE_EASE, fill: 'forwards' },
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
    <div className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center" aria-hidden="true"
      style={{ backgroundColor: 'rgba(12,10,9,0.35)' }}>
      <div ref={card} className="relative flex flex-col items-center justify-center rounded-[18px] text-center"
        style={{
          width: 'min(86vw, 420px)',
          aspectRatio: '1.586',
          opacity: 0,
          background: 'linear-gradient(135deg,#1f2b24 0%,#101713 60%,#18221d 100%)',
          border: '1px solid rgba(214,183,122,.35)',
          boxShadow: '0 30px 60px -20px rgba(0,0,0,.6)',
          ...embossed,
        }}>
        <p className="font-bold uppercase leading-none" style={{ ...embossed, fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(1.75rem,7vw,2.6rem)', letterSpacing: '0.06em' }}>Style Forage</p>
        <p className="mt-3 text-[clamp(0.55rem,2vw,0.72rem)] uppercase" style={{ ...embossed, letterSpacing: '0.22em' }}>Personal wardrobe management</p>
      </div>
    </div>
  );
};

import { useEffect, useRef, useState } from 'react';

/**
 * Sample year for an on-camera executive. Each note is the kind of call Roz makes ahead of time;
 * `lead` is how far out she starts the look, `own` and `buy` how the look is built.
 */
export const YEAR = [
  { month: 'Jan', m: 0, day: 22, event: 'Board offsite', lead: '4 weeks out', own: 6, buy: 1, note: 'Three days, smart casual. Packed around one jacket.' },
  { month: 'Mar', m: 2, day: 12, event: 'Keynote, Toronto', lead: '8 weeks out', own: 2, buy: 2, note: 'A colour that reads from the back row and on the livestream.' },
  { month: 'Apr', m: 3, day: 9, event: 'Investor dinner', lead: '3 weeks out', own: 3, buy: 0, note: 'Straight from the office: one change, not a new outfit.' },
  { month: 'Jun', m: 5, day: 16, event: 'Conference week', lead: '6 weeks out', own: 7, buy: 1, note: 'Carry-on only. Five days from eight pieces.' },
  { month: 'Sep', m: 8, day: 24, event: 'Podcast taping', lead: '4 weeks out', own: 2, buy: 1, note: 'Camera-ready from the waist up, no logos, no noise.' },
  { month: 'Nov', m: 10, day: 5, event: 'TV interview', lead: '5 weeks out', own: 3, buy: 0, note: 'Solid colours. Fine stripes flicker on camera.' },
];
export type YearEvent = (typeof YEAR)[number];

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const pieces = (d: YearEvent) =>
  d.buy ? `${d.own} pieces you own, ${d.buy} to buy` : `${d.own} pieces you own, nothing to buy`;

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const q = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!q) return;
    const on = () => setReduced(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** True while the element is on screen (`once` keeps it true after the first sighting). */
export function useInView<T extends Element>(threshold = 0.35, once = true) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setInView(true);
        if (once) io.disconnect();
      } else if (!once) setInView(false);
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, once]);
  return [ref, inView] as const;
}

/**
 * A step counter that runs from 0 to `last` once `running` turns true, waiting `delays(step)` ms between
 * steps. With reduced motion it jumps straight to `last`. `replay` restarts it from 0.
 */
export function useSequence(last: number, running: boolean, delays: (step: number) => number) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const delaysRef = useRef(delays);
  delaysRef.current = delays;

  useEffect(() => {
    if (!running) return;
    if (reduced) {
      setStep(last);
      return;
    }
    if (step >= last) return;
    const t = setTimeout(() => setStep((s) => s + 1), delaysRef.current(step));
    return () => clearTimeout(t);
  }, [running, reduced, step, last, run]);

  const replay = () => {
    setStep(0);
    setRun((r) => r + 1);
  };
  return { step, replay, done: step >= last, reduced };
}

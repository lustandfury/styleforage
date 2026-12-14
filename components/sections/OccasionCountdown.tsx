import React, { useEffect, useState } from 'react';

/**
 * A countdown to the next moment of the year when people typically need to dress up (in the spirit of
 * Nimble & Cross's "Month-end close · Dec 31 · 18 days left"). Generic, seasonal dates only: nothing
 * about a particular visitor. The ring fills from the previous occasion to the next one.
 */

export interface Occasion {
  /** Shown in the countdown, e.g. "Holiday parties" */
  label: string;
  /** How it reads in "Help me get ready for …" */
  phrase: string;
  /** An emoji that evokes it (sensa emoji, MIT: public/images/occasions/LICENSE.txt) */
  emoji: string;
  date: Date;
}

const day = (y: number, m: number, d: number) => new Date(y, m, d);

/** nth weekday of a month (weekday 0 = Sunday), e.g. the 2nd Sunday of May */
function nthWeekday(y: number, m: number, weekday: number, n: number): Date {
  const first = new Date(y, m, 1);
  const offset = (weekday - first.getDay() + 7) % 7;
  return new Date(y, m, 1 + offset + (n - 1) * 7);
}

/** The last Friday before Christmas: peak office-party night */
function lastFridayBeforeChristmas(y: number): Date {
  const d = new Date(y, 11, 24);
  while (d.getDay() !== 5) d.setDate(d.getDate() - 1);
  return d;
}

/** Easter Sunday (Western), anonymous Gregorian algorithm */
function easter(y: number): Date {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const date = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month, date);
}

function occasionsFor(y: number): Occasion[] {
  return [
    { label: "Valentine's Day", phrase: "Valentine's Day", emoji: '/images/occasions/valentines.svg', date: day(y, 1, 14) },
    { label: 'Spring wardrobe switch', phrase: 'spring', emoji: '/images/occasions/spring.svg', date: day(y, 2, 20) },
    { label: 'Easter', phrase: 'Easter brunch', emoji: '/images/occasions/easter.svg', date: easter(y) },
    { label: "Mother's Day", phrase: "Mother's Day", emoji: '/images/occasions/mothers-day.svg', date: nthWeekday(y, 4, 0, 2) },
    { label: 'Wedding season', phrase: 'wedding season', emoji: '/images/occasions/wedding.svg', date: day(y, 5, 1) },
    { label: 'Summer travel', phrase: 'summer travel', emoji: '/images/occasions/travel.svg', date: day(y, 6, 1) },
    { label: 'Back to work', phrase: 'back-to-work season', emoji: '/images/occasions/back-to-work.svg', date: nthWeekday(y, 8, 1, 1) },
    { label: 'Fall wardrobe switch', phrase: 'fall', emoji: '/images/occasions/fall.svg', date: day(y, 8, 22) },
    { label: 'Holiday parties', phrase: 'the holiday parties', emoji: '/images/occasions/holiday.svg', date: lastFridayBeforeChristmas(y) },
    { label: "New Year's Eve", phrase: "New Year's Eve", emoji: '/images/occasions/new-year.svg', date: day(y, 11, 31) },
  ].sort((a, b) => a.date.getTime() - b.date.getTime());
}

const DAY_MS = 86_400_000;
/** How long the ring takes to draw in */
const RING_MS = 1300;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** The next occasion (today counts), the one before it, and how far along we are between them. */
export function upcomingOccasion(now: Date = new Date()) {
  const today = startOfDay(now);
  const all = [...occasionsFor(today.getFullYear() - 1), ...occasionsFor(today.getFullYear()), ...occasionsFor(today.getFullYear() + 1)];
  const index = all.findIndex((o) => o.date.getTime() >= today.getTime());
  const next = all[index];
  const previous = all[index - 1];
  const span = next.date.getTime() - previous.date.getTime();
  const progress = Math.min(1, Math.max(0, (today.getTime() - previous.date.getTime()) / span));
  const daysLeft = Math.round((next.date.getTime() - today.getTime()) / DAY_MS);
  return { next, previous, progress, daysLeft };
}

/**
 * The hero's date meter: a pill like a phone's live update. A progress ring around an emoji for the occasion fills from
 * the last occasion to the next, and the line reads like her nudge ("Holiday parties in 5 days · Dec 18 ·
 * Let's get you ready"). The fill is brand cobalt, matching the button it leads into.
 */
export const OccasionCountdown: React.FC<{ onOccasion?: (o: Occasion) => void }> = ({ onOccasion }) => {
  // Worked out in the visitor's browser (not at build time), so the date is always theirs and current
  const [state, setState] = useState<ReturnType<typeof upcomingOccasion> | null>(null);
  /** The entrance, like a fitness app loading its rings: 0 waiting, 1 ring drawing and days counting, 2 emoji in */
  const [phase, setPhase] = useState(0);
  const [shownDays, setShownDays] = useState<number | null>(null);
  useEffect(() => {
    const s = upcomingOccasion();
    setState(s);
    onOccasion?.(s.next);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setShownDays(s.daysLeft);
      setPhase(2);
      return;
    }
    const timers: number[] = [];
    let raf = 0;
    timers.push(
      window.setTimeout(() => {
        setPhase(1);
        // Count the days down as the ring fills, from the whole stretch since the last occasion
        const from = Math.round((s.next.date.getTime() - s.previous.date.getTime()) / DAY_MS);
        const start = performance.now();
        const tick = (t: number) => {
          const k = Math.min(1, (t - start) / RING_MS);
          setShownDays(Math.round(from - (from - s.daysLeft) * (1 - Math.pow(1 - k, 3))));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }, 350),
    );
    timers.push(window.setTimeout(() => setPhase(2), 350 + RING_MS - 250));
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const r = 20;
  const c = 2 * Math.PI * r;
  const date = state?.next.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const when = !state ? '' : state.daysLeft === 0 ? 'today' : state.daysLeft === 1 ? 'in 1 day' : null;

  // Quiet on purpose (a see-through white pill, ink not colour) so the blue "Get my first look" stays the one thing that pops
  return (
    // Reserve the line's height before the date is known, so nothing jumps
    <div className="min-h-11" aria-live="polite">
      {state && (
        <div className="sf-rise inline-flex items-center gap-2.5 rounded-full bg-white/50 backdrop-blur-sm ring-1 ring-black/[0.05] py-1 pl-1 pr-4 md:pr-5 font-sans text-stone-900">
          <span className="relative w-11 h-11 shrink-0" aria-hidden>
            {/* A light disc behind the emoji, inside the ring */}
            <span className="absolute inset-[4px] rounded-full bg-white/85" />
            <img
              src={state.next.emoji}
              alt=""
              width={24}
              height={24}
              className={`absolute top-[10px] left-[10px] w-6 h-6 ${phase >= 2 ? 'sf-count-pop' : 'opacity-0 scale-50'}`}
            />
            <svg viewBox="0 0 44 44" className="relative w-11 h-11 -rotate-90">
              <circle cx="22" cy="22" r={r} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="2" />
              <circle
                cx="22"
                cy="22"
                r={r}
                fill="none"
                className="stroke-brand transition-[stroke-dashoffset] ease-[cubic-bezier(0.33,1,0.68,1)] motion-reduce:transition-none"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={c}
                strokeDashoffset={c * (1 - (phase >= 1 ? state.progress : 0))}
                style={{ transitionDuration: `${RING_MS}ms` }}
              />
            </svg>
          </span>
          <span className="text-[13px] md:text-sm leading-tight md:leading-snug">
            <span className="font-semibold">
              {state.next.label} {when ?? (
                <>
                  in <span className="tabular-nums">{shownDays ?? state.daysLeft}</span> days
                </>
              )}
            </span>
            {/* Its own line on phones (so it never wraps mid-phrase), inline on wider screens */}
            <span className="block md:inline opacity-60">
              <span className="hidden md:inline"> · </span>
              {date} · Let's get you ready
            </span>
          </span>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';

/**
 * A countdown to the next moment of the year when people typically need to dress up (in the spirit of
 * Nimble & Cross's "Month-end close · Dec 31 · 18 days left"). Generic, seasonal dates only: nothing
 * about a particular visitor. The bar fills from the previous occasion to the next one.
 */

export interface Occasion {
  /** Shown in the countdown, e.g. "Holiday parties" */
  label: string;
  /** How it reads in "Help me get ready for …" */
  phrase: string;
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
    { label: "Valentine's Day", phrase: "Valentine's Day", date: day(y, 1, 14) },
    { label: 'Spring wardrobe switch', phrase: 'spring', date: day(y, 2, 20) },
    { label: 'Easter', phrase: 'Easter brunch', date: easter(y) },
    { label: "Mother's Day", phrase: "Mother's Day", date: nthWeekday(y, 4, 0, 2) },
    { label: 'Wedding season', phrase: 'wedding season', date: day(y, 5, 1) },
    { label: 'Summer travel', phrase: 'summer travel', date: day(y, 6, 1) },
    { label: 'Back to work', phrase: 'back-to-work season', date: nthWeekday(y, 8, 1, 1) },
    { label: 'Fall wardrobe switch', phrase: 'fall', date: day(y, 8, 22) },
    { label: 'Holiday parties', phrase: 'the holiday parties', date: lastFridayBeforeChristmas(y) },
    { label: "New Year's Eve", phrase: "New Year's Eve", date: day(y, 11, 31) },
  ].sort((a, b) => a.date.getTime() - b.date.getTime());
}

const DAY_MS = 86_400_000;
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

const TICKS = 24;

export const OccasionCountdown: React.FC<{ onOccasion?: (o: Occasion) => void }> = ({ onOccasion }) => {
  // Worked out in the visitor's browser (not at build time), so the date is always theirs and current
  const [state, setState] = useState<ReturnType<typeof upcomingOccasion> | null>(null);
  useEffect(() => {
    const s = upcomingOccasion();
    setState(s);
    onOccasion?.(s.next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dateLabel = state?.next.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  const left = !state ? '' : state.daysLeft === 0 ? 'Today' : state.daysLeft === 1 ? '1 day left' : `${state.daysLeft} days left`;

  // Ticks up to today are filled; the rest wait. Drawn in the text colour (not greys), so it reads on every look.
  const filled = state ? Math.round(state.progress * TICKS) : -1;

  return (
    <div className="max-w-xl font-sans text-stone-900" aria-live="polite">
      {/* Reserve the line's height before the date is known, so nothing jumps */}
      <p className="flex items-baseline justify-between gap-4 text-xs uppercase tracking-[0.18em] md:tracking-[0.2em] min-h-[1.25em]">
        {state && (
          <>
            <span className="truncate">
              <span className="font-semibold">{state.next.label}</span>
              <span className="opacity-70"> · {dateLabel}</span>
            </span>
            <span className="shrink-0 font-semibold">
              {state.daysLeft > 1 ? (
                <>
                  <span className="text-sm md:text-base tabular-nums tracking-normal">{state.daysLeft}</span> days left
                </>
              ) : (
                left
              )}
            </span>
          </>
        )}
      </p>

      {/* The meter: ticks since the last occasion with a bar filling up to today, and the date marked in the accent */}
      <div className="relative mt-3 h-5" aria-hidden>
        <div className="absolute inset-x-0 top-0 h-3 flex justify-between">
          {Array.from({ length: TICKS + 1 }, (_, i) =>
            i === TICKS ? (
              <span key={i} className="block w-[3px] h-5 -mt-1 rounded-full bg-sage-500" />
            ) : (
              <span
                key={i}
                className={`block w-px h-2 mt-1 bg-current transition-opacity duration-300 motion-reduce:transition-none ${i <= filled ? 'opacity-60' : 'opacity-20'}`}
                style={{ transitionDelay: state ? `${i * 25}ms` : undefined }}
              />
            )
          )}
        </div>
        {/* Track and fill */}
        <div className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-current opacity-15" />
        <div
          className="absolute left-0 bottom-0 h-[3px] rounded-full bg-current transition-[width] duration-1000 ease-out motion-reduce:transition-none"
          style={{ width: state ? `${state.progress * 100}%` : '0%' }}
        />
        {/* Today */}
        {state && state.progress < 1 && (
          <span
            className="absolute bottom-[-3.5px] w-2.5 h-2.5 rounded-full bg-sage-500 -translate-x-1/2 ring-2 ring-sand-100 transition-[left] duration-1000 ease-out motion-reduce:transition-none"
            style={{ left: `${state.progress * 100}%` }}
          />
        )}
      </div>
    </div>
  );
};

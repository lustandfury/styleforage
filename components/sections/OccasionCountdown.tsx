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

type CountdownState = ReturnType<typeof upcomingOccasion>;

/**
 * Three alternative meter designs, to compare on the live site with ?meter=1, ?meter=2 or ?meter=3
 * (no parameter keeps the current tick meter). Remove the losers once one is chosen.
 */

/** 1 · Day dots: one dot per day to go (per week when it's far off), today filled, the date in the accent */
const DayDots: React.FC<{ s: CountdownState; dateLabel?: string; left: string }> = ({ s, dateLabel, left }) => {
  const weeks = s.daysLeft > 21;
  const slots = weeks ? Math.ceil(s.daysLeft / 7) : s.daysLeft;
  return (
    <div className="max-w-xl font-sans text-stone-900">
      <p className="text-xs uppercase tracking-[0.18em] md:tracking-[0.2em]">
        <span className="font-semibold">{s.next.label}</span>
        <span className="opacity-70"> · {left}</span>
      </p>
      <div className="mt-3 flex items-start gap-1.5 md:gap-2" aria-hidden>
        {Array.from({ length: slots + 1 }, (_, i) => {
          const today = i === 0;
          const end = i === slots;
          return (
            <span key={i} className="flex flex-col items-center gap-1.5">
              <span
                className={`sf-rise block rounded-full ${
                  end ? 'w-3.5 h-3.5 bg-sage-500' : today ? 'w-3.5 h-3.5 bg-current' : 'w-3.5 h-3.5 border-[1.5px] border-current opacity-35'
                }`}
                style={{ animationDelay: `${0.1 + i * 0.05}s` }}
              />
              {(today || end) && (
                <span className="text-[10px] uppercase tracking-[0.14em] whitespace-nowrap opacity-70">{today ? 'Today' : dateLabel}</span>
              )}
            </span>
          );
        })}
        {weeks && <span className="self-start mt-0.5 ml-1 text-[10px] uppercase tracking-[0.14em] opacity-60">each dot = a week</span>}
      </div>
    </div>
  );
};

/** 2 · Big number: an editorial countdown in the look's headline font, with a slim line filling to the date */
const BigNumber: React.FC<{ s: CountdownState; dateLabel?: string }> = ({ s, dateLabel }) => (
  <div className="max-w-xl font-sans text-stone-900">
    <div className="flex items-end gap-3 md:gap-4">
      <span className="font-serif text-6xl md:text-7xl leading-[0.8] tabular-nums">{s.daysLeft === 0 ? '0' : s.daysLeft}</span>
      <span className="pb-0.5 text-xs uppercase tracking-[0.18em] md:tracking-[0.2em] leading-relaxed">
        <span className="block opacity-70">{s.daysLeft === 1 ? 'day until' : s.daysLeft === 0 ? 'days: it’s today' : 'days until'}</span>
        <span className="block font-semibold">
          {s.next.label} · {dateLabel}
        </span>
      </span>
    </div>
    <div className="relative mt-4 h-[2px]" aria-hidden>
      <div className="absolute inset-0 bg-current opacity-15" />
      <div
        className="absolute left-0 inset-y-0 bg-sage-500 transition-[width] duration-1000 ease-out motion-reduce:transition-none"
        style={{ width: `${s.progress * 100}%` }}
      />
    </div>
  </div>
);

/**
 * 3 · Live pill: a compact chip with a progress ring around the days left, like a phone's live activity.
 * Three treatments to compare: ?meter=3 (glass: white chip, accent ring), ?meter=3b (ink: dark chip,
 * white ring, a live dot), ?meter=3c (Roz: the ring goes round her photo, and the line reads like her text).
 */
type PillTone = 'glass' | 'ink' | 'roz';
const LivePill: React.FC<{ s: CountdownState; dateLabel?: string; left: string; tone?: PillTone }> = ({ s, dateLabel, left, tone = 'glass' }) => {
  const r = 17;
  const c = 2 * Math.PI * r;
  const date = dateLabel ? dateLabel.charAt(0) + dateLabel.slice(1).toLowerCase() : '';
  const ink = tone === 'ink';
  const chip = ink
    ? 'bg-stone-900 text-white border-white/10 shadow-[0_10px_28px_-14px_rgba(0,0,0,0.6)]'
    : 'bg-white/75 backdrop-blur text-stone-900 border-black/[0.08] shadow-[0_6px_20px_-12px_rgba(0,0,0,0.3)]';
  return (
    <div className={`inline-flex items-center gap-3 rounded-full border pl-1.5 pr-5 py-1.5 font-sans ${chip}`}>
      <span className="relative w-10 h-10 shrink-0" aria-hidden>
        {tone === 'roz' && (
          <img src="/images/roz-avatar.jpg" alt="" width={32} height={32} className="absolute inset-1 w-8 h-8 rounded-full object-cover" />
        )}
        <svg viewBox="0 0 40 40" className="relative w-10 h-10 -rotate-90">
          <circle cx="20" cy="20" r={r} fill="none" stroke="currentColor" strokeOpacity={ink ? 0.2 : 0.12} strokeWidth="3" />
          <circle
            cx="20"
            cy="20"
            r={r}
            fill="none"
            className={`${ink ? 'stroke-white' : 'stroke-sage-500'} transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none`}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - s.progress)}
          />
        </svg>
        {tone !== 'roz' && (
          <span className="absolute inset-0 flex items-center justify-center text-[15px] font-semibold tabular-nums">{s.daysLeft}</span>
        )}
      </span>
      {tone === 'roz' ? (
        <span className="leading-tight">
          <span className="block text-[15px] font-semibold">
            {s.next.label} in {s.daysLeft === 0 ? 'today' : s.daysLeft === 1 ? '1 day' : `${s.daysLeft} days`}
          </span>
          <span className="block text-[13px] opacity-70">{date} · Let's get you ready</span>
        </span>
      ) : (
        <span className="leading-tight">
          <span className="flex items-center gap-2 text-[15px] font-semibold">
            {s.next.label}
            {ink && (
              <span className="relative flex w-2 h-2" aria-hidden>
                <span className="absolute inset-0 rounded-full bg-[#34C759] opacity-60 animate-ping motion-reduce:animate-none" />
                <span className="relative w-2 h-2 rounded-full bg-[#34C759]" />
              </span>
            )}
          </span>
          <span className="block text-[13px] opacity-70">
            {date} · {left}
          </span>
        </span>
      )}
    </div>
  );
};

export const OccasionCountdown: React.FC<{ onOccasion?: (o: Occasion) => void }> = ({ onOccasion }) => {
  // Worked out in the visitor's browser (not at build time), so the date is always theirs and current
  const [state, setState] = useState<ReturnType<typeof upcomingOccasion> | null>(null);
  const [variant, setVariant] = useState<string | null>(null);
  useEffect(() => {
    const s = upcomingOccasion();
    setState(s);
    setVariant(new URLSearchParams(window.location.search).get('meter'));
    onOccasion?.(s.next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dateLabel = state?.next.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  const left = !state ? '' : state.daysLeft === 0 ? 'Today' : state.daysLeft === 1 ? '1 day left' : `${state.daysLeft} days left`;

  // Ticks up to today are filled; the rest wait. Drawn in the text colour (not greys), so it reads on every look.
  const filled = state ? Math.round(state.progress * TICKS) : -1;

  if (state && variant === '1') return <DayDots s={state} dateLabel={dateLabel} left={left} />;
  if (state && variant === '2') return <BigNumber s={state} dateLabel={dateLabel} />;
  if (state && variant === '3') return <LivePill s={state} dateLabel={dateLabel} left={left} />;
  if (state && variant === '3b') return <LivePill s={state} dateLabel={dateLabel} left={left} tone="ink" />;
  if (state && variant === '3c') return <LivePill s={state} dateLabel={dateLabel} left={left} tone="roz" />;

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

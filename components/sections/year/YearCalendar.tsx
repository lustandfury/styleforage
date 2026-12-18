import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { MONTHS, YEAR, useInView, useReducedMotion } from './yearData';
import { YearHeading, Replay } from './YearHeading';
import './year.css';

const TICKS = [450, 950, 1450]; // when each checklist line ticks, ms after a date opens
const TYPE_START = 1700;
const TYPE_MS = 24; // per character
const HOLD = 2600; // after the note is written

const dwell = (note: string) => TYPE_START + note.length * TYPE_MS + HOLD;

/**
 * Variant 3, "Calendar": the whole year as twelve months, with the dates marked. It steps through them
 * on its own while on screen: each opens in the panel, the prep ticks off, and Roz's call is written in.
 * Tap any date to read it; that stops the tour (Replay starts it again).
 */
export const YearCalendar: React.FC = () => {
  const [ref, inView] = useInView<HTMLDivElement>(0.35, false);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [touring, setTouring] = useState(true);
  const [ticks, setTicks] = useState(0);
  const [chars, setChars] = useState(0);
  const d = YEAR[active];
  const animate = touring && !reduced;

  // Play the open date: ticks, then the note written in, then move on
  useEffect(() => {
    if (!animate) {
      setTicks(3);
      setChars(d.note.length);
      return;
    }
    if (!inView) return;
    setTicks(0);
    setChars(0);
    const timers = TICKS.map((ms, i) => setTimeout(() => setTicks(i + 1), ms));
    let typing: ReturnType<typeof setInterval> | undefined;
    timers.push(setTimeout(() => {
      typing = setInterval(() => setChars((c) => (c >= d.note.length ? c : c + 1)), TYPE_MS);
    }, TYPE_START));
    timers.push(setTimeout(() => setActive((a) => (a + 1) % YEAR.length), dwell(d.note)));
    return () => {
      timers.forEach(clearTimeout);
      if (typing) clearInterval(typing);
    };
  }, [active, animate, inView, d.note]);

  const pick = (i: number) => {
    setTouring(false);
    setActive(i);
  };
  const replay = () => {
    setActive(0);
    setTouring(true);
  };

  const checklist = [
    `Roz started ${d.lead}`,
    `Started with what you own: ${d.own} pieces`,
    d.buy ? `Sourced the rest: ${d.buy} to buy, approved by text` : 'Nothing to buy',
  ];
  const typing = animate && chars < d.note.length;

  return (
    <section className="bg-sand-200 py-16 md:py-24 border-t border-stone-100" aria-labelledby="year-calendar-title">
      <div ref={ref} className="container mx-auto max-w-[1400px] px-4 md:grid md:grid-cols-2 md:gap-12 lg:gap-20 md:items-end">
        <div>
          <YearHeading id="year-calendar-title" />
          <div className="mt-10 grid grid-cols-4 gap-2" role="group" aria-label="A sample year">
            {MONTHS.map((m, mi) => {
              const ei = YEAR.findIndex((e) => e.m === mi);
              if (ei < 0) {
                return (
                  <div key={m} className="rounded-xl border border-stone-200/70 p-2.5 md:p-3 min-h-[68px] md:min-h-[84px]" aria-hidden>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-stone-400">{m}</p>
                  </div>
                );
              }
              const on = ei === active;
              const e = YEAR[ei];
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => pick(ei)}
                  aria-pressed={on}
                  className={`relative overflow-hidden text-left rounded-xl border p-2.5 md:p-3 min-h-[68px] md:min-h-[84px] transition-[background-color,border-color,box-shadow] duration-500 ${
                    on ? 'border-sage-500 bg-white shadow-[0_14px_30px_-22px_rgba(28,25,23,0.5)]' : 'border-stone-200 bg-white hover:border-stone-400'
                  }`}
                >
                  <p className={`text-[11px] uppercase tracking-[0.14em] ${on ? 'text-sage-700 font-semibold' : 'text-stone-700'}`}>{m} {e.day}</p>
                  <p className="mt-1.5 text-[12px] md:text-[13px] leading-tight font-medium text-stone-900">{e.event}</p>
                  {on && animate && inView && (
                    <span
                      key={`${active}-${touring}`}
                      className="year-fill absolute left-0 bottom-0 h-[2px] w-full bg-sage-500"
                      style={{ '--year-dwell': `${dwell(e.note)}ms` } as React.CSSProperties}
                      aria-hidden
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* The open date */}
        <div className="mt-6 md:mt-0">
          <article key={active} className="rounded-3xl border border-stone-200 bg-white p-6 md:p-8 shadow-[0_18px_40px_-32px_rgba(28,25,23,0.35)] animate-fade-in" aria-live="off">
            <div className="flex items-start gap-4">
              <div className="w-14 shrink-0 rounded-xl bg-sage-50 text-center py-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">{d.month}</p>
                <p className="font-serif text-[1.75rem] font-semibold leading-none text-stone-900 mt-1">{d.day}</p>
              </div>
              <div>
                <p className="text-[12px] uppercase tracking-[0.16em] text-stone-500">Coming up</p>
                <h3 className="mt-1 font-serif text-[1.75rem] md:text-[2rem] font-semibold leading-tight text-stone-900">{d.event}</h3>
              </div>
            </div>

            <ul className="mt-6 space-y-2.5">
              {checklist.map((line, i) => (
                <li key={line} className={`flex items-center gap-2.5 text-[14px] transition-colors duration-300 ${ticks > i ? 'text-stone-800' : 'text-stone-400'}`}>
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors duration-300 ${
                      ticks > i ? 'border-sage-500 bg-sage-500 text-white' : 'border-stone-300'
                    }`}
                    aria-hidden
                  >
                    <Check className={`h-3 w-3 transition-transform duration-300 ${ticks > i ? 'scale-100' : 'scale-0'}`} strokeWidth={3} />
                  </span>
                  {line}
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-stone-200 pt-5">
              <p className="text-[12px] uppercase tracking-[0.16em] text-stone-500">Roz’s call</p>
              {/* The whole note holds the space; the written part sits on top of it */}
              <p className="relative mt-2 font-serif text-[1.35rem] md:text-[1.5rem] leading-snug text-stone-900">
                <span className="invisible" aria-hidden>{d.note}</span>
                <span className={`absolute inset-0 ${typing && chars > 0 ? 'year-caret' : ''}`} aria-hidden={typing}>
                  {d.note.slice(0, chars)}
                </span>
                {typing && <span className="sr-only">{d.note}</span>}
              </p>
            </div>
          </article>
          <Replay onClick={replay} show={!touring} className="mt-4" />
        </div>
      </div>
    </section>
  );
};

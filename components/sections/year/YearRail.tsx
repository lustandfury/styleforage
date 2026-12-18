import React from 'react';
import { Check } from 'lucide-react';
import { MONTHS, YEAR, useInView, useSequence } from './yearData';
import { YearHeading, Replay } from './YearHeading';
import './year.css';

type State = 'pending' | 'active' | 'done';

/**
 * Variant 2, "Year rail": a line sweeps through the year. As it reaches each date, the card below wakes
 * (Roz planning), then settles with the look and how far out she started. Horizontal from tablet up,
 * a vertical rail down the left on a phone.
 */
export const YearRail: React.FC = () => {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const { step, replay, done } = useSequence(YEAR.length * 2, inView, (s) => (s === 0 ? 300 : s % 2 ? 1100 : 650));

  const state = (i: number): State => (step >= 2 * i + 2 ? 'done' : step >= 2 * i + 1 ? 'active' : 'pending');
  const current = Math.min(YEAR.length - 1, Math.floor((step - 1) / 2));
  // How far the year has run: to the middle of the current date's month, then to December once all are done
  const yearFill = step === 0 ? 0 : done ? 1 : (YEAR[current].m + 0.5) / 12;
  const listFill = step === 0 ? 0 : done ? 1 : (current + 0.5) / YEAR.length;

  return (
    <section className="bg-sand-200 py-16 md:py-24 border-t border-stone-100" aria-labelledby="year-rail-title">
      <div className="container mx-auto max-w-[1400px] px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <YearHeading id="year-rail-title" />
          <Replay onClick={replay} show={done} />
        </div>

        <div ref={ref} className="mt-10 md:mt-14">
          {/* The year, tablet up */}
          <div className="relative hidden md:block" aria-hidden>
            <div className="relative h-[3px] rounded-full bg-stone-200">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-sage-500 transition-[width] duration-[900ms] ease-[cubic-bezier(.4,0,.2,1)]"
                style={{ width: `${yearFill * 100}%` }}
              />
              {YEAR.map((d, i) => {
                const s = state(i);
                return (
                  <span
                    key={d.month}
                    className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 transition-colors duration-500 ${
                      s === 'pending' ? 'border-stone-300 bg-sand-200' : 'border-sage-500 bg-sage-500'
                    } ${s === 'active' ? 'year-ping' : ''}`}
                    style={{ left: `${((d.m + 0.5) / 12) * 100}%` }}
                  />
                );
              })}
            </div>
            <div className="mt-3 grid grid-cols-12 text-center text-[11px] uppercase tracking-[0.14em] text-stone-400">
              {MONTHS.map((m) => (
                <span key={m} className={YEAR.some((d) => d.month === m) ? 'text-stone-700 font-semibold' : ''}>{m}</span>
              ))}
            </div>
          </div>

          <ol className="relative mt-0 md:mt-10 grid gap-3 pl-7 md:pl-0 md:grid-cols-3 md:gap-4 lg:grid-cols-6" aria-label="A sample year">
            {/* The year, on a phone: a rail down the left */}
            <span className="md:hidden absolute left-[7px] top-2 bottom-2 w-[3px] rounded-full bg-stone-200" aria-hidden>
              <span
                className="absolute inset-x-0 top-0 rounded-full bg-sage-500 transition-[height] duration-[900ms] ease-[cubic-bezier(.4,0,.2,1)]"
                style={{ height: `${listFill * 100}%` }}
              />
            </span>
            {YEAR.map((d, i) => {
              const s = state(i);
              return (
                <li
                  key={d.month}
                  className={`relative flex flex-col rounded-2xl border p-5 transition-[background-color,border-color,box-shadow,opacity] duration-500 ${
                    s === 'pending'
                      ? 'border-dashed border-stone-300 bg-transparent opacity-70'
                      : s === 'active'
                        ? 'border-sage-500 bg-white shadow-[0_18px_40px_-28px_rgba(28,25,23,0.45)]'
                        : 'border-stone-200 bg-white'
                  }`}
                >
                  <span
                    className={`md:hidden absolute -left-[27px] top-6 h-3 w-3 rounded-full border-2 transition-colors duration-500 ${
                      s === 'pending' ? 'border-stone-300 bg-sand-200' : 'border-sage-500 bg-sage-500'
                    }`}
                    aria-hidden
                  />
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-serif text-[2rem] font-semibold leading-none text-stone-900">{d.month}</p>
                    <span className="text-[12px] text-stone-500">{d.day}</span>
                  </div>
                  <p className="mt-5 text-[15px] font-semibold text-stone-900">{d.event}</p>
                  <div className="grid mt-2">
                    <div className={`[grid-area:1/1] space-y-2 pt-1 text-stone-900 transition-opacity duration-300 ${s === 'done' ? 'opacity-0' : 'opacity-100'}`} aria-hidden>
                      <span className={`year-skeleton w-[90%] ${s === 'pending' ? '[animation:none]' : ''}`} />
                      <span className={`year-skeleton w-[70%] ${s === 'pending' ? '[animation:none]' : ''}`} />
                      <span className={`year-skeleton w-[40%] ${s === 'pending' ? '[animation:none]' : ''}`} />
                    </div>
                    <p className={`[grid-area:1/1] text-[14px] leading-[1.5] text-stone-600 transition-opacity duration-500 ${s === 'done' ? 'opacity-100' : 'opacity-0'}`}>
                      {d.note}
                    </p>
                  </div>
                  <p className="mt-auto pt-4 h-8 text-[12px] font-medium">
                    {s === 'active' && (
                      <span className="inline-flex items-center gap-2 text-stone-500">Planning <span className="year-dots"><i /><i /><i /></span></span>
                    )}
                    {s === 'done' && (
                      <span className="inline-flex items-center gap-1.5 text-sage-700"><Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden /> Planned {d.lead}</span>
                    )}
                    {s === 'pending' && <span className="text-stone-400">Coming up</span>}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};

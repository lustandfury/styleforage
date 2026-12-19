import React from 'react';
import { Check } from 'lucide-react';
import { YEAR, pieces, useInView, useSequence } from './yearData';
import { YearHeading, Replay } from './YearHeading';
import './year.css';

/**
 * "The membership, in practice" (section 05, right before Pricing): a sample year whose dates arrive one
 * by one, like texts in the thread. Each lands with Roz
 * planning (typing dots, placeholder lines), then resolves into the call she made and how far out.
 * Rows keep their height throughout, so nothing on the page jumps.
 */
export const YearIncoming: React.FC = () => {
  const [ref, inView] = useInView<HTMLOListElement>(0.3);
  // Step 2i+1: date i arrives and Roz is planning. Step 2i+2: the look is ready.
  const { step, replay, done, reduced } = useSequence(YEAR.length * 2, inView, (s) => (s === 0 ? 250 : s % 2 ? 1150 : 380));

  return (
    <section id="year" className="bg-sand-200 py-16 md:py-24 scroll-mt-24 border-t border-stone-100" aria-labelledby="year-incoming-title">
      <div className="container mx-auto max-w-[1400px] px-4 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 lg:gap-20">
        <YearHeading id="year-incoming-title" className="md:sticky md:top-28 md:self-start">
          <div className="mt-6 hidden md:block"><Replay onClick={replay} show={done && !reduced} /></div>
        </YearHeading>

        <ol ref={ref} className="mt-10 md:mt-0 space-y-3" aria-label="A sample year">
          {YEAR.map((d, i) => {
            const arrived = step >= 2 * i + 1;
            const ready = step >= 2 * i + 2;
            return (
              <li
                key={d.month}
                className={`flex gap-4 md:gap-5 rounded-2xl border border-stone-200 bg-white p-4 md:p-5 transition-[opacity,transform] duration-500 ease-out ${
                  arrived ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                }`}
              >
                <div className={`w-12 md:w-14 shrink-0 self-start rounded-xl text-center py-2 transition-colors duration-500 ${ready ? 'bg-sage-50' : 'bg-stone-100'}`}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">{d.month}</p>
                  <p className="font-serif text-2xl font-semibold leading-none text-stone-900 mt-1">{d.day}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <p className="text-[15px] font-semibold text-stone-900">{d.event}</p>
                    <span className="grid text-[12px] font-medium" aria-hidden={!ready}>
                      <span className={`[grid-area:1/1] inline-flex items-center gap-2 text-stone-500 transition-opacity duration-300 ${ready ? 'opacity-0' : 'opacity-100'}`}>
                        Roz is planning <span className="year-dots"><i /><i /><i /></span>
                      </span>
                      <span className={`[grid-area:1/1] inline-flex items-center gap-1.5 text-sage-700 transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}>
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden /> Planned {d.lead}
                      </span>
                    </span>
                  </div>
                  {/* Placeholder and answer share one cell, so the row never changes height */}
                  <div className="grid mt-2">
                    <div className={`[grid-area:1/1] space-y-2 pt-1 text-stone-900 transition-opacity duration-300 ${ready ? 'opacity-0' : 'opacity-100'}`} aria-hidden>
                      <span className="year-skeleton w-[85%]" />
                      <span className="year-skeleton w-[55%]" />
                    </div>
                    <div className={`[grid-area:1/1] transition-opacity duration-500 delay-100 ${ready ? 'opacity-100' : 'opacity-0'}`}>
                      <p className="text-[14px] leading-[1.5] text-stone-600">{d.note}</p>
                      <p className="mt-1 text-[12px] text-stone-500">{pieces(d)}</p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-5 md:hidden"><Replay onClick={replay} show={done && !reduced} /></div>
      </div>
    </section>
  );
};

import React, { useEffect, useState } from 'react';
import { useReducedMotion } from '../sections/year/yearData';

/**
 * The Forager / Planner / Concierge row in /d's Roz section. Under each job, a small live status line changes
 * every few seconds: a quiet hint that the crew is AI, always at work, without saying so loudly.
 */

const CREW = [
  { role: 'Forager', job: 'Sources pieces', live: ['Checking 14 stores in your sizes', 'Found a navy knit, in stock', 'Watching two pieces for restock'] },
  { role: 'Planner', job: 'Keeps your calendar', live: ['Flagged the gala, 3 weeks out', 'Added Lisbon to March', 'Reminder set for the board meeting'] },
  { role: 'Concierge', job: 'Orders and tailoring', live: ['Tailor pickup, Tuesday', 'Return sent for the loafers', 'Order arriving Thursday'] },
] as const;

const roleType = 'font-serif text-[1.25rem] font-semibold text-stone-900';
const jobType = 'mt-1 text-[13px] leading-snug text-stone-600';

const CSS = `
@keyframes crew-breathe { 0%,100% { opacity:.35; transform:scale(1) } 50% { opacity:1; transform:scale(1.35) } }
@keyframes crew-in { from { opacity:0; transform:translateY(3px) } to { opacity:1; transform:none } }
.crew-breathe { animation: crew-breathe 2.8s ease-in-out infinite }
.crew-in { animation: crew-in .45s ease-out both }
@media (prefers-reduced-motion: reduce) { .crew-breathe, .crew-in { animation: none } }
`;
const Styles = () => <style>{CSS}</style>;

export const RozCrew: React.FC = () => {
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const t = window.setInterval(() => setTick((n) => n + 1), 3200);
    return () => window.clearInterval(t);
  }, [reduced]);
  return (
    <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-stone-300 pt-6">
      <Styles />
      {CREW.map(({ role, job, live }, i) => {
        const line = live[(tick + i) % live.length];
        return (
          <div key={role} className="flex flex-col">
            <dt className={roleType}>{role}</dt>
            <dd className={jobType}>{job}</dd>
            <dd className="mt-auto flex pt-3 min-h-[2.5em] items-start gap-1.5 text-[11.5px] leading-snug text-stone-500" aria-hidden>
              <span className="relative mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#b58a3a]">
                <span className="crew-breathe absolute inset-0 rounded-full bg-[#b58a3a]" />
              </span>
              <span key={line} className="crew-in italic">{line}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
};

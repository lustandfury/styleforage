import React, { useEffect, useState } from 'react';
import { CalendarDays, ConciergeBell, Sprout } from 'lucide-react';
import { useReducedMotion } from '../sections/year/yearData';

/**
 * Treatments for the Forager / Planner / Concierge row in /d's Roz section, to choose between: each hints that
 * the crew is AI without saying it loudly. Pick on the page with ?roz=a|b|c|d (no parameter: the plain row).
 * Copy and names stay as they are. Delete the losers once one is chosen.
 */

export const CREW = [
  { role: 'Forager', job: 'Sources pieces', Icon: Sprout, live: ['Checking 14 stores in your sizes', 'Found a navy knit, in stock', 'Watching two pieces for restock'] },
  { role: 'Planner', job: 'Keeps your calendar', Icon: CalendarDays, live: ['Flagged the gala, 3 weeks out', 'Added Lisbon to March', 'Reminder set for the board meeting'] },
  { role: 'Concierge', job: 'Orders and tailoring', Icon: ConciergeBell, live: ['Tailor pickup, Tuesday', 'Return sent for the loafers', 'Order arriving Thursday'] },
] as const;

const roleType = 'font-serif text-[1.25rem] font-semibold text-stone-900';
const jobType = 'mt-1 text-[13px] leading-snug text-stone-600';

const CSS = `
@keyframes crew-breathe { 0%,100% { opacity:.35; transform:scale(1) } 50% { opacity:1; transform:scale(1.35) } }
@keyframes crew-travel { 0% { left:0%; opacity:0 } 8% { opacity:1 } 92% { opacity:1 } 100% { left:100%; opacity:0 } }
@keyframes crew-sheen { 0% { transform:translateX(-120%) skewX(-18deg) } 60%,100% { transform:translateX(320%) skewX(-18deg) } }
@keyframes crew-in { from { opacity:0; transform:translateY(3px) } to { opacity:1; transform:none } }
.crew-breathe { animation: crew-breathe 2.8s ease-in-out infinite }
.crew-travel { animation: crew-travel 4.5s cubic-bezier(.45,0,.25,1) infinite }
.crew-sheen { animation: crew-sheen 5s ease-in-out infinite }
.crew-in { animation: crew-in .45s ease-out both }
@media (prefers-reduced-motion: reduce) { .crew-breathe, .crew-travel, .crew-sheen, .crew-in { animation: none } }
`;
const Styles = () => <style>{CSS}</style>;

/** The row as it is today. */
export const CrewPlain: React.FC = () => (
  <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-stone-300 pt-6">
    {CREW.map(({ role, job }) => (
      <div key={role}>
        <dt className={roleType}>{role}</dt>
        <dd className={jobType}>{job}</dd>
      </div>
    ))}
  </dl>
);

/** A · Glyphs: a platinum token per role with a small, slowly breathing "on" light. */
export const CrewGlyphs: React.FC = () => (
  <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-stone-300 pt-6">
    <Styles />
    {CREW.map(({ role, job, Icon }, i) => (
      <div key={role}>
        <span className="relative mb-3 grid h-11 w-11 place-items-center rounded-full border border-stone-200 bg-gradient-to-br from-white to-[#e6e9ed] shadow-[inset_0_1px_0_white,0_6px_14px_-8px_rgba(28,25,23,0.35)]">
          <Icon size={19} strokeWidth={1.5} className="text-stone-700" aria-hidden />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#b58a3a]" aria-hidden>
            <span className="crew-breathe absolute inset-0 rounded-full bg-[#b58a3a]" style={{ animationDelay: `${i * 0.9}s` }} />
          </span>
        </span>
        <dt className={roleType}>{role}</dt>
        <dd className={jobType}>{job}</dd>
      </div>
    ))}
  </dl>
);

/** B · Working quietly: under each job, a small live status line that changes every few seconds. */
export const CrewStatus: React.FC = () => {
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

/** C · Connected: the rule above the row becomes a thin line linking the three, with a glint of light running along it. */
export const CrewThread: React.FC = () => (
  <div className="mt-8">
    <Styles />
    <div className="relative h-px bg-gradient-to-r from-stone-300 via-[#c9ab72] to-stone-300" aria-hidden>
      <span className="crew-travel absolute -top-[2px] h-[5px] w-10 -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-[#d9b56a] to-transparent blur-[1px]" />
    </div>
    <dl className="grid grid-cols-3 gap-4">
      {CREW.map(({ role, job }) => (
        <div key={role} className="relative pt-6">
          <span className="absolute -top-[4px] left-0 h-[9px] w-[9px] rounded-full border border-[#b58a3a] bg-white" aria-hidden />
          <dt className={roleType}>{role}</dt>
          <dd className={jobType}>{job}</dd>
        </div>
      ))}
    </dl>
  </div>
);

/** D · Platinum tiles: each role on a small engraved tile, like the retainer card, with a slow sheen. */
export const CrewTiles: React.FC = () => (
  <dl className="mt-8 grid grid-cols-3 gap-2.5 sm:gap-3">
    <Styles />
    {CREW.map(({ role, job }, i) => (
      <div
        key={role}
        className="relative overflow-hidden rounded-2xl border border-stone-200 bg-gradient-to-br from-white via-[#f3f4f6] to-[#e4e7eb] p-3.5 shadow-[inset_0_1px_0_white,0_12px_24px_-18px_rgba(28,25,23,0.45)] sm:p-4"
      >
        <span
          className="crew-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent"
          style={{ animationDelay: `${i * 0.35}s` }}
          aria-hidden
        />
        <span className="relative flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7228]">
          <span>Nº 0{i + 1}</span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#b58a3a]" aria-hidden />
        </span>
        <dt className={`relative mt-5 ${roleType} text-[1.1rem] sm:text-[1.25rem]`}>{role}</dt>
        <dd className={`relative ${jobType}`}>{job}</dd>
      </div>
    ))}
  </dl>
);

export const CREW_OPTIONS = { a: CrewGlyphs, b: CrewStatus, c: CrewThread, d: CrewTiles } as const;
export type CrewOption = keyof typeof CREW_OPTIONS;
export const CREW_LABELS: Record<CrewOption | 'now', string> = { now: 'Now', a: 'A · Glyphs', b: 'B · Status', c: 'C · Thread', d: 'D · Tiles' };

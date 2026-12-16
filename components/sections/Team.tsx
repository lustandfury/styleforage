import React from 'react';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { EditorialSectionLabel } from '../EditorialSectionLabel';

interface Member {
  name: string;
  role: string;
  description: string;
  status: { label: string; state: 'live' | 'queued' | 'done' };
  lead?: boolean;
}

const TEAM: Member[] = [
  {
    name: 'Roz',
    role: 'Lead stylist',
    description:
      'Your taste, your fit, your occasions. I plan your year, choose every piece and sign off on everything you see.',
    status: { label: 'Reviewing your first look', state: 'live' },
    lead: true,
  },
  {
    name: 'Forager',
    role: 'Sourcing · AI',
    description: 'Searches hundreds of sites and brands for the best deals and hidden gems that fit your plan, your sizes and your budget, then brings Roz a shortlist.',
    status: { label: 'Sourcing 12 options for March 12', state: 'live' },
  },
  {
    name: 'Planner',
    role: 'Your calendar · AI',
    description: "Keeps track of what's coming up, from keynotes to the change of season, so preparation starts early.",
    status: { label: 'Keynote in 3 weeks · prep started', state: 'queued' },
  },
  {
    name: 'Concierge',
    role: 'Orders and follow-ups · AI',
    description: 'Handles the details between visits: availability, sizes, returns and tailoring reminders.',
    status: { label: 'Return label sent · blazer, size 8', state: 'done' },
  },
];

const STATE_STYLES: Record<Member['status']['state'], { dot: string; text: string; label: string }> = {
  live: { dot: 'bg-[#7fd18a] animate-pulse motion-reduce:animate-none', text: 'text-[#7fd18a]', label: 'Live' },
  queued: { dot: 'bg-[#FDD245]', text: 'text-[#FDD245]', label: 'Queued' },
  done: { dot: 'bg-sage-500', text: 'text-sage-400', label: 'Done' },
};

/**
 * Meet your team: the people-in-the-spotlight model (a lead stylist with a crew), made possible by AI.
 * This is where the page explains how the service works; the hero stays about the outcome.
 */
export const Team: React.FC = () => (
  <section id="team" data-nav-theme="dark" className="py-16 md:py-24 mobile-menu-leather border-b border-sage-800 scroll-mt-20">
    <FadeInOnScroll>
      <div className="container mx-auto max-w-[1400px] px-4">
        <div className="mb-10 md:mb-16 flex items-center gap-8">
          <div>
            <EditorialSectionLabel number="04" label="Your team" dark className="mb-8 md:mb-12" />
            <h2 className="font-serif font-bold text-[2.25rem] leading-[1.1] md:text-5xl md:leading-tight max-w-md text-white" style={{ fontWeight: 700 }}>
              Your own style team
            </h2>
            <p className="mt-4 text-sage-200 text-base leading-relaxed md:text-sage-300 md:font-light max-w-lg">
              The kind of team people in the spotlight have: a stylist with the taste, and a crew that never misses a detail.
              I lead and sign off on everything. My AI-powered crew does the legwork, around the clock.
            </p>
          </div>
          <img
            src="/images/illustrations/pick-the-ripe-apple.svg"
            alt=""
            aria-hidden="true"
            className="hidden md:block flex-shrink-0 w-32 h-auto opacity-90"
            loading="lazy"
          />
        </div>

        <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {TEAM.map((m) => {
            const state = STATE_STYLES[m.status.state];
            return (
              <li
                key={m.name}
                className={`flex flex-col p-5 md:p-6 rounded-sm border leather-texture ${
                  m.lead ? 'bg-white/[0.07] border-white/25' : 'bg-black/20 border-white/10'
                }`}
              >
                <div className="flex items-center gap-3 mb-1">
                  {m.lead && (
                    <img
                      src="/images/roz-avatar.jpg"
                      alt=""
                      aria-hidden="true"
                      width={40}
                      height={40}
                      loading="lazy"
                      className="w-10 h-10 rounded-full object-cover ring-1 ring-white/40"
                    />
                  )}
                  <h3 className="font-serif font-bold text-xl md:text-2xl text-white" style={{ fontWeight: 700 }}>{m.name}</h3>
                </div>
                <p className="text-xs uppercase tracking-[0.15em] text-sage-400 mb-4">{m.role}</p>
                <p className="text-[15px] md:text-sm text-sage-200 leading-relaxed mb-6">{m.description}</p>
                <div className="mt-auto rounded-md border border-white/10 bg-black/25 px-3 py-2.5 font-mono text-[11px] leading-snug">
                  <span className={`inline-flex items-center gap-1.5 uppercase tracking-wider ${state.text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${state.dot}`} aria-hidden />
                    {state.label}
                  </span>
                  <p className="text-sage-200 mt-1">{m.status.label}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-xs text-sage-400">Status cards are examples. Roz approves every recommendation before you see it.</p>
      </div>
    </FadeInOnScroll>
  </section>
);

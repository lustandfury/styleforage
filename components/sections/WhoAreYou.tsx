import React from 'react';
import { ArrowRight } from 'lucide-react';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { EditorialSectionLabel } from '../EditorialSectionLabel';
import { startChat, type StartChat } from './TextRoz';

/**
 * "Who are you?": one line per client moment (Spotlight, Step-Up, In-Between, Road Warrior, Delegator,
 * from the personas doc), right under the hero so visitors find themselves first. Each line is a button:
 * it starts the chat with a request in their words and the "Which sounds most like you?" answer already
 * given, so the visit records which persona they picked (the cheapest persona test we have).
 */
const WHO: { lead: string; rest: string; chat: StartChat }[] = [
  {
    lead: 'A big moment is coming.',
    rest: "A keynote, a gala, a camera. You can't get this one wrong.",
    chat: { request: 'Help me get ready for a big moment coming up.', answers: { who: 'stage', need: 'occasion' } },
  },
  {
    lead: "You've stepped up.",
    rest: "New role, new room, and your wardrobe hasn't caught up.",
    chat: { request: 'Help me get ready for a new role.', answers: { who: 'new-role', need: 'everyday' } },
  },
  {
    lead: 'Nothing fits right now.',
    rest: "And you don't want to buy it all twice.",
    chat: { request: 'Help me get ready for a wardrobe that fits again.', answers: { who: 'changed', need: 'fit' } },
  },
  {
    lead: 'You live out of a suitcase.',
    rest: 'Always over- or under-packed.',
    chat: { request: 'Help me get ready for my next trip.', answers: { who: 'travel', need: 'occasion' } },
  },
  {
    lead: "You'd rather not think about it.",
    rest: 'You just want it handled.',
    chat: { request: 'Help me get ready for the year ahead.', answers: { who: 'handled', need: 'year' } },
  },
];

export const WhoAreYou: React.FC = () => (
  <section id="who-are-you" className="bg-white py-16 md:py-24 scroll-mt-24 border-t border-stone-100" aria-labelledby="who-are-you-title">
    <FadeInOnScroll>
      <div className="container mx-auto px-4">
        <div className="max-w-3xl">
          <EditorialSectionLabel number="02" label="Who are you?" className="mb-6 md:mb-8" />
          <h2
            id="who-are-you-title"
            className="font-serif font-bold text-[2.25rem] leading-[1.1] md:text-5xl md:leading-tight text-stone-900"
            style={{ fontWeight: 700 }}
          >
            Your life is full by design.
          </h2>
          <p className="mt-4 text-stone-600 text-base md:text-lg leading-relaxed md:font-light">
            Which one is you this year? Tap it and we'll start there.
          </p>
        </div>

        <ul className="mt-8 md:mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3 md:gap-4">
          {WHO.map(({ lead, rest, chat }, i) => (
            <li key={lead} data-reveal-item style={{ '--i': i } as React.CSSProperties}>
              <button
                type="button"
                onClick={() => startChat({ ...chat, scroll: 'after' })}
                className="group w-full h-full text-left flex items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-sand-50 hover:bg-white hover:border-stone-900 px-5 py-4 md:px-6 md:py-5 min-h-[44px] transition-colors cursor-pointer"
              >
                <span className="text-base leading-relaxed text-stone-700">
                  <span className="block text-stone-900 font-medium">{lead}</span>
                  {rest}
                </span>
                <ArrowRight
                  size={18}
                  className="mt-1 shrink-0 text-stone-400 group-hover:text-sage-600 transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-stone-900 text-base md:text-lg">Whichever it is, one text and I'll take it from there.</p>
      </div>
    </FadeInOnScroll>
  </section>
);

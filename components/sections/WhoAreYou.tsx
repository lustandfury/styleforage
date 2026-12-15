import React from 'react';
import { ArrowRight } from 'lucide-react';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { EditorialSectionLabel } from '../EditorialSectionLabel';
import { RozNote } from './RozNote';
import { startChat, type StartChat } from './TextRoz';

/**
 * "Who are you?": one line per client moment (Spotlight, Step-Up, In-Between, Road Warrior, Delegator,
 * from the personas doc), right under the hero so visitors find themselves first. Each line is a button:
 * it starts the chat with a request in their words and the "Which sounds most like you?" answer already
 * given, so the visit records which persona they picked (the cheapest persona test we have).
 */
/*
 * Photos: free under the Unsplash and Pexels licenses, in public/images/who-are-you/ (800x600 for md+, 240px square *-thumb for phones).
 * 01 Khaled Ghareeb, 02 Augusto Carneiro Junior (Pexels), 03 Kaboompics (Pexels), 04 Gustavo Fring (Pexels), 05 RDNE Stock project (Pexels).
 * Clean, plain backgrounds to match the editorial shots elsewhere. "Nothing fits" shows trying on,
 * not a body (no judgement, no weight talk).
 */
const WHO: { lead: string; rest: string; image: string; chat: StartChat }[] = [
  {
    lead: 'A big moment is coming.',
    rest: "A keynote, a gala, a camera. You can't get this one wrong.",
    image: '/images/who-are-you/01-big-moment.webp',
    chat: { request: 'Help me get ready for a big moment coming up.', answers: { who: 'stage', need: 'occasion' } },
  },
  {
    lead: "You've stepped up.",
    rest: "New role, new room, and your wardrobe hasn't caught up.",
    image: '/images/who-are-you/02-stepped-up.webp',
    chat: { request: 'Help me look the part.', answers: { who: 'new-role', need: 'everyday' } },
  },
  {
    lead: 'Nothing fits right now.',
    rest: "Your body's changing, and you want to look good now, not someday.",
    image: '/images/who-are-you/03-nothing-fits.webp',
    chat: { request: 'Help me look good right now.', answers: { who: 'changed', need: 'fit' } },
  },
  {
    lead: 'You live out of a suitcase.',
    rest: 'Always over- or under-packed.',
    image: '/images/who-are-you/04-suitcase.webp',
    chat: { request: 'Help me get ready for my next trip.', answers: { who: 'travel', need: 'occasion' } },
  },
  {
    lead: "You'd rather not think about it.",
    rest: 'You just want it handled.',
    image: '/images/who-are-you/05-handled.webp',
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
          {WHO.map(({ lead, rest, image, chat }, i) => (
            <li key={lead} data-reveal-item style={{ '--i': i } as React.CSSProperties}>
              <button
                type="button"
                onClick={() => startChat({ ...chat, scroll: 'after' })}
                className="group w-full h-full text-left flex items-center gap-4 md:gap-5 rounded-2xl border border-stone-200 bg-sand-50 hover:bg-white hover:border-stone-900 p-3 min-h-[44px] overflow-hidden transition-colors cursor-pointer"
              >
                {/* Compact row card at every size (Dec 14): a round, avatar-like photo beside the text, so each card reads like a chat and the five moments scan in one glance on desktop. */}
                <span className="shrink-0 w-[72px] h-[72px] md:w-24 md:h-24 rounded-full overflow-hidden bg-stone-100">
                  {/* Phones get *-thumb.webp (240px); md+ the larger file. 01 and 04 are recropped to head and shoulders (Dec 14) to match the others in the round photo. */}
                  <picture>
                    <source media="(min-width: 768px)" srcSet={image} width={800} height={600} />
                    <img
                      src={image.replace('.webp', '-thumb.webp')}
                      alt=""
                      width={240}
                      height={240}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </picture>
                </span>
                <span className="flex-1 flex items-start justify-between gap-3 md:pr-2">
                  <span className="text-base leading-relaxed text-stone-700">
                    <span className="block text-stone-900 font-medium">{lead}</span>
                    {rest}
                  </span>
                  <ArrowRight
                    size={18}
                    className="mt-1 shrink-0 text-stone-400 group-hover:text-sage-600 transition-transform group-hover:translate-x-1"
                    aria-hidden
                  />
                </span>
              </button>
            </li>
          ))}
          {/* The grid's empty slot (row 3 on tablets, row 2 on desktop): a text from Roz. Last in the list on phones. */}
          <li className="flex items-center md:px-4 pt-3 md:pt-0">
            <RozNote text="Whichever it is, one text and I'll take it from there." />
          </li>
        </ul>
      </div>
    </FadeInOnScroll>
  </section>
);

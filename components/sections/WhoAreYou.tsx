import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { EditorialSectionLabel } from '../EditorialSectionLabel';
import { RozNote } from './RozNote';
import { startChat, type StartChat } from './TextRoz';

/**
 * "Who are you?": one line per client moment (Spotlight, Step-Up, In-Between, Road Warrior, Delegator,
 * from the personas doc), right under the hero so visitors find themselves first. Each line is a button:
 * it starts the chat with a request in their words and the "Which of these is closest to your life right now?" answer already
 * given, so the visit records which persona they picked (the cheapest persona test we have).
 */
// Unsplash photo credits are in public/images/who-are-you/SOURCES.md.
type Portrait = { fallback: string; unsplash?: string };

const WHO: { lead: string; rest: string; women: Portrait; men: Portrait; chat: StartChat }[] = [
  {
    lead: 'A big moment is coming.',
    rest: "A keynote, a gala, a camera. You can't get this one wrong.",
    women: { fallback: '01-big-moment' },
    men: { fallback: '01-big-moment-men', unsplash: 'photo-1769755448957-59390ffbe93e' },
    chat: { request: 'Help me get ready for a big moment coming up.', answers: { who: 'stage', need: 'occasion' } },
  },
  {
    lead: "You've stepped up.",
    rest: "New role, new room, and your wardrobe hasn't caught up.",
    women: { fallback: '02-stepped-up' },
    men: { fallback: '02-stepped-up-men', unsplash: 'photo-1737574821698-862e77f044c1' },
    chat: { request: 'Help me look the part.', answers: { who: 'new-role', need: 'everyday' } },
  },
  {
    lead: 'Nothing fits right now.',
    rest: "Your body's changing, and you want to look good now, not someday.",
    women: { fallback: '03-nothing-fits' },
    men: { fallback: '03-nothing-fits-men' },
    chat: { request: 'Help me look good right now.', answers: { who: 'changed', need: 'fit' } },
  },
  {
    lead: 'You live out of a suitcase.',
    rest: 'Always over- or under-packed.',
    women: { fallback: '04-suitcase-women' },
    men: { fallback: '04-suitcase-men' },
    chat: { request: 'Help me get ready for my next trip.', answers: { who: 'travel', need: 'occasion' } },
  },
  {
    lead: "You'd rather not think about it.",
    rest: 'You just want it handled.',
    women: { fallback: '05-handled-women', unsplash: 'photo-1744135995007-f1dde493d241' },
    men: { fallback: '05-handled' },
    chat: { request: 'Help me get ready for the year ahead.', answers: { who: 'handled', need: 'year' } },
  },
];

function PersonaPortrait({ portrait }: { portrait: Portrait }) {
  const [remoteLoaded, setRemoteLoaded] = useState(false);
  const local = `/images/who-are-you/${portrait.fallback}-thumb.webp`;
  const remote = portrait.unsplash && `https://images.unsplash.com/${portrait.unsplash}?auto=format&fit=crop&crop=faces&w=320&h=320`;
  const imageClass = 'h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100';

  return (
    <>
      <img src={local} alt="" width={240} height={240} loading="lazy" decoding="async" className={imageClass} />
      {remote && (
        <img
          src={remote}
          onLoad={() => setRemoteLoaded(true)}
          alt=""
          width={320}
          height={320}
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 ${imageClass} ${remoteLoaded ? '' : 'opacity-0'}`}
        />
      )}
    </>
  );
}

export const WhoAreYou: React.FC = () => {
  const [showMen, setShowMen] = useState(() => {
    try { return localStorage.getItem('sf-image-preference') === 'men'; } catch { return false; }
  });

  useEffect(() => {
    const update = (event: Event) => setShowMen((event as CustomEvent<'women' | 'men'>).detail === 'men');
    window.addEventListener('sf-image-preference-change', update);
    return () => window.removeEventListener('sf-image-preference-change', update);
  }, []);

  return (
    <section id="who-are-you" className="bg-white py-16 md:py-24 scroll-mt-24 border-t border-stone-100" aria-labelledby="who-are-you-title">
      <FadeInOnScroll>
        <div className="container mx-auto max-w-[1400px] px-4">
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
            {WHO.map(({ lead, rest, women, men, chat }, i) => {
              const portrait = showMen ? men : women;
              return (
                <li key={lead} data-reveal-item style={{ '--i': i } as React.CSSProperties}>
                  <button
                    type="button"
                    onClick={() => startChat({ ...chat, scroll: 'after' })}
                    className="group w-full h-full text-left flex items-center gap-4 md:gap-5 rounded-2xl border border-stone-200 bg-white hover:border-stone-900 p-3 min-h-[44px] overflow-hidden transition-colors cursor-pointer"
                  >
                    <span className="relative -ml-3 -my-3 self-stretch shrink-0 w-24 md:w-32 min-h-[6rem] rounded-l-[0.9rem] overflow-hidden bg-stone-100">
                      <PersonaPortrait key={portrait.fallback} portrait={portrait} />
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
              );
            })}
            {/* The grid's empty slot (row 3 on tablets, row 2 on desktop): a text from Roz. Last in the list on phones. */}
            <li className="flex items-center md:px-4 pt-3 md:pt-0">
              <RozNote text="Whichever it is, one text and I'll take it from there." />
            </li>
          </ul>
        </div>
      </FadeInOnScroll>
    </section>
  );
};

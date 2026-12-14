import React from 'react';

type Bubble =
  | { from: 'client' | 'roz'; text: string; earlier?: boolean }
  | { from: 'roz'; link: true }
  /** A quiet line in the thread, like a date */
  | { from: 'status'; text: string };

/**
 * Two example threads from an existing member, so it's believable that one text gets a whole look:
 * Roz already knows her sizes, what she owns and what she's planned. The faded message at the top is
 * from earlier in their thread (her fall edit), which shows there's history.
 * Keynote: the Spotlight. Trip: the Road Warrior (a packing plan, built around what she owns).
 * Swap in real member threads (with permission, details changed) when Roz has them.
 */
export type ExampleId = 'keynote' | 'trip';

interface Piece { name: string; image?: string }
interface Example {
  label: string;
  caption: string;
  conversation: Bubble[];
  link: { title: string; meta: string; pieces: Piece[] };
}

const HISTORY: Bubble[] = [
  { from: 'status', text: 'Oct 2' },
  { from: 'roz', earlier: true, text: 'Your fall edit is in your lookbook: the navy blazer, two knits and a coat to see you through to March.' },
];

export const EXAMPLES: Record<ExampleId, Example> = {
  keynote: {
    label: 'A keynote',
    caption: 'An example: a member texting about her next event',
    conversation: [
      ...HISTORY,
      { from: 'status', text: 'Today 9:14 AM' },
      { from: 'client', text: "I've been asked to keynote a finance summit. March 12 in Toronto. Help!" },
      { from: 'roz', text: 'Congrats!! Big stage, so we build around your navy blazer: it reads beautifully from the back row.' },
      { from: 'roz', text: 'Anything I should know about the day?' },
      { from: 'client', text: "I'll be walking the stage, so nothing too tight." },
      { from: 'roz', text: "Noted. Here's your look: your blazer and boots, plus a new silk blouse in your size. Order by Friday if you want time for tailoring." },
      { from: 'roz', link: true },
    ],
    link: {
      title: 'Your look · Keynote, March 12',
      meta: 'styleforage.com · 1 new + 2 you own',
      pieces: [
        { name: 'Your blazer', image: '/images/first-look/blazer.jpg' },
        { name: 'New blouse', image: '/images/first-look/blouse.jpg' },
        { name: 'Your boots', image: '/images/first-look/boots.jpg' },
      ],
    },
  },
  trip: {
    label: 'A trip',
    caption: 'An example: a member texting about her next trip',
    conversation: [
      ...HISTORY,
      { from: 'status', text: 'Today 7:40 AM' },
      { from: 'client', text: 'Milan then Lisbon in April, 10 days. Client dinners in Milan, then a few days off. Carry-on only!' },
      { from: 'roz', text: 'Love this trip. Milan will be cool and dressy; Lisbon is warmer and all hills, so flat shoes all the way.' },
      { from: 'roz', text: 'Which dinner needs you at your most polished?' },
      { from: 'client', text: 'The big one is April 8.' },
      { from: 'roz', text: 'Done. Your packing plan: 9 pieces, 14 outfits, one carry-on. Your navy blazer covers Milan and the 8th, and 3 new pieces fill the gaps.' },
      { from: 'roz', link: true },
    ],
    link: {
      title: 'Your packing plan · Milan + Lisbon',
      meta: 'styleforage.com · 9 pieces, 14 outfits · 3 new + 6 you own',
      pieces: [
        { name: 'Your blazer', image: '/images/first-look/blazer.jpg' },
        { name: 'Your boots', image: '/images/first-look/boots.jpg' },
        { name: '+7 more' },
      ],
    },
  },
};

/** A rich link preview, like Messages shows: the look (or packing plan) as a shoppable collection */
const CollectionLink: React.FC<{ link: Example['link'] }> = ({ link }) => (
  <span className="block w-[15.5rem] max-w-[85%] overflow-hidden rounded-2xl rounded-bl-md border border-stone-200 bg-white text-left">
    <span className="grid grid-cols-3 gap-px bg-stone-200" aria-hidden>
      {link.pieces.map((p) => (
        <span key={p.name} className="relative block aspect-square bg-sand-100">
          {p.image ? (
            <>
              <img src={p.image} alt="" loading="lazy" width={150} height={150} className="absolute inset-0 w-full h-full object-cover" />
              <span className="absolute inset-x-0 bottom-0 px-1.5 pb-1 pt-4 bg-gradient-to-t from-black/60 to-transparent text-[9px] leading-tight text-white truncate">
                {p.name}
              </span>
            </>
          ) : (
            <span className="absolute inset-0 flex items-center justify-center font-serif text-lg text-stone-700">{p.name}</span>
          )}
        </span>
      ))}
    </span>
    <span className="block px-3 py-2.5 bg-[#e9e9eb]">
      <span className="block text-[13px] font-semibold text-stone-900 leading-snug">{link.title}</span>
      <span className="block text-[11px] text-stone-500 mt-0.5">{link.meta}</span>
    </span>
  </span>
);

/**
 * An example conversation with a member. It plays (bubbles appear one by one) once `play` turns true,
 * i.e. when it scrolls into view, and ends with her look as a collection link. The earlier message
 * shows from the start, faded, as history.
 * Reduced motion shows it all at once.
 */
export const ChatPreview: React.FC<{ play?: boolean; example?: ExampleId; bare?: boolean }> = ({ play = true, example = 'keynote', bare = false }) => {
  const { conversation: CONVERSATION, link, caption } = EXAMPLES[example];
  return (
    <figure
      className={bare ? 'relative w-full' : 'relative w-full max-w-sm mx-auto rounded-[2rem] border border-stone-200 bg-white p-4 md:p-5 shadow-[0_24px_60px_-24px_rgba(28,25,23,0.25)]'}
      aria-label="Example conversation with Style Forage"
    >
      {/* Inside the phone frame the phone draws its own header */}
      <div className={bare ? 'hidden' : 'flex items-center gap-3 pb-3 mb-3 border-b border-stone-100'}>
        <img
          src="/images/roz-avatar.jpg"
          alt=""
          aria-hidden="true"
          width={36}
          height={36}
          className="w-9 h-9 rounded-full object-cover bg-sand-200"
        />
        <div className="leading-tight">
          <p className="text-stone-900 text-sm font-medium">Style Forage</p>
          <p className="text-stone-500 text-xs">Roz and her team</p>
        </div>
      </div>
      <ol className="space-y-2.5">
        {CONVERSATION.map((b, i) => {
          // History (before "Today") shows at once; today's messages play in one by one
          const history = i < 3;
          const anim = history ? '' : play ? 'chat-pop' : 'opacity-0 motion-reduce:opacity-100';
          const delay = !history && play ? { animationDelay: `${0.3 + (i - 3) * 1.1}s` } : undefined;
          if (b.from === 'status') {
            return (
              <li
                key={i}
                className={`text-center text-[11px] text-stone-500 py-1 ${anim}`}
                style={delay}
              >
                {b.text}
              </li>
            );
          }
          const showLabel = b.from !== 'client' && CONVERSATION[i - 1]?.from !== b.from && !('earlier' in b && b.earlier);
          return (
            <li
              key={i}
              className={`flex flex-col ${b.from === 'client' ? 'items-end' : 'items-start'} ${anim} ${'earlier' in b && b.earlier ? 'opacity-50' : ''}`}
              style={delay}
            >
              {showLabel && (
                <span className="text-[10px] uppercase tracking-[0.15em] text-stone-500 mb-1 px-1">
                  {b.from === 'roz' ? 'Roz' : 'Style Forage'}
                </span>
              )}
              {'link' in b ? (
                <CollectionLink link={link} />
              ) : (
                <span
                  className={`max-w-[85%] px-3.5 py-2 text-sm leading-snug rounded-2xl ${
                    b.from === 'client' ? 'bg-[#2f7ef6] text-white rounded-br-md' : 'bg-[#e9e9eb] text-stone-900 rounded-bl-md'
                  }`}
                >
                  {b.text}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <figcaption className={bare ? 'sr-only' : 'mt-3 text-center text-[11px] text-stone-500'}>{caption}</figcaption>
    </figure>
  );
};

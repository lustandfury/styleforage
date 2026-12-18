import React, { useEffect, useRef, useState } from 'react';
import {
  resortPieces, workPieces, giftPieces,
  mensKeynotePieces, mensTripPieces, mensWorkPieces, mensGiftPieces,
} from '../../data/occasionPieces';
import { KeynotePieces, keynotePieces } from './KeynotePieces';
import { HeroBubble, type BubbleKind } from './HeroBubble';

const examples = [
  {
    name: 'Keynote', occasion: 'A keynote in Toronto', photo: '/images/keynote/outfit.webp',
    photoPosition: '64% 18%', menPhotoPosition: '45% 49%',
    alt: 'A keynote speaker in an ivory blazer and chocolate trousers on a blue stage',
    menPhoto: '/images/keynote/outfit-mens.webp',
    menAlt: 'A man speaking at an event in a camel blazer',
    menOccasion: 'A keynote in Toronto',
    opening: 'Your keynote is three weeks away. Let’s build around your ivory blazer. Want me to arrange a fitting?',
    clientReply: 'Yes, please. Thursday after the board meeting works.',
    reply: 'Wear the ivory blazer open. Its lapels frame your face, and the chocolate top and trousers make one long line underneath. Try the hem with your stage shoes so it clears the floor.',
    pieces: keynotePieces,
    menOpening: 'Your keynote is three weeks away. Let’s build around your camel blazer. Want me to arrange a fitting?',
    menClientReply: 'Yes, please. Thursday after the board meeting works.',
    menReply: 'The rust merino mock turtleneck warms up the camel blazer and keeps the look relaxed. Finish with the chocolate trousers, hemmed to sit cleanly over your stage shoes.',
    menPieces: mensKeynotePieces,
  },
  {
    name: 'Trip', occasion: 'A resort weekend with friends', photo: '/images/trip-woman.webp',
    photoPosition: '50% 30%', menPhotoPosition: '100% 100%', menPhotoScale: 1.5,
    menPhotoLift: '3.75rem',
    alt: 'A woman in a camel coat pulling a black carry-on along a wet path',
    menPhoto: '/images/hero-mens/resort.webp',
    menAlt: 'A man in a dark coat with a suitcase, travelling through the city',
    menOccasion: 'A city trip with one carry-on',
    opening: 'Your resort weekend is in two weeks. I’m putting together a packing list that covers the pool and lunch on the terrace.',
    clientReply: 'Perfect. I’d love something I can wear straight to lunch.',
    reply: 'The blue kaftan slips straight over your swimsuit for lunch. If you like more coverage, pack the polka-dot dress. Its square neckline leaves room for a short gold chain.',
    pieces: resortPieces,
    menOpening: 'Your city trip is next week. I’m putting together a two-day wardrobe that fits in one carry-on.',
    menClientReply: 'Great. I’ll need something for dinner too.',
    menReply: 'Wear the dark coat in transit with the black cashmere turtleneck underneath. The loafers keep the look polished for dinner and comfortable for a full day out.',
    menPieces: mensTripPieces,
  },
  {
    name: 'New role', occasion: 'The first day at a new job', photo: '/images/new-role-laptop.webp',
    photoPosition: '48% top', menPhotoPosition: '48% 66%',
    alt: 'A woman holding a laptop in a taupe suit, white top and rust neck scarf',
    menPhoto: '/images/hero-mens/new-role.webp',
    menAlt: 'A man in a gray coat and sunglasses',
    menOccasion: 'The first day at a new job',
    opening: 'You start your new role on Monday. I’ve pulled together a first-day look using the stone suit you already own.',
    clientReply: 'Great. I want to feel put together and still feel like me.',
    reply: 'Wear the stone suit over your favourite white tee. Fold the rust scarf narrow and knot it off to one side. That little flash of red feels personal, even with the jacket buttoned.',
    pieces: workPieces,
    menOpening: 'Your first day is next Monday. I’ve put together a look for the commute and your first round of meetings.',
    menClientReply: 'Sounds good. What would you wear with the overcoat?',
    menReply: 'The light grey overcoat gives the black button-down a sharp frame. Finish with dark sunglasses for the same composed, modern feel as the reference look.',
    menPieces: mensWorkPieces,
  },
  {
    name: 'Gifts', occasion: 'Holiday gifts for three', photo: '/images/gift-exchange.webp',
    photoPosition: '50% 70%', menPhotoPosition: '80% top',
    alt: 'A couple in patterned holiday sweaters share a red gift box tied with a gold ribbon',
    menPhoto: '/images/hero-mens/gift.webp',
    menAlt: 'A man holding a wrapped bottle as a holiday gift',
    menOccasion: 'Holiday gifts for three',
    opening: 'Your holiday dinner is in two weeks. I’ve shortlisted gifts for the three people on your list.',
    clientReply: 'Thank you. She wears that charcoal coat everywhere, so something to go with it would be perfect.',
    reply: 'I’d pick the soft pink scarf. The colour lights up the grey, and the ribbed wool adds texture to a smooth coat. For the friend who always carries a black tote, tie the printed silk scarf around its handle.',
    pieces: giftPieces,
    menOpening: 'Your holiday dinner is in two weeks. I’ve started on the gift list you shared.',
    menClientReply: 'Perfect. He lives in knits and loves a good bottle of whisky.',
    menReply: 'Pair the whisky with the beige mohair sweater and dark brown trousers: a warm, considered gift he can wear together or separately.',
    menPieces: mensGiftPieces,
  },
];

/** `overlay`: the full sample thread under the photo (live), or one text from Roz over it (`bubble`, preview). */
export function HeroOccasions({ overlay = 'thread' }: { overlay?: 'thread' | 'bubble' } = {}) {
  const [index, setIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [motion, setMotion] = useState(true);
  const example = examples[index];
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [imagePreference, setImagePreference] = useState<'women' | 'men'>(() => {
    try { return localStorage.getItem('sf-image-preference') === 'men' ? 'men' : 'women'; } catch { return 'women'; }
  });

  useEffect(() => {
    const update = (event: Event) => setImagePreference((event as CustomEvent<'women' | 'men'>).detail);
    window.addEventListener('sf-image-preference-change', update);
    return () => window.removeEventListener('sf-image-preference-change', update);
  }, []);
  const photoFor = (itemIndex: number, preference: 'women' | 'men') => {
    const item = examples[itemIndex];
    return preference === 'men' ? item.menPhoto : item.photo;
  };
  const photoStyle = (itemIndex: number): React.CSSProperties => {
    const item = examples[itemIndex];
    const position = imagePreference === 'men' ? item.menPhotoPosition : item.photoPosition;
    const scale = imagePreference === 'men' ? item.menPhotoScale : undefined;
    const lift = imagePreference === 'men' ? item.menPhotoLift : undefined;
    return {
      objectPosition: position,
      scale,
      transformOrigin: scale ? '90% 100%' : undefined,
      translate: lift ? `0 calc(-1 * ${lift})` : undefined,
    };
  };
  const altFor = imagePreference === 'men' ? example.menAlt : example.alt;
  const activePhoto = photoFor(index, imagePreference);

  useEffect(() => {
    setMotion(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (previousIndex === null) return;
    const timeout = window.setTimeout(() => setPreviousIndex(null), 650);
    return () => window.clearTimeout(timeout);
  }, [index, previousIndex]);

  const select = (next: number) => {
    if (next === index) return;
    setPreviousIndex(index);
    setIndex(next);
  };

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const tabs = (
        <div role="group" aria-label="Choose a sample exchange" className="relative isolate z-[1] grid w-full grid-cols-4 rounded-full bg-stone-100 p-1">
          <div aria-hidden className="pointer-events-none absolute inset-1">
            <div className="occ-pill relative h-full w-1/4 rounded-full bg-white text-sage-600 shadow-sm" style={{ transform: `translateX(${index * 100}%)` }}>
              <svg key={index} className="absolute inset-0 h-full w-full" aria-hidden>
                <rect className="occ-tab-progress" x="1" y="1" rx="18" pathLength="100" fill="none" stroke="currentColor" strokeWidth="2"
                  style={{ width: 'calc(100% - 2px)', height: 'calc(100% - 2px)', animationDuration: '6.5s', animationPlayState: visible ? undefined : 'paused' }}
                  onAnimationEnd={() => select((index + 1) % examples.length)} />
              </svg>
            </div>
          </div>
          {examples.map((item, i) => (
            <button key={item.name} type="button" aria-pressed={i === index} onClick={() => select(i)}
              className={'relative rounded-full px-2 py-2 text-sm font-medium cursor-pointer ' + (i === index ? 'text-stone-900' : 'text-stone-600 hover:text-stone-900')}>
              {item.name}
            </button>
          ))}
        </div>
  );

  if (overlay === 'bubble') {
    const men = imagePreference === 'men';
    return (
      <div ref={container} className="occasion-showcase relative mt-7 grid gap-3 border-t border-stone-200 pt-5 md:mx-auto md:max-w-xl lg:mt-0 lg:max-w-none lg:border-0 lg:pt-0">
        <div
          className="relative min-w-0 h-[clamp(26rem,118vw,34rem)] md:h-[40rem] lg:h-[calc(clamp(28rem,43vw,38rem)+6rem)] overflow-hidden rounded-3xl"
          style={men && example.menPhotoLift ? { clipPath: `inset(0 0 ${example.menPhotoLift} round 1.5rem)` } : undefined}
        >
          {previousIndex !== null && motion && <img key={examples[previousIndex].name} src={photoFor(previousIndex, imagePreference)} alt="" aria-hidden="true" style={photoStyle(previousIndex)} className="occasion-photo absolute inset-0 w-full h-full object-cover rounded-3xl" />}
          <img key={`${example.name}-${imagePreference}`} src={activePhoto} alt={altFor} style={photoStyle(index)} width={480} height={560}
            className={`absolute inset-0 w-full h-full object-cover rounded-3xl ${previousIndex !== null && motion ? 'occasion-photo-in' : ''}`} />
          <HeroBubble
            kind={example.name as BubbleKind}
            men={men}
            pieces={men ? example.menPieces : example.pieces}
            occasion={men ? example.menOccasion : example.occasion}
            className="left-3 right-3 sm:right-auto sm:w-[24rem] md:left-4 lg:[zoom:1.1765]"
            style={{ bottom: `calc(0.75rem + ${men && example.menPhotoLift ? example.menPhotoLift : '0px'})` }}
          />
        </div>
        <div className="mx-auto w-full max-w-[38.88rem]">{tabs}</div>
      </div>
    );
  }

  return (
    <div ref={container} className="occasion-showcase relative mt-7 grid border-t border-stone-200 pt-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center lg:mt-0 lg:min-w-0 lg:grid-cols-1 lg:border-0 lg:pt-0">
      {/* Keep the frame sized while React swaps photos so WebKit preserves the scroll position. */}
      <div
        className="relative min-w-0 h-[clamp(22rem,108vw,32rem)] md:h-[clamp(40rem,54vw,50rem)] lg:h-[calc(clamp(28rem,43vw,38rem)+6rem)] overflow-hidden rounded-3xl md:col-start-1 md:row-start-1"
        style={imagePreference === 'men' && example.menPhotoLift
          ? { clipPath: `inset(0 0 ${example.menPhotoLift} round 1.5rem)` }
          : undefined}
      >
        {previousIndex !== null && motion && <img key={examples[previousIndex].name} src={photoFor(previousIndex, imagePreference)} alt="" aria-hidden="true" style={photoStyle(previousIndex)} className="occasion-photo absolute inset-0 w-full h-full object-cover rounded-3xl" />}
        <img key={`${example.name}-${imagePreference}`} src={activePhoto} alt={altFor} style={photoStyle(index)} width={480} height={560}
          className={`absolute inset-0 w-full h-full object-cover rounded-3xl ${previousIndex !== null && motion ? 'occasion-photo-in' : ''}`} />
      </div>
      <div className="relative -top-6 z-[1] mx-3 -mt-16 grid min-w-0 gap-2 md:col-start-2 md:row-start-1 md:mx-0 md:mt-0 md:-ml-12 lg:col-start-1 lg:row-start-2 lg:mx-4 lg:w-[calc(100%-2rem)] lg:max-w-[38.88rem] lg:justify-self-center lg:-mt-[clamp(9rem,20vw,18rem)]">
        {tabs}
        <figure className="grid rounded-[1.25rem] bg-white p-3 shadow-lg">
          {examples.map((item, i) => {
            const men = imagePreference === 'men';
            const messages = [
              { sender: 'Roz', text: men ? item.menOpening : item.opening },
              { sender: 'Client', text: men ? item.menClientReply : item.clientReply },
              { sender: 'Roz', text: men ? item.menReply : item.reply },
            ];
            return <div key={`${item.name}-${imagePreference}`} aria-hidden={i !== index} className={`col-start-1 row-start-1 ${i !== index ? 'invisible' : previousIndex !== null && motion ? 'occasion-exchange-in' : ''}`}>
          <div className="text-xs font-medium text-stone-600">Sample exchange · {men ? item.menOccasion : item.occasion} · Executive Membership</div>
          <ol aria-label="Sample text conversation" className="mt-2 flex flex-col gap-1.5">
            {messages.map(({ sender, text }) => (
              <li key={text} className={`max-w-[92%] rounded-2xl px-3 py-2 text-sm leading-snug ${sender === 'Client'
                ? 'self-end rounded-br-sm bg-brand text-white'
                : 'self-start rounded-bl-sm bg-stone-100 text-stone-900'}`}>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-2.5"><KeynotePieces pieces={men ? item.menPieces : item.pieces} /></div>
          </div>;
          })}
        </figure>
      </div>
    </div>
  );
}

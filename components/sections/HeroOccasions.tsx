import React, { useEffect, useRef, useState } from 'react';
import {
  resortPieces, workPieces, giftPieces,
  mensKeynotePieces, mensTripPieces, mensWorkPieces, mensGiftPieces,
} from '../../data/occasionPieces';
import { KeynotePieces, keynotePieces } from './KeynotePieces';

const examples = [
  {
    name: 'Keynote', occasion: 'A keynote in Toronto', photo: '/images/keynote/outfit.webp',
    alt: 'A keynote speaker in an ivory blazer and chocolate trousers on a blue stage',
    menPhoto: '/images/keynote/outfit-mens.webp',
    menAlt: 'A man speaking at an event in a camel blazer',
    menOccasion: 'A keynote in Toronto',
    request: 'I’ll be walking the stage, so nothing too tight.',
    reply: 'Wear the ivory blazer open. Its lapels frame your face, and the chocolate top and trousers make one long line underneath. Try the hem with your stage shoes so it clears the floor.',
    pieces: keynotePieces,
    menRequest: 'I’ll be on stage all day. Can you make this feel polished, but still like me?',
    menReply: 'The rust merino mock turtleneck warms up the camel blazer and keeps the look relaxed. Finish with the chocolate trousers, hemmed to sit cleanly over your stage shoes.',
    menPieces: mensKeynotePieces,
  },
  {
    name: 'Trip', occasion: 'A resort weekend with friends', photo: '/images/trip-resort.webp',
    alt: 'Three friends under palms in white crochet, black and white polka dots, and a blue kaftan',
    menPhoto: '/images/hero-mens/resort.webp',
    menAlt: 'A man in a dark coat with a suitcase, travelling through the city',
    menOccasion: 'A city trip with one carry-on',
    request: 'Pool in the morning, lunch on the terrace. What should I pack?',
    reply: 'The blue kaftan slips straight over your swimsuit for lunch. If you like more coverage, pack the polka-dot dress. Its square neckline leaves room for a short gold chain.',
    pieces: resortPieces,
    menRequest: 'Two days away, one carry-on. What would you pack?',
    menReply: 'Wear the dark coat in transit with the black cashmere turtleneck underneath. The loafers keep the look polished for dinner and comfortable for a full day out.',
    menPieces: mensTripPieces,
  },
  {
    name: 'New role', occasion: 'The first day at a new job', photo: '/images/new-role-laptop.webp',
    alt: 'A woman holding a laptop in a taupe suit, white top and rust neck scarf',
    menPhoto: '/images/hero-mens/new-role.webp',
    menAlt: 'A man in a gray coat and sunglasses',
    menOccasion: 'The first day at a new job',
    request: 'I want to feel put together on day one and still feel like me.',
    reply: 'Wear the stone suit over your favourite white tee. Fold the rust scarf narrow and knot it off to one side. That little flash of red feels personal, even with the jacket buttoned.',
    pieces: workPieces,
    menRequest: 'I start my new role Monday. Help me make the right first impression.',
    menReply: 'The light grey overcoat gives the black button-down a sharp frame. Finish with dark sunglasses for the same composed, modern feel as the reference look.',
    menPieces: mensWorkPieces,
  },
  {
    name: 'Gifts', occasion: 'Holiday gifts for three', photo: '/images/gift-exchange.webp',
    alt: 'A couple in patterned holiday sweaters share a red gift box tied with a gold ribbon',
    menPhoto: '/images/hero-mens/gift.webp',
    menAlt: 'A man holding a wrapped bottle as a holiday gift',
    menOccasion: 'Holiday gifts for three',
    request: 'She wears her charcoal coat everywhere. Any ideas for a gift?',
    reply: 'I’d pick the soft pink scarf. The colour lights up the grey, and the ribbed wool adds texture to a smooth coat. For the friend who always carries a black tote, tie the printed silk scarf around its handle.',
    pieces: giftPieces,
    menRequest: 'He lives in a cream knit and loves a good bottle. What else could I give him?',
    menReply: 'Pair the whisky with the beige mohair sweater and dark brown trousers: a warm, considered gift he can wear together or separately.',
    menPieces: mensGiftPieces,
  },
];

export function HeroOccasions({ children }: { children: React.ReactNode }) {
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
  const altFor = imagePreference === 'men' ? example.menAlt : example.alt;
  const activePhoto = photoFor(index, imagePreference);
  const request = imagePreference === 'men' ? example.menRequest : example.request;
  const reply = imagePreference === 'men' ? example.menReply : example.reply;
  const pieces = imagePreference === 'men' ? example.menPieces : example.pieces;
  const occasion = imagePreference === 'men' ? (example.menOccasion || example.occasion) : example.occasion;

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

  return (
    <div ref={container} className="occasion-showcase mt-7 border-t border-stone-200 pt-5">
      <div role="group" aria-label="Choose a sample exchange" className="relative isolate grid grid-cols-4 w-full md:max-w-sm mb-5 rounded-full bg-stone-100 p-1">
        <div aria-hidden className="pointer-events-none absolute inset-1">
          <div className="occ-pill relative h-full w-1/4 rounded-full bg-white text-sage-600 shadow-sm" style={{ transform: `translateX(${index * 100}%)` }}>
            <svg key={index} className="absolute inset-0 h-full w-full" aria-hidden>
              <rect className="occ-tab-progress" x="1" y="1" rx="18" pathLength="100" fill="none" stroke="currentColor" strokeWidth="2"
                style={{ width: 'calc(100% - 2px)', height: 'calc(100% - 2px)', animationDuration: '8s', animationPlayState: visible ? undefined : 'paused' }}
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
      <div className="relative grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
        <div className="relative min-w-0 md:col-span-1">
          {previousIndex !== null && motion && <img key={examples[previousIndex].name} src={photoFor(previousIndex, imagePreference)} alt="" aria-hidden="true" className="occasion-photo absolute inset-0 w-full h-full object-cover object-[50%_30%] rounded-3xl" />}
          <img key={`${example.name}-${imagePreference}`} src={activePhoto} alt={altFor} width={480} height={560}
            className={`w-full h-[clamp(22rem,108vw,32rem)] md:h-[clamp(40rem,54vw,50rem)] object-cover object-[50%_30%] rounded-3xl ${previousIndex !== null && motion ? 'occasion-photo-in' : ''}`} />
        </div>
        <div className="z-[1] min-w-0 md:col-span-1 md:-ml-12 lg:-ml-16 md:py-8">
          <figure className="relative mx-3 -mt-16 rounded-3xl bg-white p-4 shadow-lg md:mx-0 md:mt-0 md:p-6">
            <figcaption className="text-sm font-medium text-stone-600">Sample exchange · {occasion}</figcaption>
            <blockquote className="mt-3 font-serif text-2xl md:text-3xl leading-tight text-stone-900">“{request}”</blockquote>
            <p className="mt-4 text-base leading-relaxed text-stone-700"><strong>Roz’s note</strong> · {reply}</p>
            <div className="mt-4"><KeynotePieces pieces={pieces} square /></div>
          </figure>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

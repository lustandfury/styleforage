import React, { useEffect, useRef, useState } from 'react';
import { resortPieces, workPieces, giftPieces } from '../../data/occasionPieces';
import { KeynotePieces, keynotePieces } from './KeynotePieces';

const examples = [
  {
    name: 'Keynote', occasion: 'A keynote in Toronto', photo: '/images/keynote/outfit.webp',
    alt: 'A keynote speaker in an ivory blazer and chocolate trousers on a blue stage',
    request: 'I’ll be walking the stage, so nothing too tight.',
    reply: 'Wear the ivory blazer open. Its lapels frame your face, and the chocolate top and trousers make one long line underneath. Try the hem with your stage shoes so it clears the floor.',
    pieces: keynotePieces,
  },
  {
    name: 'Trip', occasion: 'A resort weekend with friends', photo: '/images/trip-resort.webp',
    alt: 'Three friends under palms in white crochet, black and white polka dots, and a blue kaftan',
    request: 'Pool in the morning, lunch on the terrace. What should I pack?',
    reply: 'The blue kaftan slips straight over your swimsuit for lunch. If you like more coverage, pack the polka-dot dress. Its square neckline leaves room for a short gold chain.',
    pieces: resortPieces,
  },
  {
    name: 'New role', occasion: 'The first day at a new job', photo: '/images/new-role-laptop.webp',
    alt: 'A woman holding a laptop in a taupe suit, white top and rust neck scarf',
    request: 'I want to feel put together on day one and still feel like me.',
    reply: 'Wear the stone suit over your favourite white tee. Fold the rust scarf narrow and knot it off to one side. That little flash of red feels personal, even with the jacket buttoned.',
    pieces: workPieces,
  },
  {
    name: 'Gifts', occasion: 'Holiday gifts for three', photo: '/images/gift-exchange.webp',
    alt: 'A couple in patterned holiday sweaters share a red gift box tied with a gold ribbon',
    request: 'She wears her charcoal coat everywhere. Any ideas for a gift?',
    reply: 'I’d pick the soft pink scarf. The colour lights up the grey, and the ribbed wool adds texture to a smooth coat. For the friend who always carries a black tote, tie the printed silk scarf around its handle.',
    pieces: giftPieces,
  },
];

export function HeroOccasions({ children }: { children: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [motion, setMotion] = useState(true);
  const example = examples[index];
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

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
          {previousIndex !== null && motion && <img key={examples[previousIndex].name} src={examples[previousIndex].photo} alt="" aria-hidden="true" className="occasion-photo absolute inset-0 w-full h-full object-cover object-[50%_30%] rounded-3xl" />}
          <img key={example.name} src={example.photo} alt={example.alt} width={480} height={560}
            className={`w-full h-[clamp(22rem,108vw,32rem)] md:h-[clamp(40rem,54vw,50rem)] object-cover object-[50%_30%] rounded-3xl ${previousIndex !== null && motion ? 'occasion-photo-in' : ''}`} />
        </div>
        <div className="z-[1] min-w-0 md:col-span-1 md:-ml-12 lg:-ml-16 md:py-8">
          <figure className="relative mx-3 -mt-16 rounded-3xl bg-white p-4 shadow-lg md:mx-0 md:mt-0 md:p-6">
            <figcaption className="text-sm font-medium text-stone-600">Sample exchange · {example.occasion}</figcaption>
            <blockquote className="mt-3 font-serif text-2xl md:text-3xl leading-tight text-stone-900">“{example.request}”</blockquote>
            <p className="mt-4 text-base leading-relaxed text-stone-700"><strong>Roz’s note</strong> · {example.reply}</p>
            <div className="mt-4"><KeynotePieces pieces={example.pieces} square /></div>
          </figure>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

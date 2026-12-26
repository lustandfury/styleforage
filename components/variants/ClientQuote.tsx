import React, { useRef } from 'react';
import { CLIENT_QUOTE as quote } from '../../data/clientQuote';
import { useReducedMotion } from '../sections/year/yearData';
import { useScrollDriven } from '../useScrollDriven';

/** Read by scrolling: from the quote's top reaching START down the screen to the figure's foot reaching END, or on a
 *  short screen its top reaching TOP, so the first line is still clear of the top bar as the last word lights */
const START = 0.85;
const END = 0.45;
const TOP = 0.08;
/** The words light one after another over this much of the scroll, each taking WORD; the name fades in over the rest */
const WORDS = 0.68;
const WORD = 0.12;
const NAME = 0.8;
/** An unread word's strength */
const DIM = 0.22;

const share = (p: number, from: number, length: number) => Math.min(1, Math.max(0, (p - from) / length));

/**
 * The words start pale and darken one by one as the page scrolls, then the name fades in. Scrolling back dims them
 * again only until the quote has been read once; after that it stays. With reduced motion it is plain text. The colours
 * are set on the words directly, so scrolling doesn't re-render.
 */
const Quote: React.FC = () => {
  const reduced = useReducedMotion();
  const figure = useRef<HTMLElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const name = useRef<HTMLElement>(null);
  const read = useRef(false);

  const light = (p: number) => {
    if (!line.current || !name.current) return;
    const words = Array.from(line.current.children) as HTMLElement[];
    words.forEach((word, i) => {
      const lit = share(p, (WORDS * i) / Math.max(1, words.length - 1), WORD);
      word.style.color = lit < 1 ? `rgb(28 25 23 / ${(DIM + (1 - DIM) * lit).toFixed(3)})` : '';
    });
    name.current.style.opacity = p < 1 ? share(p, NAME, 1 - NAME).toFixed(3) : '';
  };

  useScrollDriven(
    reduced,
    () => {
      if (read.current || !figure.current || !line.current) return;
      const vh = window.innerHeight;
      const top = line.current.getBoundingClientRect().top;
      const height = figure.current.getBoundingClientRect().bottom - top;
      const start = vh * START;
      const p = share(start - top, 0, start - Math.max(vh * END - height, vh * TOP));
      light(p);
      read.current = p === 1;
    },
    () => light(1),
  );

  return (
    <figure ref={figure} className="mt-14 border-t border-stone-300 pt-10 md:mt-20 md:pt-14">
      <blockquote className="max-w-[34ch] text-pretty font-serif text-[1.6rem] font-semibold leading-[1.2] text-stone-900 md:text-[2.25rem]">
        {/* Whole for screen readers, which can read separate words haltingly */}
        <span className="sr-only">“{quote.text}”</span>
        <span ref={line} className="block" aria-hidden>
          {`“${quote.text}”`.split(' ').map((word, i) => (
            <React.Fragment key={i}>
              {i > 0 && ' '}
              <span className="transition-colors duration-300 ease-out motion-reduce:transition-none">{word}</span>
            </React.Fragment>
          ))}
        </span>
      </blockquote>
      <figcaption ref={name} className="mt-5 text-[15px] text-stone-600 transition-opacity duration-300 ease-out motion-reduce:transition-none">
        <span className="font-semibold text-stone-900">{quote.name}</span>, {quote.job}
      </figcaption>
    </figure>
  );
};

/** One client's words, under the prices. A made-up quote never reaches the live site: see data/clientQuote.ts */
export const ClientQuote: React.FC = () => {
  if (!quote.real && !import.meta.env.DEV && !__PREVIEW__) return null;
  return <Quote />;
};

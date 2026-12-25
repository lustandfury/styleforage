import React from 'react';
import { CLIENT_QUOTE as quote } from '../../data/clientQuote';

/** One client's words, under the prices. A made-up quote never reaches the live site: see data/clientQuote.ts */
export const ClientQuote: React.FC = () => {
  if (!quote.real && !import.meta.env.DEV && !__PREVIEW__) return null;
  return (
    <figure className="mt-14 border-t border-stone-300 pt-10 md:mt-20 md:pt-14">
      {!quote.real && (
        <p className="mb-5 w-fit rounded-full border border-gold-700 px-3 py-1 text-[12px] font-semibold text-gold-700">
          Placeholder: not a real client, and hidden on the live site
        </p>
      )}
      <blockquote className="max-w-[34ch] text-pretty font-serif text-[1.6rem] font-semibold leading-[1.2] text-stone-900 md:text-[2.25rem]">
        “{quote.text}”
      </blockquote>
      <figcaption className="mt-5 text-[15px] text-stone-600">
        <span className="font-semibold text-stone-900">{quote.name}</span>, {quote.job}
      </figcaption>
    </figure>
  );
};

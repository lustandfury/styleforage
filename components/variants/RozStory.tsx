import React from 'react';

/**
 * Roz's story on /d, opening with "Roz in the S": a big black S (Playfair Display, SIL OFL, the serif the page
 * already loads, drawn as a shape) with Roz's cutout standing in front of it, boots just below its bottom curve,
 * and the story's first lines wrapping beside it. Read whole by screen readers; the picture is decoration.
 */

// The lead has to open with an S: the big one is its first letter. It is bold (Dec 27): the whole idea in one line.
// It says who Roz is and how she works (Dec 28): "Style Forage starts with you" was about the service, in a section about her
const LEAD = 'Stylist Roz Costanzo starts with you: what you like, what you’d never wear, and how you want to come across.';
const P1 = 'She tells you honestly what works, and sometimes that’s a piece you wouldn’t have picked yourself.';
const P2 =
  'She was a stylist for Sharp Magazine in Toronto, and did PR for food and fashion brands at boutique agency The PR Department. Now she lives in Dundas, Ontario, where she’s known for always looking put together. She works with a small circle of clients, so she remembers what worked last time and what’s coming up next.';

const S = { d: 'M253 0Q318 0 354.0 13.0Q390 26 415 40Q427 47 434.5 50.5Q442 54 449 54Q459 54 463.5 43.0Q468 32 471 10H494Q493 31 491.5 59.0Q490 87 489.5 133.0Q489 179 489 254H466Q462 199 440.5 147.0Q419 95 381.5 61.0Q344 27 292 27Q248 27 219.0 51.0Q190 75 190 120Q190 157 208.0 183.5Q226 210 264.5 239.0Q303 268 366 312Q411 343 447.5 374.0Q484 405 506.0 444.0Q528 483 528 538Q528 605 490.5 649.0Q453 693 391.0 714.5Q329 736 256 736Q188 736 147.5 724.0Q107 712 79 699Q57 685 45 685Q35 685 30.5 696.0Q26 707 23 729H0Q2 703 2.5 668.5Q3 634 3.5 579.0Q4 524 4 439H27Q31 509 49.5 570.0Q68 631 106.5 668.5Q145 706 209 706Q246 706 272.5 694.5Q299 683 314.0 661.0Q329 639 329 608Q329 566 310.0 534.5Q291 503 258.5 475.5Q226 448 183 420Q136 388 95.0 356.0Q54 324 29.5 284.0Q5 244 5 189Q5 123 40.0 81.5Q75 40 132.0 20.0Q189 0 253 0Z', w: 528, h: 736 };

const RozInS: React.FC = () => (
  <span className="relative float-left mr-4 mt-1 block h-[13rem] w-[8.5rem] md:h-[17rem] md:w-[11rem]">
    <svg viewBox={`-8 -8 ${S.w + 16} ${S.h + 16}`} className="absolute inset-0 h-full w-full" aria-hidden>
      <path d={S.d} fill="#1c1917" />
    </svg>
    <img
      src="/images/roz-transparent-640h.webp"
      width={307}
      height={640}
      alt=""
      loading="lazy"
      decoding="async"
      className="absolute bottom-[-2%] left-[52%] h-[88%] w-auto max-w-none -translate-x-1/2"
    />
  </span>
);

export const RozStory: React.FC<{ sign: React.ReactNode }> = ({ sign }) => (
  <div className="relative mx-auto max-w-[30rem] font-serif text-[1.15rem] leading-[1.5] text-stone-800 md:text-[1.25rem] lg:mx-0">
    <p>
      <span className="sr-only">{LEAD} {P1}</span>
      <span aria-hidden>
        <RozInS />
        <strong className="font-semibold text-stone-900">{LEAD.slice(1)}</strong> {P1}
      </span>
    </p>
    <p className="mt-4 clear-left text-pretty">{P2}</p>
    <div className="mt-5 flex">{sign}</div>
  </div>
);

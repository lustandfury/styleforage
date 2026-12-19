import React from 'react';

/**
 * MOCKS for /d's Roz story: variations on "Roz in the S" (her cutout standing inside a big S, part of the letter
 * passing in front of her), picked live with the switcher under ?cap=N (see CapPicker in BehindStory). Once one is
 * chosen, keep it and delete the rest and the picker.
 *
 * The S outlines are Playfair Display (SIL OFL), the serif the page already loads, drawn as shapes so the letter can
 * be layered: S behind, Roz, then a clipped copy of the S in front.
 */

export const P1 =
  'Style Forage began as a blog more than a decade ago and grew, season by season, into the service it is today. The stylist behind it is Roz.';
const REST = P1.slice(1);
export const P2 =
  'She styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. Now she looks after a small circle of clients: she learns what suits you, remembers what’s coming up, and is honest about what works.';

type Glyph = { d: string; w: number; h: number };
const S400: Glyph = { d: 'M193 0Q243 0 269.0 11.5Q295 23 315 37Q327 44 334.5 47.5Q342 51 349 51Q359 51 363.5 40.0Q368 29 371 7H394Q393 24 391.5 47.5Q390 71 389.5 109.5Q389 148 389 211H366Q363 163 345.0 119.0Q327 75 292.5 47.0Q258 19 202 19Q149 19 114.5 51.0Q80 83 80 135Q80 180 103.0 210.5Q126 241 164.5 265.5Q203 290 248 318Q300 350 340.5 381.5Q381 413 404.5 451.0Q428 489 428 543Q428 607 399.0 649.0Q370 691 322.0 712.0Q274 733 216 733Q163 733 132.0 721.0Q101 709 79 696Q57 682 45 682Q35 682 30.5 693.0Q26 704 23 726H0Q2 705 2.5 676.5Q3 648 3.5 602.0Q4 556 4 486H27Q31 546 49.5 598.0Q68 650 106.5 681.5Q145 713 209 713Q242 713 271.5 699.5Q301 686 320.0 656.5Q339 627 339 580Q339 539 319.5 508.5Q300 478 265.0 451.5Q230 425 183 397Q136 368 95.0 338.0Q54 308 29.5 268.5Q5 229 5 173Q5 114 31.5 75.5Q58 37 101.0 18.5Q144 0 193 0Z', w: 428, h: 733 };
const S900: Glyph = { d: 'M253 0Q318 0 354.0 13.0Q390 26 415 40Q427 47 434.5 50.5Q442 54 449 54Q459 54 463.5 43.0Q468 32 471 10H494Q493 31 491.5 59.0Q490 87 489.5 133.0Q489 179 489 254H466Q462 199 440.5 147.0Q419 95 381.5 61.0Q344 27 292 27Q248 27 219.0 51.0Q190 75 190 120Q190 157 208.0 183.5Q226 210 264.5 239.0Q303 268 366 312Q411 343 447.5 374.0Q484 405 506.0 444.0Q528 483 528 538Q528 605 490.5 649.0Q453 693 391.0 714.5Q329 736 256 736Q188 736 147.5 724.0Q107 712 79 699Q57 685 45 685Q35 685 30.5 696.0Q26 707 23 729H0Q2 703 2.5 668.5Q3 634 3.5 579.0Q4 524 4 439H27Q31 509 49.5 570.0Q68 631 106.5 668.5Q145 706 209 706Q246 706 272.5 694.5Q299 683 314.0 661.0Q329 639 329 608Q329 566 310.0 534.5Q291 503 258.5 475.5Q226 448 183 420Q136 388 95.0 356.0Q54 324 29.5 284.0Q5 244 5 189Q5 123 40.0 81.5Q75 40 132.0 20.0Q189 0 253 0Z', w: 528, h: 736 };
const SI900: Glyph = { d: 'M684 7Q674 33 657.0 82.5Q640 132 625 211H605Q608 197 609.5 182.0Q611 167 611 156Q611 115 593.5 86.5Q576 58 544.0 42.5Q512 27 467 27Q424 27 391.5 49.0Q359 71 359 124Q359 158 375.0 190.5Q391 223 416.5 255.0Q442 287 470.5 319.5Q499 352 524.5 385.5Q550 419 566.0 456.0Q582 493 582 534Q582 589 553.0 627.5Q524 666 479.0 690.0Q434 714 384.0 725.0Q334 736 291 736Q239 736 206.0 731.0Q173 726 149.0 715.5Q125 705 97 690Q87 684 78.0 679.5Q69 675 63 675Q50 675 42.0 686.0Q34 697 20 729H0Q9 707 19.0 678.0Q29 649 41.0 603.5Q53 558 68 489H88Q83 504 80.5 526.5Q78 549 79 567Q82 640 125.0 676.5Q168 713 242 713Q312 713 335.5 686.5Q359 660 359 621Q359 579 344.5 542.5Q330 506 307.0 473.5Q284 441 258.5 409.5Q233 378 210.0 346.0Q187 314 172.5 278.5Q158 243 158 203Q158 150 182.5 112.0Q207 74 247.0 49.0Q287 24 333.0 12.0Q379 0 421 0Q492 0 534.0 17.5Q576 35 598 46Q606 50 616.0 55.0Q626 60 631 60Q645 60 664 7Z', w: 684, h: 736 };

const INK = '#1c1917';
const GOLD = '#9a7228';

const SPath: React.FC<{ s: Glyph; fill: string; stroke?: string; className?: string; style?: React.CSSProperties }> = ({
  s,
  fill,
  stroke,
  className = '',
  style,
}) => (
  <svg viewBox={`-8 -8 ${s.w + 16} ${s.h + 16}`} className={className} style={style} aria-hidden>
    <path d={s.d} fill={fill} stroke={stroke} strokeWidth={stroke ? 5 : 0} />
  </svg>
);

type Mock = {
  name: string;
  s: Glyph;
  fill: string;
  stroke?: string;
  front: string; // clip-path for the copy of the S drawn in front of Roz
  box: string; // size of the floated letter
  roz: string; // Roz's size and position inside it
  src?: string;
  rozStyle?: React.CSSProperties;
  sBox?: string; // where the S sits in the box (default: fills it)
};

// The bottom curve of the S passes in front of her boots. The cut runs across the S only at its sides, clear of
// her, so the two copies meet without a visible seam.
const FRONT = 'inset(79% 0 0 0)';
const BOX = 'h-[13rem] w-[9.4rem] md:h-[17rem] md:w-[12.3rem]'; // the S's own proportions
const ROZ = 'bottom-[5%] left-[52%] h-[84%]'; // boots just behind the bottom curve

export const MOCKS: Mock[] = [
  { name: 'Black S (the one you picked)', s: S900, fill: INK, front: FRONT, box: BOX, roz: ROZ },
  { name: 'Spine across her', s: S900, fill: INK, front: 'polygon(20% 26%, 82% 26%, 82% 72%, 20% 72%)', box: BOX, roz: ROZ },
  { name: 'She steps out of it', s: S900, fill: INK, front: FRONT, box: 'h-[14.5rem] w-[8.6rem] md:h-[19rem] md:w-[11.3rem]', sBox: 'top-[18%]', roz: 'bottom-[4%] left-[50%] h-[100%]' },
  { name: 'Full height', s: S900, fill: INK, front: FRONT, box: 'h-[17rem] w-[12.3rem] md:h-[21rem] md:w-[15.2rem]', roz: ROZ },
  { name: 'Thin Didone S', s: S400, fill: INK, front: FRONT, box: 'h-[13rem] w-[7.7rem] md:h-[17rem] md:w-[10.1rem]', roz: 'bottom-[5%] left-[50%] h-[84%]' },
  { name: 'Italic S', s: SI900, fill: INK, front: FRONT, box: 'h-[13rem] w-[12.1rem] md:h-[17rem] md:w-[15.8rem]', roz: 'bottom-[5%] left-[48%] h-[84%]' },
  { name: 'Gold S', s: S900, fill: GOLD, front: FRONT, box: BOX, roz: ROZ },
  { name: 'Deep sage S', s: S900, fill: '#455c45', front: FRONT, box: BOX, roz: ROZ },
  { name: 'Sand S (soft)', s: S900, fill: '#e4d6bf', front: FRONT, box: BOX, roz: ROZ },
  { name: 'Outline S', s: S900, fill: '#ffffff', stroke: INK, front: FRONT, box: BOX, roz: ROZ },
  {
    name: 'Black S, soft shadow',
    s: S900,
    fill: INK,
    front: FRONT,
    box: BOX,
    roz: ROZ,
    rozStyle: { filter: 'drop-shadow(10px 6px 10px rgba(0,0,0,0.45))' },
  },
  { name: 'Black S, other photo', s: S900, fill: INK, front: FRONT, box: BOX, roz: ROZ, src: '/images/roz-transparent-2.webp' },
];

export const CAPS = MOCKS.map((m) => m.name);

const RozInS: React.FC<{ m: Mock }> = ({ m }) => (
  <span className={`relative float-left mr-4 mt-1 block ${m.box}`}>
    <span className={`absolute inset-x-0 bottom-0 ${m.sBox ?? 'top-0'}`}>
      <SPath s={m.s} fill={m.fill} stroke={m.stroke} className="absolute inset-0 h-full w-full" />
    </span>
    <img
      src={m.src ?? '/images/roz-transparent.webp'}
      alt=""
      className={`absolute max-w-none -translate-x-1/2 ${m.roz}`}
      style={m.rozStyle}
    />
    <span className={`absolute inset-x-0 bottom-0 ${m.sBox ?? 'top-0'}`} style={{ clipPath: m.front }}>
      <SPath s={m.s} fill={m.fill} stroke={m.stroke} className="absolute inset-0 h-full w-full" />
    </span>
  </span>
);

const body = 'font-serif text-[1.15rem] leading-[1.5] text-stone-800 md:text-[1.25rem]';

export const RozStory: React.FC<{ variant: number; sign: React.ReactNode }> = ({ variant, sign }) => {
  const m = MOCKS[variant] ?? MOCKS[0];
  return (
    <div className={`relative mx-auto max-w-[30rem] lg:mx-0 ${body}`}>
      <p>
        <span className="sr-only">{P1}</span>
        <span aria-hidden>
          <RozInS m={m} />
          {REST}
        </span>
      </p>
      <p className="mt-4">{P2}</p>
      <div className="mt-5 flex">{sign}</div>
    </div>
  );
};

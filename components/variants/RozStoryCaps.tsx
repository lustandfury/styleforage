import React from 'react';

/**
 * MOCKS for /d's Roz story: thirteen drop-cap treatments of "Style Forage began as a blog…", picked live with the
 * switcher under ?cap=N (see CapPicker). Once one is chosen, keep it, delete the rest, this file's unused assets
 * (/images/roz/cap-s-contour.png) and the picker.
 *
 * The S outlines below are Playfair Display (SIL OFL), the same face the page loads from Google Fonts, set at
 * weight 400 and 900, for the treatments that need the letter as a shape rather than as text.
 */

export const P1 =
  'Style Forage began as a blog more than a decade ago and grew, season by season, into the service it is today. The stylist behind it is Roz.';
const REST = P1.slice(1);
export const P2 =
  'She styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. Now she looks after a small circle of clients: she learns what suits you, remembers what’s coming up, and is honest about what works.';

const S400 = { d: 'M193 0Q243 0 269.0 11.5Q295 23 315 37Q327 44 334.5 47.5Q342 51 349 51Q359 51 363.5 40.0Q368 29 371 7H394Q393 24 391.5 47.5Q390 71 389.5 109.5Q389 148 389 211H366Q363 163 345.0 119.0Q327 75 292.5 47.0Q258 19 202 19Q149 19 114.5 51.0Q80 83 80 135Q80 180 103.0 210.5Q126 241 164.5 265.5Q203 290 248 318Q300 350 340.5 381.5Q381 413 404.5 451.0Q428 489 428 543Q428 607 399.0 649.0Q370 691 322.0 712.0Q274 733 216 733Q163 733 132.0 721.0Q101 709 79 696Q57 682 45 682Q35 682 30.5 693.0Q26 704 23 726H0Q2 705 2.5 676.5Q3 648 3.5 602.0Q4 556 4 486H27Q31 546 49.5 598.0Q68 650 106.5 681.5Q145 713 209 713Q242 713 271.5 699.5Q301 686 320.0 656.5Q339 627 339 580Q339 539 319.5 508.5Q300 478 265.0 451.5Q230 425 183 397Q136 368 95.0 338.0Q54 308 29.5 268.5Q5 229 5 173Q5 114 31.5 75.5Q58 37 101.0 18.5Q144 0 193 0Z', w: 428, h: 733 };
const S900 = { d: 'M253 0Q318 0 354.0 13.0Q390 26 415 40Q427 47 434.5 50.5Q442 54 449 54Q459 54 463.5 43.0Q468 32 471 10H494Q493 31 491.5 59.0Q490 87 489.5 133.0Q489 179 489 254H466Q462 199 440.5 147.0Q419 95 381.5 61.0Q344 27 292 27Q248 27 219.0 51.0Q190 75 190 120Q190 157 208.0 183.5Q226 210 264.5 239.0Q303 268 366 312Q411 343 447.5 374.0Q484 405 506.0 444.0Q528 483 528 538Q528 605 490.5 649.0Q453 693 391.0 714.5Q329 736 256 736Q188 736 147.5 724.0Q107 712 79 699Q57 685 45 685Q35 685 30.5 696.0Q26 707 23 729H0Q2 703 2.5 668.5Q3 634 3.5 579.0Q4 524 4 439H27Q31 509 49.5 570.0Q68 631 106.5 668.5Q145 706 209 706Q246 706 272.5 694.5Q299 683 314.0 661.0Q329 639 329 608Q329 566 310.0 534.5Q291 503 258.5 475.5Q226 448 183 420Q136 388 95.0 356.0Q54 324 29.5 284.0Q5 244 5 189Q5 123 40.0 81.5Q75 40 132.0 20.0Q189 0 253 0Z', w: 528, h: 736 };

const pf: React.CSSProperties = { fontFamily: "'Playfair Display', serif" };
const gold = '#9a7228';

export const CAPS = [
  'Current',
  'Didone + small caps',
  'Hanging italic',
  'Tall condensed S',
  'Text hugs the S',
  'Roz in the S',
  'Portrait in the S',
  'Leopard print S',
  'Editor’s letter',
  'Raised initial',
  'Ghost outline',
  'Boxed initial',
  'Gold foil',
  'Offset print',
] as const;

const body = 'font-serif text-[1.15rem] leading-[1.5] text-stone-800 md:text-[1.25rem]';
const currentCap =
  'first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-serif first-letter:text-[3.6rem] first-letter:font-semibold first-letter:leading-[0.8] first-letter:text-[#9a7228]';

const SPath: React.FC<{ s: typeof S400; className?: string; style?: React.CSSProperties; stretch?: boolean }> = ({
  s,
  className = '',
  style,
  stretch,
}) => (
  <svg
    viewBox={`0 0 ${s.w} ${s.h}`}
    preserveAspectRatio={stretch ? 'none' : 'xMidYMid meet'}
    className={className}
    style={style}
    aria-hidden
  >
    <path d={s.d} fill="currentColor" />
  </svg>
);

/** The first paragraph: read whole by screen readers, drawn as cap + the rest. */
const Lead: React.FC<{ cap: React.ReactNode; rest?: React.ReactNode; className?: string }> = ({
  cap,
  rest = REST,
  className = '',
}) => (
  <p className={className}>
    <span className="sr-only">{P1}</span>
    <span aria-hidden>
      {cap}
      {rest}
    </span>
  </p>
);

const smallCapsRest = (
  <>
    <span className="text-[0.8em] font-semibold uppercase tracking-[0.14em] text-stone-900">tyle Forage began</span>
    {REST.slice('tyle Forage began'.length)}
  </>
);

export const RozStory: React.FC<{ variant: number; sign: React.ReactNode }> = ({ variant, sign }) => {
  const second = <p className="mt-4">{P2}</p>;
  const signOff = <div className="mt-5 flex">{sign}</div>;
  const wrap = (lead: React.ReactNode, extra?: { before?: React.ReactNode; after?: React.ReactNode; className?: string }) => (
    <div className={`relative mx-auto max-w-[30rem] lg:mx-0 ${body} ${extra?.className ?? ''}`}>
      {extra?.before}
      {lead}
      {second}
      {extra?.after ?? signOff}
    </div>
  );

  switch (variant) {
    // 1. Jane Fonda: a tall, thin Didone S, the opening words in spaced small caps
    case 1:
      return wrap(
        <Lead
          cap={<span style={pf} className="float-left mr-3 mt-[0.08em] text-[6.4em] font-normal leading-[0.72] text-stone-900">S</span>}
          rest={smallCapsRest}
        />,
      );
    // 2. Fritz Quadrata f: a big italic S hanging into the margin
    case 2:
      return wrap(
        <Lead
          cap={
            <span style={pf} className="float-left mr-2 mt-[0.04em] text-[7.5em] italic leading-[0.72] text-stone-900 lg:-ml-[0.16em]">
              S
            </span>
          }
        />,
      );
    // 3. Fashion poster J: a Didone S drawn tall and narrow, standing the full height of the opening
    case 3:
      return wrap(
        <Lead
          cap={<SPath s={S400} stretch className="float-left mr-4 mt-1.5 h-[16rem] w-[5.25rem] text-stone-900 md:h-[18.5rem] md:w-[6rem]" />}
        />,
      );
    // 4. The G poster: the lines run right up against the curves of the S
    case 4:
      return wrap(
        <Lead
          cap={
            <img
              src="/images/roz/cap-s-contour.png"
              alt=""
              className="float-left mr-1 h-[10.5rem] w-auto md:h-[12.5rem]"
              style={{ shapeOutside: 'url(/images/roz/cap-s-contour.png)', shapeMargin: '0.6rem', shapeImageThreshold: 0.4 }}
            />
          }
        />,
      );
    // 5. W / B posters: Roz stands in the S, its lower curve passing in front of her
    case 5:
      return wrap(
        <Lead
          cap={
            <span className="relative float-left mr-4 mt-1 block h-[13rem] w-[8.5rem] md:h-[17rem] md:w-[11rem]">
              <SPath s={S900} className="absolute inset-0 h-full w-full text-stone-900" />
              <img
                src="/images/roz-transparent.webp"
                alt=""
                className="absolute bottom-[-2%] left-[52%] h-[88%] max-w-none -translate-x-1/2"
              />
              <SPath s={S900} className="absolute inset-0 h-full w-full text-stone-900" style={{ clipPath: 'inset(58% 0 0 0)' }} />
            </span>
          }
        />,
      );
    // 6. A photograph of Roz seen through a heavy S
    case 6:
      return wrap(
        <Lead
          cap={
            <span
              style={{ ...pf, backgroundImage: 'url(/images/roz.webp)', backgroundSize: '135%', backgroundPosition: '64% 18%' }}
              className="float-left mr-3 mt-[0.05em] bg-clip-text text-[9.2em] font-black leading-[0.72] text-transparent"
            >
              S
            </span>
          }
        />,
      );
    // 7. The floral R, in Roz's own leopard print (from her blouse in her portrait)
    case 7:
      return wrap(
        <Lead
          cap={
            <span
              style={{ ...pf, backgroundImage: 'url(/images/roz.webp)', backgroundSize: '520%', backgroundPosition: '22% 100%' }}
              className="float-left mr-3 mt-[0.05em] bg-clip-text text-[7.4em] font-black leading-[0.72] text-transparent"
            >
              S
            </span>
          }
        />,
      );
    // 8. Editor's letter: a standfirst, her portrait, the initial, and a signature with her name and title
    case 8:
      return wrap(
        <Lead cap={<span style={pf} className="float-left mr-3 mt-[0.06em] text-[5.6em] leading-[0.72] text-stone-900">S</span>} />,
        {
          before: (
            <div className="mb-6 flex items-end justify-between gap-4 border-b border-stone-300 pb-4">
              <p style={pf} className="leading-none text-stone-900">
                <span className="block text-[1.35rem] italic">A note from</span>
                <span className="mt-1 block text-[1.55rem] uppercase tracking-[0.16em]">the stylist</span>
              </p>
              <img src="/images/roz.webp" alt="" className="h-[4.5rem] w-[4.5rem] object-cover object-[60%_20%] grayscale" />
            </div>
          ),
          after: (
            <div className="mt-5">
              {sign}
              <p className="mt-1 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-500">
                Roz · Founder &amp; stylist
              </p>
            </div>
          ),
        },
      );
    // 9. Headline Style: a raised initial standing on the first line, in a soft Fraunces
    case 9:
      return wrap(
        <Lead
          cap={
            <span
              style={{ fontFamily: "'Fraunces', serif", fontVariationSettings: '"SOFT" 100, "WONK" 1, "opsz" 144', color: gold }}
              className="text-[4.6em] font-semibold leading-[0.85]"
            >
              S
            </span>
          }
        />,
      );
    // 10. A huge italic S in a gold hairline, behind the opening lines
    case 10:
      return wrap(
        <Lead
          className="relative"
          cap={
            <>
              <span
                style={{ ...pf, WebkitTextStroke: `1.25px ${gold}` }}
                className="pointer-events-none absolute -left-[0.04em] -top-[0.3em] md:-left-[0.22em] -z-0 select-none text-[17em] italic leading-none text-transparent"
              >
                S
              </span>
              <span className="relative">S</span>
            </>
          }
          rest={<span className="relative">{REST}</span>}
        />,
      );
    // 11. A woodblock initial: white S in a black square
    case 11:
      return wrap(
        <Lead
          cap={
            <span className="float-left mr-3 mt-[0.3em] flex h-[4.4em] w-[4.4em] items-center justify-center bg-stone-900">
              <span style={pf} className="text-[3.3em] leading-none text-white">
                S
              </span>
            </span>
          }
        />,
      );
    // 12. A heavy S in metallic gold
    case 12:
      return wrap(
        <Lead
          cap={
            <span
              style={{
                ...pf,
                backgroundImage:
                  'linear-gradient(140deg, #7a5418 0%, #c9a159 26%, #f3dc9f 42%, #a77c2e 58%, #e8c983 74%, #8a6420 100%)',
                filter: 'drop-shadow(0 1px 0 rgba(90,60,10,0.25))',
              }}
              className="float-left mr-3 mt-[0.05em] bg-clip-text text-[6.4em] font-black leading-[0.72] text-transparent"
            >
              S
            </span>
          }
        />,
      );
    // 13. A heavy black S printed slightly off its sage shadow
    case 13:
      return wrap(
        <Lead
          cap={
            <span
              style={{ ...pf, textShadow: '0.05em 0.045em 0 #b4c5b4' }}
              className="float-left mr-4 mt-[0.05em] text-[6.4em] font-black leading-[0.72] text-stone-900"
            >
              S
            </span>
          }
        />,
      );
    default:
      return wrap(<p className={currentCap}>{P1}</p>);
  }
};

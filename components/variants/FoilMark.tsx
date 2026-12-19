import React from 'react';

/**
 * The hand-and-apple mark in the card's gold foil, for use on the page (/d). The line art is thin, so keep it at
 * least ~80px tall; below that it turns to a smudge. Decorative: size it with a height class.
 */
const ART = "url('/images/illustrations/pick-the-ripe-apple.svg')";
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.35' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='2.4' intercept='-.7'/%3E%3CfeFuncG type='linear' slope='2.4' intercept='-.7'/%3E%3CfeFuncB type='linear' slope='2.4' intercept='-.7'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";
const FOIL = 'linear-gradient(112deg, #6f561c 0%, #a98a3a 22%, #d8bb64 40%, #f1de9a 48%, #c9aa52 56%, #937632 72%, #6f561c 86%, #b3963f 100%)';

export const FoilMark: React.FC<{ className?: string }> = ({ className = 'h-24' }) => (
  <span
    aria-hidden
    className={`inline-block aspect-[329/693] ${className}`}
    style={{
      background: `${GRAIN} 0 0 / 90px 90px, ${FOIL}`,
      backgroundBlendMode: 'overlay, normal',
      WebkitMask: `${ART} center / contain no-repeat`,
      mask: `${ART} center / contain no-repeat`,
      filter: 'drop-shadow(0 -0.4px 0 rgb(60 45 10 / .35)) drop-shadow(0 0.6px 0 rgb(255 255 255 / .9))',
    }}
  />
);

/**
 * The wordmark with the two-apple sprig set between the words, in foil, standing a little taller than the caps.
 * Spacing is optical: the tracking after STYLE is cancelled (letter-spacing also pads the last letter), and the
 * sprig sits a touch left because its left leaf is a thin line and reads lighter than the apples on its right.
 * Inherits font size, so it works in the header and anywhere else.
 */
const SPRIG = "url('/images/mark/two-apples.svg')";
export const Wordmark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span className={`inline-flex items-center whitespace-nowrap ${className}`}>
    <span className="mr-[-0.14em]">Style</span>
    <span
      aria-hidden
      className="mx-[0.24em] inline-block h-[1.38em] aspect-[245/329] translate-x-[0.05em] -translate-y-[0.04em]"
      style={{
        background: `${GRAIN} 0 0 / 60px 60px, ${FOIL}`,
        backgroundBlendMode: 'overlay, normal',
        WebkitMask: `${SPRIG} center / contain no-repeat`,
        mask: `${SPRIG} center / contain no-repeat`,
      }}
    />
    <span>Forage</span>
  </span>
);

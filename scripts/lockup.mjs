/**
 * The Style Forage lockup for generated images, drawn as on the site: STYLE, the apples, FORAGE, on one line
 * (components/variants/FoilMark.tsx), or with `hand` the footer's full lockup, the hand holding them (ReachMark.tsx).
 * The arm runs on below the words. Either cut it 2.67em down, as the footer's stage is, and put that cut on the
 * picture's bottom edge, a rule or a frame ('cut'), or draw the whole hand, to its closed end, as the top bar's hover
 * does, where it stands free ('whole').
 * Run a script that imports this with `npx tsx` (the art comes from a .ts file).
 */
import { readFileSync } from 'node:fs';
import { FRONT_FRUIT, FRUIT, FRUIT_STROKE, HAND_LINES, HAND_SILHOUETTE, SEEDS } from '../components/variants/markArt.ts';

const sprig = `data:image/svg+xml;base64,${readFileSync(new URL('../public/images/mark/two-apples.svg', import.meta.url)).toString('base64')}`;
const sheet = 'x="-40" y="-40" width="440" height="780"';

export const lockupCss = `
  .lockup { display: flex; justify-content: center; align-items: center; height: 1.38em; white-space: nowrap; font-weight: 600;
    line-height: 1; letter-spacing: .14em; text-transform: uppercase; }
  .lockup span { margin-right: -.14em; }
  .lockup i { display: inline-block; height: 1.38em; aspect-ratio: 245 / 329; margin: 0 .24em; translate: .05em -.04em; }
  .lockup i.sprig { background: currentColor; -webkit-mask: url("${sprig}") center / contain no-repeat; }
  .lockup svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .full-lockup { box-sizing: content-box; height: 2.67em; padding-top: .1em; overflow: hidden; }
  .full-lockup.whole { height: 2.93em; overflow: visible; }
`;

const handArt = `<svg viewBox="-5 -5 245 329"><defs><mask id="lockup-hand" maskUnits="userSpaceOnUse" ${sheet}>
  <path d="${FRUIT_STROKE}" fill="none" stroke="#fff" stroke-width="18"/><path d="${FRONT_FRUIT}" fill="#000"/>
  <g fill="#fff" stroke="#fff" stroke-linejoin="round"><path d="${FRUIT}" stroke-width="10"/><path d="${SEEDS}" stroke-width="4"/></g>
  <path d="${HAND_SILHOUETTE}" fill="#000"/><path d="${HAND_LINES}" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
</mask></defs><rect ${sheet} fill="currentColor" mask="url(#lockup-hand)"/></svg>`;

/** `size`: the words' font size in px. `hand`: false, 'cut' or 'whole'. One full lockup per picture (its mask has a
 *  fixed id). */
export function lockup({ size, hand = false }) {
  const row = `<div class="lockup"${hand ? '' : ` style="font-size:${size}px"`}><span>Style</span>${hand ? `<i>${handArt}</i>` : '<i class="sprig"></i>'}<span>Forage</span></div>`;
  return hand ? `<div class="full-lockup${hand === 'whole' ? ' whole' : ''}" style="font-size:${size}px">${row}</div>` : row;
}

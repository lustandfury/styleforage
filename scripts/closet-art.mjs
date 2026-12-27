/**
 * Draws the sample clients' closets (data/closet.ts): every piece twice, once as a phone photo taken at home and once as
 * the clean flat lay it becomes. Writes four sheets to public/images/closet/, one cell per piece in the list's order:
 * flat-women.webp, flat-men.webp (transparent) and snap-women.webp, snap-men.webp. Drawn, because the sample clients'
 * pieces have brands on them and our product photos are other makers' (docs/writing-style.md, "Keeping it true").
 *
 * Run by hand after changing a piece or the list: `npx tsx scripts/closet-art.mjs` (CHROME=/path/to/chrome to use your own
 * browser). Then raise ART in components/ui/FlatLay.tsx.
 */
import puppeteer from 'puppeteer';
import sharp from 'sharp';
import { CLOSETS, CLOSET_COLUMNS } from '../data/closet.ts';

const CELL = 220; // px in the sheet; pieces are drawn in a 200-unit box
const out = new URL('../public/images/closet/', import.meta.url);

/* ---------------------------------------------------------------- drawing */

const mix = (hex, other, t) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [a, b] = [p(hex), p(other)];
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};
const dark = (c, t = 0.25) => mix(c, '#0b0a10', t);
const light = (c, t = 0.2) => mix(c, '#ffffff', t);
/** How light a colour is, 0–1: pale cloth shows its texture and its creases less */
const pale = (c) => [1, 3, 5].reduce((sum, i, k) => sum + parseInt(c.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0) / 255;
const mirror = (s) => `${s}<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;

let uid = 0;
/**
 * One cloth piece: its outline filled, then shaded like cloth. `folds` are soft creases (dark, with a light edge beside
 * them), `weave` the texture, `sheen` how strongly it catches the light, `over` crisp details on top, kept inside.
 */
const cloth = (d, fill, { folds = [], weave = 'fine', sheen = 0.5, over = '', edge = 0.34, pattern = '' } = {}) => {
  const id = `c${uid++}`;
  const crease = folds.map((f) => `<path d="${f}"/>`).join('');
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>
  <path d="${d}" fill="${fill}"/>
  <g clip-path="url(#${id})">
    ${pattern}
    <rect width="200" height="200" filter="url(#${weave})" opacity="${(0.62 - pale(fill) * 0.42).toFixed(2)}" style="mix-blend-mode:multiply"/>
    <g fill="none" stroke="#fff" stroke-width="5" opacity="${sheen * 0.5}" filter="url(#soft)" transform="translate(-3.5 0)" style="mix-blend-mode:soft-light">${crease}</g>
    <g fill="none" stroke="#05040a" stroke-width="3.6" opacity="${(0.34 - pale(fill) * 0.16).toFixed(2)}" filter="url(#soft)">${crease}</g>
    <path d="${d}" fill="none" stroke="#05040a" stroke-width="7" opacity="${(edge * (1.1 - pale(fill) * 0.55)).toFixed(2)}" filter="url(#soft)"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-width="1.3" opacity="${sheen * 0.35}" transform="translate(.9 1)"/>
    ${over}
  </g>`;
};
const seam = (d, c, w = 0.8, o = 0.55) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
const stitch = (d, c, o = 0.8) => `<path d="${d}" fill="none" stroke="${c}" stroke-width=".9" stroke-dasharray="2.2 1.3" opacity="${o}"/>`;
const button = (x, y, c, r = 1.9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - 0.5}" cy="${y - 0.6}" r="${r * 0.45}" fill="#fff" opacity=".28"/>`;
const cast = (d, o = 0.4) => `<path d="${d}" fill="#05040a" opacity="${o}" filter="url(#soft)"/>`;

/* Tops, jackets, coats ------------------------------------------------- */

const blazer = (c, { men = false, buttons = men ? 2 : 1, btn = dark(c, 0.55), lining = dark(c, 0.45), weave = 'wool' } = {}) => {
  const body = men
    ? 'M82 24 54 37C56 62 60 88 59 112L53 179Q76 187 101 184 125 187 147 179L141 112C140 88 144 62 146 37L118 24Z'
    : 'M84 24 59 36C61 60 68 78 68 97 68 121 56 143 52 177Q75 186 101 183 126 186 148 177C144 143 132 121 132 97 132 78 139 60 141 36L116 24Z';
  const sleeve = men
    ? 'M55 36.5C40 42 35 58 33 86L25 163Q34 169 44 166L58 104C62 84 61 58 55 36.5Z'
    : 'M60 35.5C46 41 41 56 38 84L28 160Q36 166 45 163L62 102C66 82 65 56 60 35.5Z';
  const open = men ? 112 : 104;
  const lapel = `M83 22C78 30 73 40 71 50L82 54.5 77 63C82 82 91 99 100.5 ${open + 3}L101 ${open - 6}C94 88 88 58 87 26Z`;
  return `${mirror(cloth(sleeve, dark(c, 0.07), { weave, folds: ['M52 60C48 88 44 120 36 160', 'M58 74 44 92'], over: [0, 1, 2].map((i) => button(men ? 42 - i : 43 - i, (men ? 158 : 155) - i * 5, btn, 1.2)).join('') }))}
  <path d="M82 24Q100 31 118 24C115 58 111 90 101 ${open + 4}C90 90 85 58 82 24Z" fill="${lining}"/>${cloth('M81 23Q100 17 119 23L116 31Q100 36 84 31Z', dark(c, 0.1), { weave, edge: 0.3 })}
  <rect x="96.5" y="35" width="7" height="3.6" rx=".6" fill="#e9e2d2" opacity=".85"/>
  ${cloth(`${body.replace('Z', '')}C113 58 109 88 101 ${open}C92 88 87 58 84 24Z`, c, {
    weave,
    folds: ['M64 60C70 86 70 112 62 172', 'M136 60C130 86 130 112 138 172', `M100 ${open}C94 130 84 150 82 182`, 'M112 128C116 146 118 160 118 182'],
    over: `${seam(`M101 ${open}C102 ${open + 26} 102 ${open + 50} ${men ? 103 : 104} 186`, dark(c, 0.6), 1.3, 0.8)}
      ${mirror(seam(men ? 'M72 74C74 104 71 130 70 142' : 'M76 72C80 98 76 120 73 138', dark(c, 0.45), 0.8, 0.5))}
      ${mirror(`<path d="M${men ? 62 : 63} ${men ? 139 : 137}L${men ? 86 : 85} ${men ? 140 : 138.5} ${men ? 86 : 85} ${men ? 147 : 145} ${men ? 61.5 : 62} ${men ? 146 : 143.5}Z" fill="${dark(c, 0.09)}" stroke="${dark(c, 0.5)}" stroke-width=".7"/>`)}
      ${men ? `<path d="M116 74 131 71 131.5 74.5 116.5 77.5Z" fill="${dark(c, 0.12)}" stroke="${dark(c, 0.45)}" stroke-width=".5"/>` : ''}`,
  })}
  ${mirror(cast(lapel, 0.32))}
  ${mirror(cloth(lapel, light(c, 0.05), { weave, edge: 0.2, folds: ['M84 30C84 60 92 90 100 108'], over: seam('M71 50 82 54.5 77 63', dark(c, 0.6), 1, 0.7) }))}
  ${mirror(cloth('M84.5 21.2Q80.5 22 79.5 26C77 32 74.5 38 73 43L84 47 89.5 31Z', light(c, 0.08), { weave, edge: 0.25 }))}
  ${Array.from({ length: buttons }, (_, i) => button(103.5, open + 6 + i * 21, btn, 2.3)).join('')}`;
};

const coat = (c, { belt = false, double = false, men = false } = {}) => {
  const body = 'M86 14 63 24C66 48 69 66 68 86L58 186Q80 193 101 191 122 193 142 186L132 86C131 66 134 48 137 24L114 14Z';
  const lapel = 'M85 12C79 20 74 30 71 41L82 46 78 54C84 70 92 82 101 92L101 84C93 68 88 42 88 15Z';
  const b = dark(c, 0.55);
  return `${mirror(cloth('M64 23.5C50 29 45 44 43 70L36 142Q44 148 53 145L66 90C70 68 69 42 64 23.5Z', dark(c, 0.07), { weave: 'wool', folds: ['M57 48C52 76 50 110 44 140'], over: belt || double ? seam('M37 130 55 133', b, 2.4, 0.5) : '' }))}
  <path d="M84 14Q100 21 116 14C114 44 110 72 101 92C91 72 86 44 84 14Z" fill="${dark(c, 0.5)}"/>${cloth('M83 13Q100 7 117 13L114 21Q100 26 86 21Z', dark(c, 0.1), { weave: 'wool', edge: 0.3 })}
  <rect x="96.5" y="25" width="7" height="3.4" rx=".6" fill="#e9e2d2" opacity=".85"/>
  ${cloth(`${body.replace('Z', '')}C112 44 108 70 101 88C93 70 88 44 86 14Z`, c, {
    weave: 'wool',
    folds: ['M72 60C76 100 70 140 66 184', 'M128 60C124 100 130 140 134 184', 'M96 104C90 134 86 160 84 188', 'M112 112C116 140 118 166 118 188'],
    over: `${seam('M101 88C103 120 104 150 106 192', dark(c, 0.6), 1.3, 0.8)}
      ${mirror(`<path d="M67 124 82 121 83 137 67 140Z" fill="${dark(c, 0.07)}" stroke="${dark(c, 0.45)}" stroke-width=".7"/>`)}
      ${double ? [98, 134].map((y) => button(92, y, b, 2.2) + button(112, y, b, 2.2)).join('') : men ? [98, 116, 134].map((y) => button(104, y, b, 2.2)).join('') : ''}`,
  })}
  ${mirror(cast(lapel, 0.32))}${mirror(cloth(lapel, light(c, 0.05), { weave: 'wool', edge: 0.2, over: seam('M71 41 82 46 78 54', dark(c, 0.6), 1, 0.7) }))}
  ${mirror(cloth('M86 11Q82 12 81 16C78 22 75.5 28 74 34L85 38 90.5 21Z', light(c, 0.08), { weave: 'wool', edge: 0.25 }))}
  ${belt ? `${cast('M66 98H134V110H66Z', 0.35)}${cloth('M67 97Q101 102 133 97L134 107Q101 112 66 107Z', dark(c, 0.06), { weave: 'wool' })}
    ${cloth('M96 100 110 101 118 142 108 145Z', dark(c, 0.1), { weave: 'wool' })}${double ? `<rect x="93" y="97.5" width="13" height="13" rx="1.5" fill="none" stroke="${dark(c, 0.62)}" stroke-width="2.2"/>` : cloth('M94 98 106 99 104 111 93 110Z', dark(c, 0.04), { weave: 'wool' })}` : ''}`;
};

/** Zipped jackets: leather, suede, and the field jacket with its four pockets */
const zipped = (c, { weave = 'fine', sheen = 0.9, field = false, collar = c } = {}) => {
  const hem = field ? 172 : 150;
  const metal = '#b9b4a8';
  return `${mirror(cloth(`M59 40C44 47 40 64 38 90L31 ${field ? 158 : 150}Q40 ${field ? 164 : 156} 50 ${field ? 160 : 152}L62 104C66 84 65 60 59 40Z`, dark(c, 0.06), { weave, sheen, folds: ['M54 62C50 92 46 120 40 152', 'M60 78 45 92', 'M57 92 42 108'], over: seam(field ? 'M32 148 52 151' : 'M32 140 52 143', dark(c, 0.5), 1, 0.6) }))}
  <path d="M84 28Q100 36 116 28L113 48 100 52 87 48Z" fill="${dark(c, 0.55)}"/><rect x="96.5" y="36" width="7" height="3.4" rx=".6" fill="#e9e2d2" opacity=".85"/>
  ${cloth(`M84 30 58 41C61 66 64 84 63 104L61 ${hem}Q100 ${hem + 6} 139 ${hem}L137 104C136 84 139 66 142 41L116 30 100 52Z`, c, {
    weave, sheen,
    folds: [`M68 64C74 92 72 120 68 ${hem}`, `M132 64C126 92 128 120 132 ${hem}`, `M90 70C86 100 88 124 86 ${hem}`, `M112 78C116 104 114 126 116 ${hem}`],
    over: `${seam(`M100 52V${hem + 6}`, field ? dark(c, 0.55) : metal, field ? 1.3 : 2.2, 0.95)}${field ? '' : seam(`M100 52V${hem + 6}`, '#57534e', 0.7, 0.9)}
      ${field ? mirror(`<path d="M68 72H91V94H68Z" fill="${dark(c, 0.05)}" stroke="${dark(c, 0.45)}" stroke-width=".8"/><path d="M67 71H92V79L79.5 82 67 79Z" fill="${light(c, 0.05)}" stroke="${dark(c, 0.45)}" stroke-width=".8"/><path d="M66 126H93V160H66Z" fill="${dark(c, 0.05)}" stroke="${dark(c, 0.45)}" stroke-width=".8"/><path d="M65 125H94V134L79.5 138 65 134Z" fill="${light(c, 0.05)}" stroke="${dark(c, 0.45)}" stroke-width=".8"/>${button(79.5, 78, dark(c, 0.5), 1.5)}${button(79.5, 133, dark(c, 0.5), 1.5)}`)
        : `${mirror(seam('M72 112 86 126', metal, 1.5, 0.8))}${seam(`M61 ${hem - 9}Q100 ${hem - 3} 139 ${hem - 9}`, dark(c, 0.6), 1, 0.7)}${mirror(seam('M62 62Q82 68 98 64', dark(c, 0.5), 0.9, 0.5))}`}`,
  })}
  ${mirror(cast('M84 27 73 44 90 58 100 50Z', 0.35))}${mirror(cloth(field ? 'M85 25 76 40 88 52 100 48 90 32Z' : 'M84 25 70 44 84 66 100 54 89 34Z', light(collar, 0.07), { weave, sheen, edge: 0.25 }))}`;
};

const shirt = (c, { pattern = '', btn = '#efece6', soft = false } = {}) => {
  const f = soft ? ['M74 60C84 90 78 130 72 176', 'M88 52C94 92 92 130 90 180', 'M126 60C116 90 122 130 128 176', 'M112 52C108 92 110 130 112 180'] : ['M70 74C78 104 74 140 70 176', 'M130 74C122 104 126 140 130 176', 'M90 96C88 128 90 150 88 180'];
  const s = soft ? 0.95 : 0.4;
  return `${mirror(cloth('M61 39C46 45 40 60 37 88L28 154Q37 160 48 157L62 106C67 84 66 58 61 39Z', dark(c, 0.03), { sheen: s, pattern: pattern && `<g transform="rotate(10 45 100)">${pattern}</g>`, folds: ['M55 64C50 92 46 122 40 150', 'M60 78 46 94'], over: seam('M30 143 50 147', dark(c, 0.4), 0.9, 0.6) + button(43, 151, btn, 1.2) }))}
  <path d="M83 25Q100 19 117 25L110 44 100 50 90 44Z" fill="${dark(c, 0.2)}"/>${cloth('M83 24.5Q100 18 117 24.5L114 31Q100 35 86 31Z', dark(c, 0.06), { edge: 0.25, sheen: s, pattern })}<rect x="96.5" y="35.5" width="7" height="3.4" rx=".6" fill="#8c8478" opacity=".7"/>
  ${cloth('M84 27 60 39C62 66 65 92 64 116L60 176Q80 184 100 180 120 184 140 176L136 116C135 92 138 66 140 39L116 27 100 48Z', c, {
    sheen: s, pattern, folds: f,
    over: `${seam('M95.5 50V182', dark(c, 0.35), 0.7, 0.5)}${seam('M104.5 50V182', dark(c, 0.35), 0.7, 0.5)}
      ${[62, 82, 102, 122, 142, 162].map((y) => button(100, y, soft ? dark(c, 0.15) : btn, 1.5) + `<circle cx="100" cy="${y}" r="1.7" fill="none" stroke="${dark(c, 0.4)}" stroke-width=".4" opacity=".7"/>`).join('')}
      ${soft ? '' : `<path d="M112 78H129V97L120.5 100 112 97Z" fill="none" stroke="${dark(c, 0.35)}" stroke-width=".7" opacity=".55"/>`}`,
  })}
  ${mirror(cast('M85 24 78 40 90 57 100 47Z', 0.22))}${mirror(cloth('M86.5 22.5Q82.5 23 81.5 27L77 38 89 55 100 45 91.5 31Z', light(c, 0.12), { sheen: s, edge: 0.2, pattern: pattern && `<g transform="rotate(38 88 40)">${pattern}</g>`, over: seam('M79 38 89 52 98 44', dark(c, 0.3), 0.6, 0.5) }))}`;
};

const tee = (c, { polo = false } = {}) => `${mirror(cloth('M64 38 40 52 26 86Q38 96 52 96L66 74Z', dark(c, 0.03), { folds: ['M58 56 44 88', 'M64 62 54 90'], over: seam('M28.5 81Q40 90 54 91', dark(c, 0.35), 0.7, 0.5) }))}
  <path d="M82 31Q100 44 118 31L113 46 100 50 87 46Z" fill="${dark(c, 0.18)}"/><rect x="96.5" y="38.5" width="7" height="3.4" rx=".6" fill="#8c8478" opacity=".7"/>
  ${cloth(`M82 30 62 39C64 70 66 100 65 126L63 174Q100 181 137 174L135 126C134 100 136 70 138 39L118 30${polo ? 'L100 50Z' : 'C114 48 86 48 82 30Z'}`, c, {
    folds: ['M70 84C78 112 74 144 72 172', 'M130 84C122 112 128 144 128 172', 'M96 104C92 130 98 150 94 176', 'M66 68 86 84'],
    over: `${polo ? `${seam('M96 50V88H104V50', dark(c, 0.35), 0.8, 0.6)}${button(100, 62, dark(c, 0.3), 1.4)}${button(100, 76, dark(c, 0.3), 1.4)}` : seam('M79 32C84 53 116 53 121 32', dark(c, 0.35), 0.8, 0.5)}${seam('M63.5 168Q100 175 136.5 168', dark(c, 0.35), 0.7, 0.45)}`,
  })}
  ${polo ? cloth('M83 28.5Q100 22 117 28.5L114 35Q100 39 86 35Z', dark(c, 0.07), { edge: 0.25 }) + mirror(`${cast('M84 27 77 43 91 56 100 48Z', 0.22)}${cloth('M86 26.5Q82 27 81 31L76 41 90 54 100 47 91.5 34Z', dark(c, 0.04), { edge: 0.22 })}`) : ''}`;

const knit = (c) => {
  const rib = dark(c, 0.12);
  return `${mirror(`${cloth('M63 39C47 45 41 60 38 88L30 146 49 151 63 106C68 84 68 58 63 39Z', dark(c, 0.05), { weave: 'knit', folds: ['M56 64C50 94 48 118 42 146', 'M62 80 47 96'] })}${cloth('M30.5 143 50 148 47 162Q38 164 28 158Z', rib, { weave: 'rib', edge: 0.25 })}`)}
  <path d="M83 30Q100 40 117 30L112 43 100 46 88 43Z" fill="${dark(c, 0.45)}"/><rect x="96.5" y="36" width="7" height="3.4" rx=".6" fill="#e9e2d2" opacity=".85"/>
  ${cloth('M83 29 61 39C63 68 66 96 65 120L63 164H137L135 120C134 96 137 68 139 39L117 29C113 46 87 46 83 29Z', c, { weave: 'knit', folds: ['M70 82C78 110 74 138 72 162', 'M130 82C122 110 126 138 128 162', 'M98 110C94 132 100 146 96 162', 'M66 66 84 82'] })}
  ${cloth('M63 163H137L135 177Q100 181 65 177Z', rib, { weave: 'rib', edge: 0.25 })}
  ${cloth('M83 29C87 47 113 47 117 29L122 31C117 54 83 54 78 31Z', rib, { weave: 'rib', edge: 0.22 })}`;
};

/* Bottoms --------------------------------------------------------------- */

const trousers = (c, { wide = false, denim = false } = {}) => {
  const leg = wide
    ? 'M72 16H128C130 34 133 52 136 80L148 184Q126 189 106 185L100 74 94 185Q74 189 52 184L64 80C67 52 70 34 72 16Z'
    : 'M72 16H128C131 36 132 56 132 84L129 184Q117 188 105 185L100 72 95 185Q83 188 71 184L68 84C68 56 69 36 72 16Z';
  const gold = '#c08a4e';
  const m = wide ? [88, 74] : [85, 83];
  return cloth(leg, c, {
    weave: denim ? 'denim' : 'wool',
    folds: denim ? ['M98 62 84 74', 'M102 62 116 74', 'M74 108 92 112', 'M126 108 108 112', 'M75 116 90 119', 'M72 174 92 177', 'M128 174 108 177'] : ['M98 60 88 74', 'M102 60 112 74', wide ? 'M70 100C68 130 62 160 62 186' : 'M74 100 76 184', wide ? 'M130 100C132 130 138 160 138 186' : 'M126 100 124 184'],
    over: `${denim ? mirror('<ellipse cx="83" cy="92" rx="8" ry="40" fill="#fff" opacity=".2" filter="url(#wash)"/>') : mirror(`${seam(`M${m[0]} 30 ${m[1]} 187`, light(c, 0.35), 1.1, 0.3)}${seam(`M${m[0] + 1.2} 30 ${m[1] + 1.2} 187`, dark(c, 0.6), 0.9, 0.4)}`)}
      <path d="M71 16H129L130 26H70Z" fill="${dark(c, 0.1)}"/>${seam('M70 26.5H130', dark(c, 0.55), 0.9, 0.7)}
      ${seam('M100 26V72', dark(c, 0.55), 1, 0.7)}${denim ? stitch('M107 27C108 44 106 54 100 60', gold) : ''}
      ${mirror(denim ? `${seam('M72 38Q84 40 88 27', dark(c, 0.55), 1, 0.7)}${stitch('M71.5 41Q86 42 90.5 27', gold)}` : seam('M74 27 69 50', dark(c, 0.55), 1, 0.7))}
      ${mirror([78, 92].map((x) => `<rect x="${x}" y="15" width="2.6" height="13" fill="${dark(c, 0.2)}"/>`).join(''))}
      ${button(100, 21, denim ? '#a9762f' : dark(c, 0.55), 2)}
      ${denim ? `${stitch('M60 180H140', gold, 0.7)}<path d="M100 72 95 185M100 72 105 185" stroke="${dark(c, 0.5)}" stroke-width="1.2" opacity=".6"/>` : ''}`,
  });
};

const skirt = (c, { pleats = false } = {}) => pleats
  ? cloth('M74 30H126L152 168Q100 180 48 168Z', c, { sheen: 0.9, folds: [], over: `${Array.from({ length: 13 }, (_, i) => { const t = i / 12; const x1 = 75 + t * 50; const x2 = 50 + t * 100; return seam(`M${x1} 40 ${x2} 178`, dark(c, 0.55), 1.5, 0.55) + seam(`M${x1 + 1.5} 40 ${x2 + 3} 178`, light(c, 0.5), 1.3, 0.4); }).join('')}<path d="M73 30H127L128.5 41H71.5Z" fill="${dark(c, 0.14)}"/>${seam('M71.5 41H128.5', dark(c, 0.6), 0.9, 0.7)}` })
  : cloth('M75 28H125C133 50 137 74 136 100L131 172Q100 178 69 172L64 100C63 74 67 50 75 28Z', c, { weave: 'wool', sheen: 0.7, folds: ['M82 50C76 90 78 130 78 172', 'M118 50C124 90 122 130 122 172'], over: `<path d="M74 28H126L129 38H71Z" fill="${dark(c, 0.16)}"/>${seam('M71 38.5H129', dark(c, 0.6), 0.9, 0.7)}${mirror(seam('M86 39 84 58', dark(c, 0.6), 0.9, 0.6))}${seam('M100 140V176', dark(c, 0.7), 1.2, 0.8)}` });

/* Shoes: one from the side, drawn twice ------------------------------------ */

const pair = (one, { scale = 0.9, up = 0 } = {}) => {
  const at = (x, y) => `translate(${x} ${y + up}) scale(${scale})`;
  return `<g transform="${at(20, -8)}">${one}</g><g opacity=".32" transform="${at(4, 27)}" filter="url(#soft)" style="mix-blend-mode:multiply"><g filter="url(#ink)">${one}</g></g><g transform="${at(0, 26)}">${one}</g>`;
};
const LOW = 'M26 116C24 98 28 84 36 82 46 90 62 90 76 80 92 92 116 97 140 101 160 104 172 110 172 124L170 130H28Z';

const loafer = (c) => pair(`${cloth(LOW, c, { weave: 'leather', sheen: 1, folds: ['M78 84C86 98 88 112 84 126', 'M130 102C138 110 142 118 142 128'], over: `<path d="M36 82C46 92 62 92 76 80 70 98 44 100 32 92Z" fill="${dark(c, 0.62)}"/>${seam('M104 95C116 102 138 104 160 113', dark(c, 0.6), 1.1, 0.7)}<path d="M76 80C86 88 98 92 108 95L98 120 74 112Z" fill="${dark(c, 0.14)}"/>${seam('M108 95 98 120 74 112', dark(c, 0.65), 1, 0.7)}${seam('M84 100 100 104', dark(c, 0.8), 2.6, 0.8)}<ellipse cx="150" cy="110" rx="14" ry="4" fill="#fff" opacity=".28" filter="url(#wash)" transform="rotate(10 150 110)"/>` })}
  <path d="M26 128H171Q174 128 173 133L171 135H58V142H27Z" fill="${dark(c, 0.72)}"/>`);

const laced = (c, { brogue = false } = {}) => pair(`${cloth('M26 116C24 96 28 80 36 76 48 84 66 82 80 70 94 86 116 95 140 100 162 104 174 110 174 124L172 130H28Z', c, { weave: 'leather', sheen: 1, folds: ['M84 80C92 98 92 112 90 126', 'M134 101C142 110 144 118 144 128'], over: `<path d="M36 76C48 86 66 84 80 70 74 92 44 96 32 88Z" fill="${dark(c, 0.62)}"/><path d="M80 70C90 82 104 90 118 94L108 112C96 108 84 104 74 96Z" fill="${dark(c, 0.12)}"/>${seam('M118 94 108 112C96 108 84 104 74 96', dark(c, 0.65), 1, 0.7)}${[0, 1, 2, 3].map((i) => seam(`M${83 + i * 8} ${81 + i * 4.5} ${79 + i * 8} ${91 + i * 4.5}`, dark(c, 0.75), 2, 0.85)).join('')}${brogue ? `${stitch('M138 100C132 112 134 122 142 129', light(c, 0.35), 0.9)}${stitch('M52 96C56 108 54 120 50 129', light(c, 0.35), 0.9)}` : seam('M140 100C134 112 136 122 142 129', dark(c, 0.6), 1.1, 0.7)}<ellipse cx="155" cy="110" rx="12" ry="4" fill="#fff" opacity=".3" filter="url(#wash)" transform="rotate(12 155 110)"/>` })}
  <path d="M26 128H173Q176 128 175 133L173 135H60V143H27Z" fill="${dark(c, 0.75)}"/>`);

const sneaker = (c, { accent = dark(c, 0.12), sole = '#f7f5f1', runner = false } = {}) => pair(`${cloth('M25 112C22 92 26 78 36 74 46 84 64 82 80 66 92 84 116 94 138 99 162 103 174 110 174 124H26Z', c, { weave: runner ? 'knit' : 'leather', sheen: 0.6, folds: ['M86 82C94 98 94 110 92 122', 'M130 98C138 106 142 114 142 124'], over: `<path d="M36 74C46 86 64 84 80 66 74 90 42 94 30 86Z" fill="${dark(c, 0.3)}"/><path d="M80 66C90 80 104 88 120 93L112 108C98 104 84 98 74 90Z" fill="${accent}"/>${[0, 1, 2, 3].map((i) => seam(`M${84 + i * 8.5} ${77 + i * 4.6} ${79 + i * 8.5} ${89 + i * 4.6}`, runner ? '#f3f1ec' : '#ffffff', 2.6, 1)).join('')}<path d="M25 92 42 94 44 122H24Z" fill="${accent}"/>${seam('M42 94 44 122', dark(c, 0.4), 0.8, 0.6)}${seam('M140 99C134 108 134 116 138 124', dark(c, 0.35), 0.9, 0.6)}${runner ? seam('M52 118C68 100 90 112 118 112', dark(c, 0.45), 4, 0.6) : ''}` })}
  <path d="M23 118Q100 124 175 118C178 128 176 ${runner ? 142 : 138} 168 ${runner ? 142 : 138}H32C22 ${runner ? 142 : 138} 21 128 23 118Z" fill="${sole}"/><path d="M22 131Q100 135 176 130" stroke="#5c564e" stroke-width="1" opacity=".35" fill="none"/><path d="M23 119Q100 125 175 119" stroke="#5c564e" stroke-width="1" opacity=".5" fill="none"/>`);

const pump = (c) => pair(`<path d="M29 84C29 104 33 124 33 145H39.5C41 126 48 112 60 104L50 82Z" fill="${dark(c, 0.3)}"/>
  <path d="M44 70C62 98 96 118 124 100L118 116C90 122 56 108 38 82Z" fill="${dark(c, 0.5)}"/>
  ${cloth('M27 72C24 88 30 100 44 103 66 107 84 126 106 138 128 145 160 144 178 140 180 131 168 124 154 117 141 110 132 104 126 97 116 112 98 114 84 106 66 96 54 82 46 68 40 63 30 64 27 72Z', c, { weave: 'leather', sheen: 1, folds: ['M34 80C52 94 78 114 106 126'], over: `<ellipse cx="146" cy="121" rx="16" ry="3.5" fill="#fff" opacity=".38" filter="url(#wash)" transform="rotate(24 146 121)"/>` })}
  <path d="M96 132C118 146 154 147 179 140L178.5 143.5C154 151 116 150 92 132Z" fill="${dark(c, 0.75)}"/>`, { up: -4 });

const boot = (c, { shaft = 52, heel = true, gusset = false } = {}) => pair(`${cloth(`M42 ${shaft}Q64 ${shaft - 5} 86 ${shaft}C86 74 88 86 98 92 116 100 146 102 162 110 170 114 172 120 171 130H40C38 104 44 80 42 ${shaft}Z`, c, { weave: 'leather', sheen: 1, folds: ['M46 88 78 80', 'M44 98 86 92', `M64 ${shaft}C62 80 60 100 62 128`, 'M120 102C130 110 134 118 134 128'], over: `${gusset ? `<path d="M58 ${shaft - 3}H76C76 76 74 92 68 100 60 92 58 76 58 ${shaft - 3}Z" fill="${dark(c, 0.5)}"/>` : seam(`M52 ${shaft}C54 82 50 104 50 128`, dark(c, 0.6), 1.3, 0.7)}${seam(`M42 ${shaft + 2}Q64 ${shaft - 3} 86 ${shaft + 2}`, dark(c, 0.6), 1, 0.6)}<ellipse cx="146" cy="112" rx="14" ry="4" fill="#fff" opacity=".3" filter="url(#wash)" transform="rotate(14 146 112)"/>` })}
  <path d="M39 128H171Q174 128 173 133L171 135H72L66 ${heel ? 150 : 143}H42Z" fill="${dark(c, 0.72)}"/>`, shaft < 30 ? { scale: 0.92, up: -2 } : { up: -6 });

/* The pieces ------------------------------------------------------------- */

const stripes = `<g fill="#27365a">${Array.from({ length: 34 }, (_, i) => `<rect x="${i * 6}" width="1.9" height="200"/>`).join('')}</g>`;
const checks = `<g opacity=".62">${Array.from({ length: 13 }, (_, i) => `<rect x="${i * 16 + 2}" width="5.5" height="200" fill="#2f4368" opacity=".6"/><rect y="${i * 16 + 2}" width="200" height="5.5" fill="#2f4368" opacity=".6"/><rect x="${i * 16 + 12}" width="1.1" height="200" fill="#9b4a35"/><rect y="${i * 16 + 12}" width="200" height="1.1" fill="#9b4a35"/>`).join('')}</g>`;
const NAVY = '#27324b';

const shared = {
  'white-tee': () => tee('#f4f2ee'),
  'white-shirt': () => shirt('#f6f5f3'),
  jeans: () => trousers('#4a688f', { denim: true }),
  'brown-loafers': () => loafer('#7d4a2a'),
  'white-sneakers': () => sneaker('#f3f1ed', { accent: '#e3dfd8' }),
};
const DRAW = {
  women: {
    ...shared,
    'navy-jacket': () => blazer(NAVY),
    'grey-blazer': () => blazer('#8c8f96'),
    'cream-blazer': () => blazer('#ebe1cf', { btn: '#a58c68' }),
    'leather-jacket': () => zipped('#262428', { weave: 'leather', sheen: 1.3 }),
    'camel-coat': () => coat('#b98a58', { belt: true }),
    trench: () => coat('#cdbb9a', { belt: true, double: true }),
    'striped-shirt': () => shirt('#f4f3f1', { pattern: stripes }),
    'blush-blouse': () => shirt('#dfbfb2', { soft: true }),
    'navy-knit': () => knit('#2d3a58'),
    'new-knit': () => knit('#d9cdba'),
    'navy-trousers': () => trousers(NAVY, { wide: true }),
    'black-trousers': () => trousers('#2a282b', { wide: true }),
    'stone-trousers': () => trousers('#d6cab5'),
    'pencil-skirt': () => skirt('#2b292d'),
    'pleated-skirt': () => skirt('#8a5a44', { pleats: true }),
    'black-heels': () => pump('#29272a'),
    'tan-heels': () => pump('#c39a74'),
    'ankle-boots': () => boot('#2a282a', { shaft: 58 }),
    'tall-boots': () => boot('#5b3a28', { shaft: 26 }),
  },
  men: {
    ...shared,
    'navy-jacket': () => blazer(NAVY, { men: true }),
    'grey-blazer': () => blazer('#83868d', { men: true }),
    'camel-blazer': () => blazer('#b58d5f', { men: true, btn: '#5b3d22' }),
    'field-jacket': () => zipped('#a88c66', { field: true, sheen: 0.4, weave: 'wool' }),
    'suede-jacket': () => zipped('#7b5138', { weave: 'wool', sheen: 0.4 }),
    overcoat: () => coat('#4c4e55', { men: true }),
    'white-polo': () => tee('#f4f2ee', { polo: true }),
    'blue-shirt': () => shirt('#b9cce6'),
    'checked-shirt': () => shirt('#eef0f3', { pattern: checks }),
    'new-knit': () => knit('#b9b3aa'),
    'navy-trousers': () => trousers(NAVY),
    'grey-trousers': () => trousers('#84868c'),
    'dark-trousers': () => trousers('#3b2f29'),
    chinos: () => trousers('#c2a77e'),
    'black-jeans': () => trousers('#2e2d31', { denim: true }),
    'brown-boots': () => boot('#6b4128', { shaft: 60, heel: false, gusset: true }),
    'black-oxfords': () => laced('#29272a'),
    brogues: () => laced('#8a5530', { brogue: true }),
    'grey-runners': () => sneaker('#8f939b', { accent: '#5f636b', runner: true }),
  },
};

/* ------------------------------------------------------------- the two views */

const turb = (id, freq, scale, extra = '') => `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${scale} 0 0 0 ${-scale * 0.42}"/>${extra}</filter>`;
const DEFS = `<defs>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.6"/></filter>
  <filter id="wash" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
  ${turb('fine', '.9 .9', 0.35)}${turb('wool', '.75 .55', 0.8)}${turb('knit', '.55 .16', 1.1)}${turb('rib', '.45 .008', 1.9)}${turb('denim', '.8 .35', 1.1)}${turb('leather', '.38 .38', 0.55)}
  <filter id="ink"><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .07  0 0 0 0 .05  0 0 0 1 0"/></filter>
  <filter id="grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="9"/><feColorMatrix type="saturate" values="0"/></filter>
</defs>`;

/** At home, on a phone: the piece on its hanger against a wardrobe door, or shoes on the floor; evening light, a bit crooked */
const snapshot = (art, row, i) => {
  const shoes = row === 3;
  const tilt = [-3.5, 2.5, -1.8, 4, -2.6, 1.6][(i * 5 + row) % 6];
  const drop = [0, 3, -2, 2, -3, 1][(i + row) % 6];
  const wall = ['#c9bda9', '#b7a78f', '#cfc5b4'][(i + row) % 3];
  const seamX = [22, 172, 40, 158, 12, 186][(i * 2 + row) % 6];
  const room = shoes
    ? `<rect width="200" height="200" fill="#94714f"/>${[0, 1, 2, 3, 4].map((k) => `<rect y="${k * 42 - 6}" width="200" height="40" fill="${['#9a7753', '#8d6a49', '#a07d59', '#91704e', '#987551'][k]}"/><path d="M0 ${k * 42 + 35}H200" stroke="#4d3521" stroke-width="1.8" opacity=".6"/>`).join('')}<rect width="200" height="200" filter="url(#wool)" opacity=".5"/>`
    : `<rect width="200" height="200" fill="${wall}"/><path d="M${seamX} 0V200" stroke="#5d5040" stroke-width="2.4" opacity=".6"/><path d="M${seamX + 3} 0V200" stroke="#fff" stroke-width="1.5" opacity=".35"/><rect x="${seamX > 100 ? 30 : 60}" y="-20" width="${seamX > 100 ? 118 : 116}" height="180" fill="none" stroke="#6b5d4a" stroke-width="1.8" opacity=".35"/>`;
  const hanger = shoes ? '' : `<path d="M100 26V14C100 6 112 6 112 -2 112 -9 103 -12 98 -7" fill="none" stroke="#6f6a63" stroke-width="3"/>${row === 2
    ? '<path d="M56 22H144" stroke="#7a5b3c" stroke-width="6" stroke-linecap="round"/><path d="M78 18V30M122 18V30" stroke="#55514b" stroke-width="5"/>'
    : '<path d="M52 44Q100 8 148 44" fill="none" stroke="#7a5b3c" stroke-width="7" stroke-linecap="round"/>'}`;
  const place = `translate(100 ${108 + drop}) rotate(${shoes ? tilt * 3 : tilt}) scale(${shoes ? 0.86 : 0.88}) translate(-100 -100)`;
  return `${room}
    <g transform="${place}"><g transform="translate(9 9)" opacity=".5" filter="url(#blur)" style="mix-blend-mode:multiply"><g filter="url(#ink)">${art}</g></g>${hanger}${art}</g>
    <rect width="200" height="200" fill="#e0a25c" opacity=".24" style="mix-blend-mode:multiply"/>
    <rect width="200" height="200" fill="url(#lamp)" style="mix-blend-mode:multiply"/>
    <rect width="200" height="200" filter="url(#grain)" opacity=".13" style="mix-blend-mode:overlay"/>`;
};
const SNAP_DEFS = `<defs><radialGradient id="lamp" cx=".32" cy=".2" r="1.05"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#cdb9a0"/><stop offset="1" stop-color="#6c5a4a"/></radialGradient></defs>`;

/** Drawn at twice the size and brought down, so the edges are smooth */
const shoot = async (page, svg) => {
  await page.setContent(`<style>*{margin:0}html,body{background:transparent}svg{display:block;isolation:isolate}</style><svg width="${CELL}" height="${CELL}" viewBox="0 0 200 200">${svg}</svg>`);
  return sharp(await page.screenshot({ omitBackground: true, type: 'png' })).resize(CELL, CELL).png().toBuffer();
};

await Promise.all(Object.keys(CLOSETS).map(async (side) => {
  // A browser each: a tab in the background never finishes a screenshot
  const browser = await puppeteer.launch({ headless: true, args: process.env.CHROME ? ['--no-sandbox'] : [], executablePath: process.env.CHROME });
  const page = await browser.newPage();
  await page.setViewport({ width: CELL, height: CELL, deviceScaleFactor: 2 });
  const sheets = { flat: [], snap: [] };
  for (const [row, { pieces }] of CLOSETS[side].entries()) {
    for (const [i, id] of pieces.entries()) {
      const art = DRAW[side][id]();
      const at = { left: i * CELL, top: row * CELL };
      sheets.flat.push({ input: await shoot(page, `${DEFS}${art}`), ...at });
      sheets.snap.push({ input: await shoot(page, `${DEFS}${SNAP_DEFS}${snapshot(art, row, i)}`), ...at });
    }
  }
  const size = { width: CLOSET_COLUMNS * CELL, height: CLOSETS[side].length * CELL };
  for (const [name, cells] of Object.entries(sheets)) {
    const { size: bytes } = await sharp({ create: { ...size, channels: 4, background: '#0000' } }).composite(cells)
      .webp({ quality: name === 'flat' ? 68 : 62, alphaQuality: 80, effort: 6 }).toFile(new URL(`${name}-${side}.webp`, out).pathname);
    console.log(`${name}-${side}.webp`, `${Math.round(bytes / 1024)} KB`);
  }
  await browser.close();
}));

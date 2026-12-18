/**
 * Renders the Executive Membership wallet pass's images from the site card's look, so the pass and the 3D
 * card on the home page read as one object (PRD: Style Forage digital member card).
 *
 *   npm run wallet:art
 *
 * Writes to design/wallet-pass/:
 *   apple/strip.png, strip@2x.png, strip@3x.png   375×123 pt banner behind the savings figure (storeCard)
 *   apple/logo.png,  logo@2x.png,  logo@3x.png    160×50 pt wordmark, top left
 *   apple/icon.png,  icon@2x.png,  icon@3x.png    29×29 pt, shown in notifications (the change message)
 *   google/hero.png                               1032×336 banner
 *   google/logo.png                               660×660, Google crops it to a circle
 *
 * The flat colours a pass accepts (background, text, labels) are in components/sections/memberCard.ts.
 * Set CHROME_PATH to use a Chrome other than Puppeteer's own.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { PASS_COLORS } from '../components/sections/memberCard.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'design', 'wallet-pass');
const apple = readFileSync(join(root, 'public/images/illustrations/pick-the-ripe-apple.svg'));
const appleMask = `url('data:image/svg+xml;base64,${apple.toString('base64')}')`;
// The font is bundled (not fetched), so the images render the same offline.
const font = readFileSync(join(root, 'node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2'));
const fontFace = `@font-face{font-family:'Cormorant Garamond';font-weight:600;src:url(data:font/woff2;base64,${font.toString('base64')}) format('woff2')}`;
const gold = 'linear-gradient(135deg, #fff0b3 0%, #d9ad4d 38%, #8e6826 65%, #f6d887 100%)';

// The card's brushed gunmetal at rest (WardrobeCard.css, --card-reflection: 44%), with its grain.
const metal = `
  background:
    repeating-linear-gradient(112deg, rgb(255 255 255 / .016) 0 1px, transparent 1px 4px),
    linear-gradient(119deg, #35434c -14%, #2e414b 31%, #233742 39%, #15252e 48%, #080e13 59%, #050507 93%, #15252e 100%);
`;

const medallion = (size) => `
  <i style="position:absolute;${size};background:${gold};
    -webkit-mask:${appleMask} center / contain no-repeat;mask:${appleMask} center / contain no-repeat"></i>`;

const art = {
  // The savings figure sits over the left of the banner, so the medallion keeps to the right.
  banner: (w, h) => `<div style="position:relative;width:${w}px;height:${h}px;${metal}">
    ${medallion(`right:${w * 0.07}px;top:${h * 0.12}px;height:${h * 0.76}px;width:${h * 0.42}px`)}</div>`,
  wordmark: (w, h) => `<div style="width:${w}px;height:${h}px;display:flex;align-items:center;
    white-space:nowrap;font:600 ${h * 0.36}px/1 'Cormorant Garamond',serif;letter-spacing:.06em;color:${PASS_COLORS.foreground}">STYLE FORAGE</div>`,
  badge: (w, h) => `<div style="position:relative;width:${w}px;height:${h}px;background:${PASS_COLORS.background}">
    ${medallion(`inset:${h * 0.12}px`)}</div>`,
};

const jobs = [
  ...[1, 2, 3].flatMap((s) => [
    ['apple', `strip${s > 1 ? `@${s}x` : ''}.png`, 'banner', 375, 123, s],
    ['apple', `logo${s > 1 ? `@${s}x` : ''}.png`, 'wordmark', 160, 50, s, true],
    ['apple', `icon${s > 1 ? `@${s}x` : ''}.png`, 'badge', 29, 29, s],
  ]),
  ['google', 'hero.png', 'banner', 1032, 336, 1],
  ['google', 'logo.png', 'badge', 660, 660, 1],
];

const browser = await puppeteer.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined,
  args: process.env.CHROME_PATH ? ['--no-sandbox'] : [] });
try {
  const page = await browser.newPage();
  for (const [platform, file, kind, w, h, scale, transparent] of jobs) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: scale });
    await page.setContent(`<!doctype html><html><head>
      <style>${fontFace}html,body{margin:0;background:transparent}</style></head>
      <body>${art[kind](w, h)}</body></html>`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    mkdirSync(join(out, platform), { recursive: true });
    await page.screenshot({ path: join(out, platform, file), omitBackground: !!transparent, clip: { x: 0, y: 0, width: w, height: h } });
    console.log(`design/wallet-pass/${platform}/${file}`);
  }
} finally {
  await browser.close();
}

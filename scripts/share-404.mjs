/**
 * Draws the 404 page's share image (public/images/share-404.jpg, 1200×630): its painting, wordmark and headline.
 * Run by hand after `npx vite build` (it borrows the built fonts): `npx tsx scripts/share-404.mjs`. Only when the
 * painting or the words change; then raise ?v= in vite.config.ts (notFoundPage).
 */
import { readFileSync, readdirSync } from 'node:fs';
import puppeteer from 'puppeteer';
import { lockup, lockupCss } from './lockup.mjs';

const root = new URL('..', import.meta.url);
const data = (path, type) => `data:${type};base64,${readFileSync(new URL(path, root)).toString('base64')}`;
const serif = readdirSync(new URL('dist/assets/fonts/', root)).find((f) => /^cormorant-garamond-latin-wght-normal/.test(f));

const html = `<style>
  @font-face { font-family: Cormorant; src: url(${data(`dist/assets/fonts/${serif}`, 'font/woff2')}); font-weight: 300 700; }
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #0b0704; color: #fff; font: 600 30px/1 Cormorant; text-align: center; }
  .painting { position: absolute; left: 0; top: -14px; width: 1200px; }
  .shade { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 52%, rgb(11 7 4 / .82) 78%, #0b0704); }
  h1 { position: absolute; inset: auto 0 84px; font-size: 74px; letter-spacing: -.02em; }
  .mark { position: absolute; inset: auto 0 34px; }
  ${lockupCss}
</style>
<img class="painting" src="${data('public/images/not-found/serpent.webp', 'image/webp')}">
<div class="shade"></div>
<h1>Someone took a bite out of this page.</h1>
<div class="mark">${lockup({ size: 28 })}</div>`;

const browser = await puppeteer.launch({ headless: true, args: process.env.CHROME ? ['--no-sandbox'] : [], executablePath: process.env.CHROME });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: new URL('public/images/share-404.jpg', root).pathname, type: 'jpeg', quality: 82 });
await browser.close();

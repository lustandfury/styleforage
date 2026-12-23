/**
 * Draws the home page's share image (public/images/share-home.jpg, 1200×630): a framed card with the full lockup, the
 * whole hand, over the tagline.
 * Run by hand after `npx vite build` (it borrows the built fonts): `npx tsx scripts/share-home.mjs`. Only when the
 * picture or the words change; then raise ?v= and check the alt text in index.html. The words match SHARE_TITLE in
 * pages/VariantD.tsx.
 */
import { readFileSync, readdirSync } from 'node:fs';
import puppeteer from 'puppeteer';
import { lockup, lockupCss } from './lockup.mjs';

const root = new URL('..', import.meta.url);
const data = (path, type) => `data:${type};base64,${readFileSync(new URL(path, root)).toString('base64')}`;
const fonts = readdirSync(new URL('dist/assets/fonts/', root));
const font = (name) => data(`dist/assets/fonts/${fonts.find((f) => f.startsWith(`${name}-latin-wght-normal`))}`, 'font/woff2');

const html = `<style>
  @font-face { font-family: Cormorant; src: url(${font('cormorant-garamond')}); font-weight: 300 700; }
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #f4f1ea; color: #1c1917; font-family: Cormorant; }
  .card, .inner { position: absolute; border: 1.5px solid #1c1917; }
  .card { inset: 28px; background: #fff; }
  .inner { inset: 40px; display: flex; flex-direction: column; justify-content: center; }
  h1 { margin-top: 30px; font: 600 62px/1.02 Cormorant; letter-spacing: -.02em; text-align: center; }
  h1 span { display: block; white-space: nowrap; }
  h1 span + span { color: #1f5fd6; }
  ${lockupCss}
</style>
<div class="card"></div>
<div class="inner">
  ${lockup({ size: 84, hand: 'whole' })}
  <h1><span>Impeccably dressed</span><span>for what’s next.</span></h1>
</div>`;

const browser = await puppeteer.launch({ headless: true, args: process.env.CHROME ? ['--no-sandbox'] : [], executablePath: process.env.CHROME });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(async () => {
  await document.fonts.ready;
});
await page.screenshot({ path: new URL('public/images/share-home.jpg', root).pathname, type: 'jpeg', quality: 86 });
await browser.close();

/**
 * Draws the home page's share image (public/images/share-home.jpg, 1200×630): the apple mark, the tagline and the
 * wordmark on the site's marble. Type only, centred, so a square crop still holds it.
 * Run by hand after `npx vite build` (it borrows the built fonts), only when the picture or the words change; then
 * raise ?v= and check the alt text in index.html. The words match SHARE_TITLE in pages/VariantD.tsx.
 */
import { readFileSync, readdirSync } from 'node:fs';
import puppeteer from 'puppeteer';

const root = new URL('..', import.meta.url);
const data = (path, type) => `data:${type};base64,${readFileSync(new URL(path, root)).toString('base64')}`;
const fonts = readdirSync(new URL('dist/assets/fonts/', root));
const font = (name) => data(`dist/assets/fonts/${fonts.find((f) => f.startsWith(`${name}-latin-wght-normal`))}`, 'font/woff2');
const sprig = data('public/images/mark/two-apples.svg', 'image/svg+xml');

const html = `<style>
  @font-face { font-family: Cormorant; src: url(${font('cormorant-garamond')}); font-weight: 300 700; }
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #fdfbf7; color: #1c1917; font-family: Cormorant;
    display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .marble { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .45; }
  .apples { position: relative; width: 104px; height: 140px; background: #1c1917;
    -webkit-mask: url("${sprig}") center / contain no-repeat; }
  h1 { position: relative; margin-top: 30px; font: 600 88px/1.02 Cormorant; letter-spacing: -.02em; text-align: center; }
  h1 span { display: block; white-space: nowrap; }
  h1 span + span { color: #1f5fd6; }
  .mark { position: relative; margin-top: 44px; padding-left: .34em; font: 600 25px/1 Cormorant; letter-spacing: .34em; text-transform: uppercase; }
</style>
<img class="marble" src="${data('public/images/textures/marble-1600.webp', 'image/webp')}">
<div class="apples"></div>
<h1><span>Impeccably dressed</span><span>for what’s next.</span></h1>
<p class="mark">Style Forage</p>`;

const browser = await puppeteer.launch({ headless: true, args: process.env.CHROME ? ['--no-sandbox'] : [], executablePath: process.env.CHROME });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => i.decode()));
});
await page.screenshot({ path: new URL('public/images/share-home.jpg', root).pathname, type: 'jpeg', quality: 86 });
await browser.close();

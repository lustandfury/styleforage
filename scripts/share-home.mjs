/**
 * Draws the home page's share image (public/images/share-home.jpg, 1200×630): a white framed card with the lockup over
 * the tagline, the two centred as one group. The words all sit inside the middle 630px, so a square crop still holds
 * them.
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
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #fff; color: #1c1917; font-family: Cormorant; }
  .frame { position: absolute; border: 1.5px solid #1c1917; }
  .group { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; padding-top: 16px; }  /* 16px: centres the ink, not the line boxes */
  h1 { margin-top: 40px; font: 600 84px/1 Cormorant; letter-spacing: -.02em; text-align: center; white-space: nowrap; }
  h1 span { display: block; }
  h1 span + span { color: #1f5fd6; }
  ${lockupCss}
</style>
<div class="frame" style="inset:28px"></div>
<div class="frame" style="inset:40px"></div>
<div class="group">
  ${lockup({ size: 46 })}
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

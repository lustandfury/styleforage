/**
 * Draws the home page's share image (public/images/share-home.jpg, 1200×630): wordmark, headline and line beside the
 * morning photo with its text. Run by hand after `npx vite build` (it borrows the built fonts), only when the picture or
 * the words change; then raise ?v= and check the alt text in index.html. The words match SHARE_TITLE and
 * SHARE_DESCRIPTION in pages/VariantD.tsx.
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
  @font-face { font-family: Inter; src: url(${font('inter')}); font-weight: 100 900; }
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #fdfbf7; color: #1c1917; font-family: Inter; }
  .copy { position: absolute; left: 80px; top: 0; bottom: 0; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; }
  .mark { display: flex; align-items: center; margin-bottom: 44px; font: 600 38px/1 Cormorant; letter-spacing: .14em; text-transform: uppercase; }
  .sprig { width: 1.1em; height: 1.5em; margin: 0 .22em 0 .08em; background: linear-gradient(135deg, #e8c766, #b8902f 45%, #8e6826 70%, #d9ad4d);
    -webkit-mask: url("${sprig}") center / contain no-repeat; }
  .eyebrow { font: 600 15px Inter; letter-spacing: .16em; text-transform: uppercase; color: #1f5fd6; }
  h1 { margin-top: 20px; font: 600 60px/1.04 Cormorant; letter-spacing: -.02em; white-space: nowrap; }
  h1 span { display: block; width: max-content; }
  h1 span + span { color: #1f5fd6; }
  .line { margin-top: 24px; font-size: 22px; color: #57534e; }
  .photo { position: absolute; right: 56px; top: 56px; width: 560px; height: 518px; border-radius: 24px; object-fit: cover; object-position: 58% 35%; }
  .note { position: absolute; right: 236px; bottom: 86px; width: 400px; display: flex; gap: 14px; padding: 16px 18px; border-radius: 18px;
    border: 1px solid rgb(255 255 255 / .6); background: rgb(255 255 255 / .9); backdrop-filter: blur(12px); box-shadow: 0 18px 40px -20px rgb(28 25 23 / .5);
    font-size: 16px; line-height: 1.4; color: #44403c; }
  .note img { flex: none; width: 44px; height: 44px; border-radius: 50%; }
  .from { display: flex; justify-content: space-between; align-items: baseline; color: #1c1917; font-weight: 700; }
  .from time { font-size: 13px; font-weight: 400; color: #78716c; }
</style>
<div class="copy">
  <div class="mark">Style<span class="sprig"></span>Forage</div>
  <p class="eyebrow">Personal image and wardrobe</p>
  <h1><span>Impeccably dressed.</span><span>No second guess.</span></h1>
  <p class="line">Your chief of style, a text away.</p>
</div>
<img class="photo" src="${data('public/images/morning-women.webp', 'image/webp')}">
<div class="note">
  <img src="${data('public/images/roz-avatar-112.webp', 'image/webp')}">
  <div><div class="from">Style Forage<time>7:12 AM</time></div>Brunch at 11: the cream knit and your white trainers. Rain later, so bring the new trench we picked last week.</div>
</div>`;

const browser = await puppeteer.launch({ headless: true, args: process.env.CHROME ? ['--no-sandbox'] : [], executablePath: process.env.CHROME });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(async () => {
  await document.fonts.ready;
  // The wordmark is as wide as the headline's widest line (less the space its letter spacing leaves after the last letter)
  const mark = document.querySelector('.mark');
  const widest = Math.max(...[...document.querySelectorAll('h1 span')].map((e) => e.getBoundingClientRect().width));
  const style = getComputedStyle(mark);
  const drawn = mark.getBoundingClientRect().width - parseFloat(style.letterSpacing);
  mark.style.fontSize = `${(parseFloat(style.fontSize) * widest) / drawn}px`;
});
await page.screenshot({ path: new URL('public/images/share-home.jpg', root).pathname, type: 'jpeg', quality: 84 });
await browser.close();

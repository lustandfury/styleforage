import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname } from 'node:path';
import { createServer } from 'node:http';
import puppeteer from 'puppeteer';
import { getPrerenderRoutes } from './routes.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = join(__dirname, '..', 'dist');
const PORT = 5123;
const SHELL = join(distDir, 'app.html');

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

// Analytics/tracking hosts to block during prerendering so the build doesn't fire real pageview events.
// Includes www.google.com because gtag beacons redirect /g/collect hits there, which also
// trips the page's CSP connect-src allowlist and shows up as a console error otherwise.
const BLOCKED_HOSTS = ['www.googletagmanager.com', 'www.google-analytics.com', 'www.google.com'];

// The one page that can open on the welcome, from /?welcome (the same rule as index.html's pre-paint script and App.tsx)
const HAS_WELCOME = /^\/$/;

/**
 * The welcome's first frame as plain HTML. The welcome (components/look/LookWelcome.tsx) is drawn by the
 * app, so a welcome link used to wait for all of its code before the photos, the largest paint, could appear. Here the
 * real component is rendered once and copied: its first frame, minus the photos (index.html's pre-paint script picks
 * a random pair, and the small script below fills it in), plus the wordmark's fitted sizes, which the component
 * measures at run time. It goes at the top of <body>, shown only while <html> has .sf-welcoming. The app's welcome
 * draws over it at the same place and removes it once its own photos are ready; a tap on it before then is kept.
 */
async function captureWelcome(browser) {
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => {
    window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
    window.cancelAnimationFrame = (id) => clearTimeout(id);
  });
  await page.setRequestInterception(true);
  page.on('request', (req) => (BLOCKED_HOSTS.includes(new URL(req.url()).hostname)
    ? req.respond({ status: 200, contentType: 'application/javascript', body: '' })
    : req.continue()));
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(`http://localhost:${PORT}/?welcome`, { waitUntil: 'networkidle0', timeout: 30000 });
  await page.waitForSelector('[data-welcome] [data-welcome-wordmark="top"]');
  await page.evaluate(() => document.fonts.ready);
  const fontSize = () => page.evaluate(() => getComputedStyle(document.querySelector('[data-welcome] [data-welcome-wordmark="top"]')).fontSize);
  await new Promise((r) => setTimeout(r, 300));
  const phone = await fontSize();
  await page.setViewport({ width: 1280, height: 800 });
  await new Promise((r) => setTimeout(r, 500));
  const wide = await fontSize();

  const markup = await page.evaluate(() => {
    const clone = document.querySelector('[data-welcome]').cloneNode(true);
    const { sfWelcomeStart: start, sfSlides: slides } = window;
    clone.id = 'sf-welcome-static';
    clone.removeAttribute('data-welcome');
    clone.removeAttribute('aria-labelledby');
    clone.setAttribute('aria-label', 'Who are we dressing?');
    const main = clone.querySelector('main');
    // The transition screen (shown after a choice) and the heading the app's copy carries are left to the app
    main.querySelector(':scope > div[aria-hidden="true"]')?.remove();
    main.querySelector('h1')?.remove();
    const frame = document.createElement('div');
    frame.className = main.className;
    frame.append(...main.childNodes);
    main.replaceWith(frame);
    clone.querySelector('[data-welcome-wordmark]').style.removeProperty('font-size');
    for (const button of clone.querySelectorAll('button[data-side]')) {
      button.removeAttribute('disabled');
      const photo = slides[button.dataset.side][start];
      for (const slide of [...button.querySelectorAll(':scope > div')].filter((d) => d.querySelector('img'))) {
        if (slide.style.zIndex !== '1') { slide.remove(); continue; }
        slide.removeAttribute('aria-hidden');
        const img = slide.querySelector('img');
        for (const a of ['src', 'srcset', 'sizes', 'alt', 'fetchpriority']) img.removeAttribute(a);
        img.className = img.className.replace(photo.className, '').replace(/\s+/g, ' ').trim();
      }
    }
    return clone.outerHTML;
  });
  await page.close();
  if (!/^\d+(\.\d+)?px$/.test(phone) || !/^\d+(\.\d+)?px$/.test(wide)) throw new Error(`Welcome wordmark not measured: ${phone}, ${wide}`);
  return `<style>#sf-welcome-static{display:none}html.sf-welcoming #sf-welcome-static{display:block}` +
    `#sf-welcome-static [data-welcome-wordmark]{font-size:${phone}}` +
    `@media (min-width:48rem){#sf-welcome-static [data-welcome-wordmark]{font-size:${wide}}}</style>` +
    markup +
    `<script>(function () {
  var frame = document.getElementById('sf-welcome-static');
  if (!frame || typeof sfWelcomeStart !== 'number' || typeof sfSlides !== 'object') return;
  frame.querySelectorAll('button[data-side]').forEach(function (button) {
    var photo = sfSlides[button.dataset.side][sfWelcomeStart];
    var img = button.querySelector('img');
    img.className += ' ' + photo.className;
    img.alt = photo.alt;
    img.setAttribute('fetchpriority', 'high');
    if (photo.srcset) { img.sizes = sfSlides.sizes; img.srcset = photo.srcset; }
    img.src = photo.src;
    button.addEventListener('click', function () { window.sfWelcomePick = button.dataset.side; });
  });
})();</script>`;
}

/** Puts the welcome's first frame at the top of <body>, before the page it covers */
const withWelcome = (html, welcome) => html.replace(/<body[^>]*>/, (tag) => tag + welcome);

// Minimal static file server for the built `dist/` output: serves the
// requested file if it exists, otherwise falls back to index.html (SPA routing).
function startStaticServer() {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const urlPath = req.url.split('?')[0];
      // Pages always start from the empty app shell (app.html, written by vite.config.ts), never from a page
      // prerendered earlier in this run (index.html becomes the home page once "/" is done)
      let filePath = join(distDir, urlPath);
      if (urlPath === '/' || urlPath.endsWith('/') || !existsSync(filePath)) {
        filePath = existsSync(SHELL) ? SHELL : join(distDir, 'index.html');
      }
      try {
        const content = readFileSync(filePath);
        res.writeHead(200, { 'Content-Type': MIME_TYPES[extname(filePath)] || 'application/octet-stream' });
        res.end(content);
      } catch {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(PORT, () => resolve(server));
  });
}

async function main() {
  if (!existsSync(distDir)) {
    console.error('dist/ not found — run `vite build` before prerendering.');
    process.exit(1);
  }

  // The stylesheet and modulepreload links the built shell ships with (see the clean-up after each page renders)
  const shellHtml = readFileSync(existsSync(SHELL) ? SHELL : join(distDir, 'index.html'), 'utf8');
  const shellLinks = [...shellHtml.matchAll(/<link rel="(?:stylesheet|modulepreload)"[^>]*href="([^"]+)"/g)].map((m) => m[1]);

  const server = await startStaticServer();
  const browser = await puppeteer.launch({ headless: true });

  const routes = getPrerenderRoutes();
  const results = [];

  try {
    const welcome = await captureWelcome(browser);

    for (const { path } of routes) {
      // Its own context: /men saves the choice, which must not leak into the pages rendered after it
      const context = await browser.createBrowserContext();
      const page = await context.newPage();
      const consoleErrors = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => consoleErrors.push(String(err)));

      // The page's own CSP blocks GA's cross-origin redirect target (google.com/g/collect)
      // and logs that as a console error independent of our request interception below
      // (CSP is enforced before interception sees the request). Bypass CSP for the
      // prerender browser only — analytics is still prevented from firing for real via
      // the request interception, this just stops CSP's own block from being logged as
      // a false-positive "error" in our clean-pass check.
      await page.setBypassCSP(true);

      // Headless Chrome throttles requestAnimationFrame for pages it treats as
      // backgrounded, which stalls react-helmet-async's rAF-scheduled DOM commit.
      // Route rAF through setTimeout so Helmet's head updates actually land.
      await page.evaluateOnNewDocument(() => {
        window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
        window.cancelAnimationFrame = (id) => clearTimeout(id);
      });

      await page.setRequestInterception(true);
      page.on('request', (req) => {
        const url = new URL(req.url());
        if (BLOCKED_HOSTS.includes(url.hostname)) {
          // Respond empty rather than abort() - an aborted request logs as a
          // "Failed to load resource" console error, which would falsely fail the
          // clean-pass check even though this is intentional analytics suppression.
          req.respond({ status: 200, contentType: 'application/javascript', body: '' });
        } else {
          req.continue();
        }
      });

      await page.goto(`http://localhost:${PORT}${path}`, { waitUntil: 'networkidle0', timeout: 30000 });

      // Wait for Helmet to actually commit its tags (data-rh attribute) rather than a fixed sleep.
      let helmetCommitted = true;
      try {
        await page.waitForFunction(() => document.querySelector('[data-rh]') !== null, { timeout: 5000 });
      } catch {
        helmetCommitted = false;
      }

      // Helmet appends its per-route canonical/og/twitter tags alongside index.html's static
      // fallback tags rather than replacing them, so the captured HTML would otherwise contain
      // two (conflicting, on non-home routes) canonical/og/twitter tags. Strip the static
      // fallback whenever a Helmet-managed (data-rh) version of the same tag exists.
      await page.evaluate(() => {
        const dropDuplicates = (selector, keyAttr) => {
          const managedKeys = new Set(
            Array.from(document.querySelectorAll(`${selector}[data-rh]`)).map((el) => el.getAttribute(keyAttr))
          );
          document.querySelectorAll(`${selector}:not([data-rh])`).forEach((el) => {
            if (managedKeys.has(el.getAttribute(keyAttr))) el.remove();
          });
        };
        dropDuplicates('link[rel="canonical"]', 'rel');
        dropDuplicates('meta[property^="og:"]', 'property');
        dropDuplicates('meta[name^="twitter:"]', 'name');
        dropDuplicates('meta[name="description"]', 'name');
        // Portals the app renders into <body> (the member card's stage) live outside #root, so the app never
        // replaces them when it starts: captured, they'd stay as a second, unstyled copy (card text and QR code in the
        // HTML crawlers read). The app draws its own when it runs.
        document.querySelectorAll('body > .membership-stage').forEach((el) => el.remove());
        // The marble behind the days in between is fetched only when the section nears the screen (MarbleBackdrop). Captured
        // with .is-ready, the HTML would fetch it with the first paint
        document.querySelectorAll('.marble.is-ready').forEach((el) => el.classList.remove('is-ready'));
        // Whether the hero asks "women or men?" depends on the visitor: index.html's pre-paint script decides on each load
        document.documentElement.classList.remove('sf-asking');
      });

      // Vite adds a stylesheet and modulepreload links to <head> for each lazy chunk the page loaded (the member
      // card, for one). Captured into the HTML they would block the first paint on code that is only needed
      // further down, so keep only the links the shell itself ships with.
      await page.evaluate((shellLinks) => {
        document.querySelectorAll('link[rel="stylesheet"], link[rel="modulepreload"]').forEach((el) => {
          if (!shellLinks.includes(el.getAttribute('href'))) el.remove();
        });
      }, shellLinks);

      const html = await page.content();
      const rootHasContent = await page.evaluate(() => {
        const root = document.getElementById('root');
        return !!root && root.children.length > 0;
      });

      const outDir = path === '/' ? distDir : join(distDir, path);
      mkdirSync(outDir, { recursive: true });
      writeFileSync(join(outDir, 'index.html'), HAS_WELCOME.test(path) ? withWelcome(html, welcome) : html);

      results.push({ path, ok: rootHasContent && helmetCommitted, rootHasContent, helmetCommitted, consoleErrors });
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nPrerender results:');
  let anyFailed = false;
  for (const r of results) {
    const issues = [];
    if (!r.rootHasContent) issues.push('empty root');
    if (!r.helmetCommitted) issues.push('Helmet tags never committed');
    if (r.consoleErrors.length) issues.push(`${r.consoleErrors.length} console error(s)`);
    const status = issues.length === 0 ? 'OK' : `FAILED (${issues.join(', ')})`;
    console.log(`  ${r.path} — ${status}`);
    r.consoleErrors.forEach((e) => console.log(`      ${e}`));
    if (issues.length) anyFailed = true;
  }

  if (anyFailed) {
    console.error('\nPrerender spike found issues — see above. Not treating as a clean pass.');
    process.exit(1);
  } else {
    console.log('\nAll routes prerendered cleanly: root content present, Helmet tags committed, no console errors.');
  }
}

main();

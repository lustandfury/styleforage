/**
 * The site's security headers, written to dist/_headers at build time (vite.config.ts). Netlify serves them with every
 * page. They are HTTP headers rather than <meta> tags because a <meta> policy cannot set frame-ancestors (whether other
 * sites may frame this one) and X-Content-Type-Options only works as a header.
 *
 * Content-Security-Policy: which scripts, connections, frames and so on a page may use. Anything not listed is blocked
 * by the browser (it shows as a console error). No page has an inline <script> (index.html loads public/head.js
 * instead), so 'unsafe-inline' is not allowed for scripts. PostHog goes through this site's own /ingest path
 * (public/_redirects), so it needs no host of its own here.
 *
 * Each path gets exactly one policy: if two rules matched one path, Netlify could send both, and a browser enforces
 * every policy it gets, so the stricter one would win. That is why the paths are listed rather than given as "/*".
 * Admin alone allows 'unsafe-eval': heic2any (turning iPhone HEIC photos into JPEGs) builds code at runtime.
 * A new page route (App.tsx) belongs in PUBLIC_PAGES. Unlisted addresses (the 404 page) get no policy.
 */

const scriptSrc = ["'self'", 'https://*.googletagmanager.com', 'https://*.google-analytics.com', 'https://js.stripe.com'];

const directives = (extraScript = []) => [
  "default-src 'self'",
  `script-src ${[...scriptSrc, ...extraScript].join(' ')}`,
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://api.stripe.com https://*.stripe.com",
  'frame-src https://js.stripe.com https://*.stripe.com https://app.netlify.com',
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
];

export const PUBLIC_CSP = directives().join('; ');
export const ADMIN_CSP = directives(["'unsafe-eval'"]).join('; ');

/** Every page the app serves (App.tsx), with and without a trailing slash; admin is below */
const PUBLIC_PAGES = ['/', '/contact', '/wardrobe-retainer', '/event-styling', '/c', '/lookbook', '/lookbook/*', '/p/*'];
const ADMIN_PAGES = ['/admin', '/admin/*'];

const withSlash = (paths) => paths.flatMap((p) => (p === '/' || p.endsWith('*') ? [p] : [p, `${p}/`]));

/** The contents of dist/_headers */
export function headersFile() {
  const rule = (path, headers) => `${path}\n${Object.entries(headers).map(([k, v]) => `  ${k}: ${v}`).join('\n')}`;
  return [
    '# Written by scripts/security-headers.mjs at build time: edit that file, not this one.',
    rule('/*', { 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN' }),
    ...withSlash(PUBLIC_PAGES).map((p) => rule(p, { 'Content-Security-Policy': PUBLIC_CSP })),
    ...withSlash(ADMIN_PAGES).map((p) => rule(p, { 'Content-Security-Policy': ADMIN_CSP })),
  ].join('\n\n') + '\n';
}

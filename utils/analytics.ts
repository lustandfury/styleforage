/**
 * Product analytics (PostHog). One place for every event, so names and properties stay consistent.
 *
 * - Off unless VITE_POSTHOG_KEY is set at build time (Netlify environment variable), so local builds and deploy
 *   previews without the key send nothing.
 * - Loaded after the page is idle, as its own chunk: it never delays the first paint. Calls made before it loads wait
 *   in a short queue.
 * - Sent through this site's own /ingest path (public/_redirects proxies it to PostHog), so the Content-Security-Policy
 *   needs no PostHog host and ad blockers don't drop it.
 * - Never on admin, lookbook or private-link pages (/p/:token carries an access token, and those pages show client
 *   data): it doesn't load there, and once loaded it drops events and pauses replay while one is open.
 * - Never send phone numbers, names or what someone typed: only fixed labels like `intent` and `device`.
 *   Elements that show a visitor's own words carry `ph-no-capture`, which hides them from replay and autocapture.
 * - Skipped in automated browsers (navigator.webdriver), which includes the build's prerender.
 */
type PostHog = typeof import('./posthogClient').default;

const KEY = (import.meta.env.VITE_POSTHOG_KEY || '').trim();
/** Where "open in PostHog" links point: us.posthog.com or eu.posthog.com, matching the /ingest proxy's region */
const UI_HOST = (import.meta.env.VITE_POSTHOG_UI_HOST || 'https://us.posthog.com').trim();

const PRIVATE_PATH = /^\/(admin|lookbook|p)(\/|$)/;
const isPrivate = (path = window.location.pathname) => PRIVATE_PATH.test(path);

/**
 * A private address can still reach an event from a public page: PostHog remembers the previous page
 * ($prev_pageview_pathname) and the session's entry URL, so /p/<token> would ride along on the next page view.
 * Every string property is rewritten to drop lookbook slugs (a client's name), private-link tokens and admin paths.
 */
const PRIVATE_IN_TEXT = /\/(p|lookbook)\/[^/?#"\s]+|\/admin(\/[^?#"\s]*)?/g;
const redact = (v: unknown) =>
  typeof v === 'string' ? v.replace(PRIVATE_IN_TEXT, (_m, kind?: string) => (kind ? `/${kind}/:redacted` : '/admin')) : v;
function scrub(props?: Record<string, unknown>) {
  if (props) for (const k of Object.keys(props)) props[k] = redact(props[k]);
}

let client: PostHog | null = null;
let loading = false;
/** Replay paused by a private page (so it resumes on the next public one, never overriding the project's own setting) */
let pausedReplay = false;
const queue: Array<(ph: PostHog) => void> = [];

function load() {
  if (loading || !KEY || typeof window === 'undefined' || navigator.webdriver) return;
  loading = true;
  const start = () =>
    import('./posthogClient').then(({ default: posthog, extensionClasses }) => {
      posthog.init(KEY, {
        extensionClasses,
        api_host: '/ingest',
        ui_host: UI_HOST,
        defaults: '2026-08-30',
        // Anonymous visitors only: no person profiles until someone is identified (nobody is, today)
        person_profiles: 'identified_only',
        // A single-page app: count a page view on every route change, not only the first page
        capture_pageview: 'history_change',
        // Strips ad-click IDs (gclid, fbclid…) from recorded URLs
        mask_personal_data_properties: true,
        session_recording: { maskAllInputs: true },
        before_send: (event) => {
          if (!event || isPrivate()) return null;
          scrub(event.properties);
          scrub(event.$set);
          scrub(event.$set_once);
          return event;
        },
        loaded: () => {
          client = posthog;
          queue.splice(0).forEach((fn) => fn(posthog));
        },
      });
    });
  if ('requestIdleCallback' in window) window.requestIdleCallback(() => void start(), { timeout: 4000 });
  else setTimeout(() => void start(), 1500);
}

function withClient(fn: (ph: PostHog) => void) {
  if (!KEY) return;
  if (client) fn(client);
  else if (queue.length < 50) queue.push(fn);
}

/** Call on every route change (App.tsx): loads analytics on public pages and pauses replay on private ones */
export function trackRoute(pathname: string) {
  if (isPrivate(pathname)) {
    if (client?.sessionRecordingStarted()) {
      client.stopSessionRecording();
      pausedReplay = true;
    }
    return;
  }
  if (!client) return load();
  if (pausedReplay) {
    pausedReplay = false;
    client.startSessionRecording();
  }
}

/** What a visitor wants, from the call to action they chose (the sheet's "need" answer) */
export type Intent = 'retainer' | 'event' | 'general';
export const intentFor = (need?: string): Intent => (need === 'year' ? 'retainer' : need === 'occasion' ? 'event' : 'general');

type Device = 'phone' | 'computer';

/**
 * The funnel, in order. A text "opened" is as far as the site can see: once Messages opens, whether it was sent
 * is only known when it arrives (Netlify function, not tracked here).
 */
export const track = {
  /** A call to action that starts a chat (pricing cards, service pages, top bar), before the questions */
  ctaClicked: (intent: Intent) => withClient((ph) => ph.capture('cta_clicked', { intent })),
  /** The quick questions opened from a message box */
  chatStarted: (placement: string) => withClient((ph) => ph.capture('chat_started', { placement })),
  /** Questions answered and the text handed off: `sms` opened Messages, `direct` showed the number to copy,
   *  `number_form` asked where Roz should text them */
  textOpened: (props: { route: 'sms' | 'direct' | 'number_form' | 'sms_link'; device: Device; need?: string }) =>
    withClient((ph) => ph.capture('text_opened', props)),
  /** "Open Messages" or "Copy message" on the screen shown when Messages may not have opened */
  textFallbackUsed: (action: 'open_messages' | 'copy') => withClient((ph) => ph.capture('text_fallback_used', { action })),
  /** They left their number for Roz to text them first (no number is sent here) */
  numberSubmitted: (placement: string) => withClient((ph) => ph.capture('number_submitted', { placement })),
  /** The contact page form went through */
  contactSubmitted: () => withClient((ph) => ph.capture('contact_submitted')),
};

/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STRIPE_PUBLISHABLE_KEY: string;
  /** PostHog project key (utils/analytics.ts); analytics is off without it */
  readonly VITE_POSTHOG_KEY?: string;
  /** https://us.posthog.com (default) or https://eu.posthog.com, matching the /ingest proxy in public/_redirects */
  readonly VITE_POSTHOG_UI_HOST?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

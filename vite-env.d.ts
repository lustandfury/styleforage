/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STRIPE_PUBLISHABLE_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** True in Netlify's deploy previews and branch deploys, never on the live site (vite.config.ts) */
declare const __PREVIEW__: boolean;

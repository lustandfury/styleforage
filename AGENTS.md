# Working in Style Forage

Start by inspecting `git status --short --branch` and the relevant files. Preserve existing work. This file is the source of truth for the current site; verify it against the current code and the user's instructions.

## Short sessions and handoffs

This repository uses Beads, installed locally as a dev dependency. Use `npx bd prime` for current workflow guidance, `npx bd ready` to find unblocked work, and `npx bd show <id>` to read a task. Create or update an issue for work that spans sessions; small, self-contained requests need not become a ticket. Claim work with `npx bd update <id> --claim` when appropriate.

Before ending an unfinished session, update its issue with the outcome, relevant files, validation actually performed, unresolved problems, and the next concrete step. Record meaningful decisions and constraints, not a conversation transcript or secrets. Close an issue only when its acceptance criteria are met. Never assume the working tree is clean or that another person's changes are disposable.

Beads uses a local Dolt database. A normal Git push does not itself publish its issue state: `npx bd dolt push` and `npx bd dolt pull` synchronize it with the configured Dolt remote. Confirm the appropriate remote and authorization before remote writes; do not overwrite or recreate an existing database. See [Beads documentation](https://github.com/gastownhall/beads) for current behavior.

## Run and verify

- `npm run dev`: frontend-only Vite server (normally port 3000).
- `netlify dev`: frontend and Netlify Functions; use for flows requiring the API.
- `npx vite build`: quick production bundle check. `npm run build` additionally generates the sitemap and runs postbuild Chrome installation and prerendering; it can modify `public/sitemap.xml`.
- No lint or test script is currently configured. Choose checks appropriate to the change and report what was and was not verified.
- For visual changes, inspect relevant desktop and mobile widths, light and dark looks, and interactive, keyboard, and reduced-motion behavior where applicable. Avoid claiming visual verification without actually checking it.

## Design system

Before any UI change, read [docs/design-system.md](docs/design-system.md) and run its checklist: pointer cursor, hover, focus, pressed and disabled states on everything clickable; brand-blue, gold and neutral colours only, at 4.5:1 contrast; house type, spacing, radii and motion with a reduced-motion version; the shared components. These are expected without being asked. Keep that page in step with the code in the same commit.

## Project map and guardrails

- The home page is `pages/VariantD.tsx`. Its parts live in `components/variants/` and `components/sections/` (`HeroOccasions.tsx`, `HeroBubble.tsx`, `TextRoz.tsx`, `WardrobeCard.*`). The old home page, the /a and /b tests and their unused sections were deleted on Dec 19 and remain in git history.
- The site is light only: dark mode and the theme menu were removed on Dec 19 (`utils/look.ts` marks the main site `data-theme='light'`; admin, lookbooks and checkout keep the house style). Global tokens live in `index.css`, and brand blue (`--color-brand`, with its `brand-50…900` scale; 600 is the brand blue) is the only colour beside black, white and gold: the sage green was removed on Dec 19, so do not bring back green; inspect these when changing component colors. `App.tsx` defines routes; Netlify Functions live in `netlify/functions/`.
- Style Forage is the brand; Roz is the stylist behind it. The old testimonials (`components/sections/Testimonials.tsx`, deleted Dec 19 with the unused sections; in git history) were fictional placeholders, not client reviews: never present them as real if they come back.
- Current offers (Dec 19, commit 82cb442): the Wardrobe Retainer is $1,500 a quarter, and Event Styling is $195 for one event, credited toward the first quarter ($1,305) if the client joins the retainer. Booking pages (`/book/*`) are retired; enquiries start as a text to Roz. Structured data in `index.html` must match these offers.
- Components and styling: build with Tailwind utilities and the tokens in `index.css` (`brand` and its `brand-50…900` scale, `sand-*`, `stone-*`, `gold-400/600/700`) rather than raw hex values; art (foil, gradients) is the exception. Merge class names with `cn()` (`utils/cn.ts`, clsx + tailwind-merge, the shadcn/ui helper) so a `className` prop overrides cleanly. Use `components/ui/Button.tsx` for buttons (`primary`, `brand-outline`, size `xl` for the marketing pages' 48px calls to action) and `components/ui/RozAvatar.tsx` for Roz's photo.
- Performance: fonts are self-hosted (`@fontsource-variable/inter` and `cormorant-garamond`, imported in `index.tsx`; `vite.config.ts` preloads the latin files); do not add a font CDN. A large photo shown at phone sizes gets a smaller copy: add it to `scripts/responsive-images.mjs`, run it, and use `srcSetFor()` (`utils/srcSet.ts`) with a `sizes` attribute. The indexable pages (`/`, `/contact`) are imported eagerly in `App.tsx` because they are prerendered; heavy parts far below the fold (the member card) load lazily.
- Routes and SEO: `/` is the home page (`pages/VariantD.tsx`). `public/_redirects` gives retired paths a 301 to `/`, lists the app's real routes, and serves everything else with a 404 status (`pages/NotFound.tsx`). A new route in `App.tsx` must be added to `public/_redirects` too (served from `/app.html`, the empty app shell `vite.config.ts` writes, because `index.html` becomes the prerendered home page), and an indexable one to `scripts/routes.mjs` (sitemap and prerender) and imported eagerly in `App.tsx`. Each indexable page sets its own title, description, canonical, og and twitter tags with Helmet; `index.html` keeps no fallback canonical.
- Concierge is an AI agent role that handles bookings, orders, returns and alterations in the client's thread. It is not a pricing tier; the Concierge tier is paused. The assistant in `netlify/functions/lib/onboarding.ts` only recommends `event-edit` or `membership`.
- Admin and lookbook codes are checked in `netlify/functions/lib/auth.ts` (`requireAdmin`, `checkAdminOrViewer`, `checkView`); wrong guesses are limited per IP. The limits need strong-consistency Blobs reads, which only work in Functions v2, so any function that checks a code or rate-limits must export `default asV2(handler)` (`lib/v2.ts`), not `export { handler }`. In v1 the counters read stale values and never trigger. `-background` functions stay v1.
- Treat payment, messaging, client data, deployment, and external writes with appropriate care. Never expose `.env` values or private client data in handoffs.
- Check the actual branch and deployment configuration before publishing. Do not push, deploy, send messages, or commit unrelated changes merely to complete a handoff.

# Working in Style Forage

Start by inspecting `git status --short --branch` and the relevant files. Preserve existing work. Read `CLAUDE.md` for the broader architecture, but verify older design descriptions against the current code and the user's instructions.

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

## Project map and guardrails

- `components/sections/` contains the marketing sections; `Hero.tsx`, `HeroOccasions.tsx`, `Membership.tsx`, and `WardrobeCard.*` own key current work.
- Global theme tokens and look-specific overrides live in `index.css`; inspect these when changing component colors. `App.tsx` defines routes; Netlify Functions live in `netlify/functions/`.
- Style Forage is the brand; Roz is the stylist behind it. Existing fictional testimonials were added for design testing and must be reviewed before production use.
- Treat payment, messaging, client data, deployment, and external writes with appropriate care. Never expose `.env` values or private client data in handoffs.
- Check the actual branch and deployment configuration before publishing. Do not push, deploy, send messages, or commit unrelated changes merely to complete a handoff.

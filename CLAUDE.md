# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Style Forage is a personal styling and wardrobe consultation services website. It includes a public-facing marketing site, a booking/payment flow, an AI stylist chat, and a CMS-powered lookbook system for sharing curated outfits with clients.

## Commands

- **`netlify dev`** — Run full dev environment (frontend + serverless functions, port 8888). Preferred for development.
- **`npm run dev`** — Vite dev server only (port 3000, no serverless functions).
- **`npm run build`** — Production build via Vite (output to `dist/`).
- **`npm run preview`** — Preview the production build locally.

There are no test or lint commands configured.

## Tech Stack

- **React 18** with TypeScript, built with **Vite**
- **Tailwind CSS v4** (theme tokens defined in `index.css` via `@theme` blocks, NOT `tailwind.config.js`)
- **React Router DOM 6** with lazy-loaded pages
- **Netlify** hosting with serverless functions (`netlify/functions/`) and **Netlify Blobs** for data storage
- **Stripe** (Payment Intents + Elements) for bookings
- **Google Gemini** (`@google/genai`) for AI stylist chat
- **Resend** for booking confirmation emails
- **Sharp** for server-side image resizing
- **@dnd-kit** for drag-and-drop reordering in admin
- **Lucide React** for icons

## Architecture

### Routing & Layouts

Routes are defined in `App.tsx`. Pages are lazy-loaded via `React.lazy` + `Suspense`. Three layout modes:
- **Main site** (`/`, `/contact`): Header + Footer chrome
- **Booking flow** (`/book/:serviceId`): No site chrome, focused checkout
- **Standalone** (`/admin`, `/admin/inbox`, `/admin/:slug`, `/lookbook`, `/lookbook/:slug`, `/p/:token`): Own layouts, no site chrome

### Data Flow

Frontend → Netlify Functions (via `/api/*` redirects in `netlify.toml`) → Netlify Blobs (JSON storage).

All serverless functions are in `netlify/functions/`. They share a storage abstraction at `netlify/functions/lib/storage.ts`. Functions authenticate via `X-Admin-Passcode` header checked against `ADMIN_PASSCODE` env var.

### Key Pages

- **`pages/Admin.tsx`** — CMS for managing lookbooks. Handles CRUD for lookbook entries, shopping items, shopping links, and tips. The admin has a tab-based UI (`looks`, `shopping`, `tips`, `ai`). The `ai` tab (AI Picks, `components/admin/ForageTab.tsx`) is Roz's review queue for AI-sourced products. Two views: lookbook list (at `/admin`) and lookbook detail (at `/admin/:slug`).
- **`pages/Lookbook.tsx`** — Client-facing lookbook viewer. Displays photo gallery, shopping list, and tips via slide-up action sheets.
- **`pages/AdminInbox.tsx`** — Chat-first onboarding inbox (`/admin/inbox`): conversations, AI draft approval (send / edit / redraft / discard), conversion funnel, settings (assistant name, welcome texts, payment links).
- **`pages/LookbookLink.tsx`** — Opens a lookbook from its private link (`/p/:token`) and stores the token for later visits (`utils/lookbookAccess.ts`).
- **`pages/BookingPage.tsx`** — Multi-step booking wizard with Stripe payment integration. Services with `unlisted` are bookable by direct link only; `archived` (the original one-time projects, retired while membership is tested) are hidden everywhere but old booking links still work; `noAppointment` skips the calendar.

### State Management

Local `useState` only — no Redux or Context. The `BookingWizard` uses a single state object for its multi-step funnel. Admin page manages extensive local state for CRUD operations on multiple entity types.

### Serverless Functions

CMS functions follow a pattern: single function per entity type handling GET/POST/PATCH/DELETE via method switching. Key functions:
- `cms-auth.ts` — Admin passcode, lookbook codes, private-link tokens (rate limited per IP via `lib/auth.ts`)
- `cms-lookbooks.ts` — Lookbook CRUD
- `cms-shopping.ts` — Shopping list items
- `cms-links.ts` — Shopping links
- `cms-tips.ts` — Style tips
- `cms-upload.ts` — Image upload with Sharp resizing
- `create-payment-intent.ts` — Stripe Payment Intents
- `fetch-link-preview.ts` — OG metadata scraping for link previews
- `forage-background.ts` — Background function: Claude plans searches, SerpApi (Google Shopping, Canada) finds products, Claude shortlists them (`lib/forage.ts`)
- `forage.ts` — AI Picks review queue, client profile and brand list (admin only)
- `messaging-inbound.ts` — Webhook for incoming texts (Sendblue iMessage or Twilio SMS, via `lib/messaging.ts`). Handles STOP/START, new conversations (openly-AI welcome), and Roz's approval replies from `ROZ_PHONE` ("1" send, "0" skip, own text = send her wording, "K7 …" targets a draft)
- `onboarding-draft-background.ts` — Background: Claude drafts the next reply (`lib/onboarding.ts`), in Roz's voice once she has taken the conversation. In business hours it's texted to Roz for approval; when she's away (after hours, or busy when a new client texted), getting-to-know-you questions may go out from the AI on its own (if enabled) and everything else waits
- `onboarding-live-timeout-background.ts` — Background: after the front desk asks Roz whether she's free, waits `LIVE_CHECK_WAIT_SECONDS` (default 300); if she hasn't answered, tells the client she's with a client and starts gathering details
- `onboarding-morning.ts` — Scheduled every 15 min: once business hours start, texts Roz the drafts that waited overnight (once per day)
- `onboarding-start.ts` — Public: start a conversation from the site (number + consent), rate limited
- `inbox.ts` — Admin API for the inbox and funnel
- `visit.ts` — Website visits (`lib/visit.ts`): the site records what a visitor did (request, three answers, look, source) under a short reference (`utils/visit.ts`). Since Dec 14 the pre-filled text no longer carries "(ref K7Q2)" (it read oddly in a hello to Roz), so new texts aren't linked to visits automatically; older texts with a reference still are. GET `?ref=` is admin only (the Inbox has a lookup)

Onboarding rule: the AI assistant is Roz's front desk and always says it's an AI. In business hours a new client gets "let me see if Roz is free to chat" and Roz gets a text: 1 = chat now (her hello is drafted for her), 0 = busy, or her own hello. Busy or no answer in 5 minutes → the client is told she's with a client and the assistant starts on details. After the first fixed message, nothing is sent without Roz's approval except intake questions from the assistant while she's away (after hours, or busy; Inbox setting, on by default). First looks, prices and offers always wait for Roz. Business hours live in the Inbox settings (default weekdays 9–6, Toronto).

Lookbook view credentials (`X-View-Passcode`) may be the 4-digit code or the lookbook's private-link token.

## Design System

### Colors & Typography

- **Palette**: Sage (brand green, `sage-500: #8cae8c`), Stone (text/neutral), Sand (warm accents)
- **Fonts**: Playfair Display (serif, headings) + Inter (sans, body)
- **Borders**: Soft `border-stone-100`, large radii (`rounded-2xl`/`rounded-3xl` for cards, `rounded-full` for buttons)

### UI Patterns

- **Action sheets**: Slide-up mobile modals with swipe-to-close. Pattern defined in `.cursor/rules/design-system.mdc`. Use the shared `ActionSheet` component in `Lookbook.tsx`.
- **Selection chips**: `rounded-full border-2` pills. Selected = `border-stone-900 bg-white`, default = `border-transparent bg-stone-50`.
- **Admin cards**: Content left + action buttons right. Edit = sage hover, Delete = red hover.
- **All interactive elements** must use `cursor-pointer`. Disabled elements use `cursor-not-allowed`.

### Looks (visitor-chosen themes)

- First visit to the main site shows a welcome in Roz's voice (`components/look/LookWelcome.tsx`), styled as a clean, single-column chat (iMessage-style bubbles and animations on a warm dot-grid canvas, with a floating glass header pill and picker card like the site nav; no sidebar): Roz's two texts, then a picker with three looks (Classic with a twist, The living room, The editorial). Each look comes with a fixed statement colour (Classic: cobalt, The living room: tangerine, The editorial: copper); visitors don't pick a colour (decided Dec 14). Saved in `localStorage` (`sf-look`), so it shows once; add `?welcome` to the address to see it again. Skipped for the prerender bot.
- The three looks re-dress the whole main site, not just accents: Classic is light and calm. The living room is the funky one: aubergine ink, peach and cream grounds with polka dots, wonky soft Fraunces, cards as stickers (ink outline, hard offset shadow; no tilts, decided Dec 14), arched photos, mustard section numbers (no squiggle lines, decided Dec 14), scalloped dark sections. The editorial is the dark mode: near-black grounds, the stone scale flipped to light type, white surfaces turned charcoal, copper buttons with dark type. All of it lives in the Looks block of `index.css`, scoped to `html[data-look=…] [data-site]`; when adding a section, check it in all three looks (especially hard-coded hex colours and `bg-white`, which the dark look overrides by class).
- `utils/look.ts` holds the looks, colours and Roz's quips. The choice is applied as `data-look` / `data-accent` on `<html>` (also set by an inline script in `index.html` before first paint, which maps look → accent itself), and `index.css` re-dresses the site from them: the accent replaces the whole `sage-*` scale (via `color-mix`), the look sets `sand-*`, `stone-*` (living, editorial), `white` (living), `brand` (living, editorial) and `--font-serif`. So keep using `sage-*`, `sand-*` and `font-serif` classes in components and they'll follow the visitor's look. Admin, lookbooks and checkout keep the house style.
- "Your look" in the header (desktop popover, mobile menu) changes it any time; each change, and the first pick, triggers a message from Roz (`LookToast.tsx`): top right, or just above the floating "Get my first look" button when that's showing.

### Tailwind v4

Custom theme tokens are in `index.css` `@theme` blocks, not a config file:
```css
@theme {
  --color-sage-500: #8cae8c;
  --font-serif: 'Playfair Display', serif;
}
```

## Environment Variables

Required in `.env` (server-side unless `VITE_` prefixed):
- `ADMIN_PASSCODE` — Admin CMS access code
- `GEMINI_API_KEY` — Google Gemini API
- `STRIPE_SECRET_KEY` — Stripe secret key
- `VITE_STRIPE_PUBLISHABLE_KEY` — Stripe publishable key (client-side)
- `RESEND_API_KEY` — Resend email API
- `RESEND_FROM_EMAIL` — Sender email address (optional)
- `ANTHROPIC_API_KEY` — Claude API, for AI Picks
- `ANTHROPIC_MODEL` — Optional model override for AI Picks (default `claude-sonnet-5-5`)
- `SERPAPI_API_KEY` — SerpApi Google Shopping search, for AI Picks
- `MESSAGING_PROVIDER` — `sendblue` or `twilio` (optional; defaults to whichever is configured)
- `SENDBLUE_API_KEY`, `SENDBLUE_API_SECRET`, `SENDBLUE_FROM_NUMBER`, `SENDBLUE_WEBHOOK_SECRET` — Sendblue (iMessage). Register the receive webhook as `/.netlify/functions/messaging-inbound?key=<SENDBLUE_WEBHOOK_SECRET>`
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` — Twilio (SMS). Point the number's incoming-message webhook at `/.netlify/functions/messaging-inbound`
- `ROZ_PHONE` — Roz's mobile; "free to chat?" checks and drafts are texted here
- `LIVE_CHECK_WAIT_SECONDS` — Optional: how long the front desk waits for Roz before starting without her (default 300)

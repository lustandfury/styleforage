# Style Forage design system

How the site looks, moves and behaves, written so that a change comes out right the first time. `AGENTS.md` sends
every UI change here. When the code and this page disagree, check the code, fix whichever is wrong, and keep them in
step in the same commit.

The live reference is the home page, `pages/VariantD.tsx`, the offer pages in `pages/ServicePages.tsx`, and the parts in
`components/variants/` (the shared top bar, footer, floating pill, questions list and type constants are in
`components/variants/SiteChrome.tsx`) and `components/sections/`. Admin, lookbooks and checkout keep an older house style; the rules below still apply to new
work there (states, colour, accessibility), but don't restyle those pages unasked.

## Before you ship any UI: the checklist

Run through this for every new or changed element. None of it should need to be asked for.

- [ ] **Cursor.** Everything clickable shows a pointer; disabled controls show `not-allowed`. Buttons, `summary`,
      `select`, `label[for]`, checkboxes and radios get this from the global rule in `index.css`. Anything else that
      takes a click (a `div` or `span` with `onClick`, a card that opens something) is a mistake: make it a `button`
      or a link instead, and it inherits the cursor, the focus ring and keyboard support.
- [ ] **Hover.** Every clickable thing changes on hover: a darker fill, a border, an underline or a slight rise. The
      pointer alone is not a hover state. See [Interaction states](#interaction-states).
- [ ] **Focus.** Keyboard focus shows the brand-blue ring (global in `index.css`). Never remove an outline without
      putting a visible ring in its place.
- [ ] **Pressed and disabled.** A rise on hover settles back on press (`active:translate-y-0`). Disabled is
      `opacity-50` plus `not-allowed`, and nothing happens on click.
- [ ] **Target size.** At least 44px tall on phones; the marketing calls to action are 48px (`Button` size `xl`)
      or 56px for the floating pill.
- [ ] **Colour.** Only brand blue, gold, black (stone-900), white and the warm neutrals. No green, no other blue,
      no raw hex outside art. Text meets 4.5:1 (see [Colour](#colour)).
- [ ] **Motion.** Uses the house easing and durations, and has a reduced-motion version that shows the finished
      state.
- [ ] **Widths.** Checked at 390px (phone), 768px and 1280px or wider.
- [ ] **Copy.** Follows [Voice and copy](#voice-and-copy); prices match the current offers in `AGENTS.md`.
- [ ] **Build.** `npx vite build` passes.

## Colour

Tokens live in the `@theme` block of `index.css`. Use the Tailwind names, never a raw hex in a component (art such as
foil and gradients is the exception).

| Role | Token | Use |
| --- | --- | --- |
| Brand blue | `brand` = `brand-600` (#1F5FD6) | Primary buttons, eyebrows, links, check marks, focus ring |
| Brand blue, pressed | `brand-dark` = `brand-700` (#174AAE) | Hover on brand fills and links |
| Brand tints | `brand-50` to `brand-300` | Soft fills (secondary button, selected chips' hover, progress tracks) |
| Brand shades | `brand-800`, `brand-900` | Dark panels and text on pale blue |
| Gold | `gold-400`, `gold-600`, `gold-700` | 400 for fills and art; 600 for icons and large numerals; 700 for small gold text |
| Ink | `stone-900` (#1c1917) | Headings, body on light, the "black" of the site |
| Body text | `stone-600`, `stone-700` | Paragraphs |
| Muted text | `stone-500` | Captions, timestamps, helper text (4.8:1 on white: the lightest text allowed) |
| Lines | `stone-200`, `stone-300` | Dividers, borders |
| Surfaces | `white`, `sand-50`, `sand-100`, `sand-200`, `stone-50`, `stone-100` | Page and panel backgrounds |
| Errors | `red-*` | Error messages and destructive actions only |

Rules:

- Brand blue is the only colour beside black, white and gold. Green was removed on Dec 19; don't bring it back,
  not even for "online" or "success" (use brand blue).
- `brand-600` is the brand blue. Use it, not `brand-500`, for text and for any fill under white text: 500 is only
  4.3:1 on white and fails for small text. 600 is 5.7:1 on white and 5.1:1 on `sand-100`.
- Small gold text is `gold-700` (5.6:1); `gold-600` is 4.4:1, so only for icons and large numerals.
- One accent per element. Don't put gold text on a blue button or blue text on a gold foil.
- Texture: the home hero sits on a white marble (`.hero-marble` in `index.css` and `HeroMarble.tsx`, made by `scripts/marble-texture.mjs`:
  warm grey clouding and hairline veins, no colour). It is the only texture on the site; keep it to the hero. It fades
  out at its bottom edge and the next section has no top border, so the hero runs into it without a line. Its
  mask keeps it at about 27–30% behind the copy, so 12px brand-blue text still meets 4.5:1 over the darkest vein; check
  again if you strengthen it or put small text over it elsewhere.

## Type

Two self-hosted variable fonts (see `AGENTS.md`, Performance): **Cormorant Garamond** (`font-serif`) for headlines,
numerals and the wordmark, **Inter** (`font-sans`) for everything else.

The marketing pages share their type as constants exported from `components/variants/SiteChrome.tsx`; reuse them rather than retyping:

| Name | Classes | Use |
| --- | --- | --- |
| Hero headline | `font-serif font-semibold text-[clamp(3rem,13vw,5.75rem)] leading-[0.98] tracking-[-0.02em]` | One per page |
| `h2` | `font-serif font-semibold text-[2.5rem] md:text-[3.75rem] leading-[1.04] tracking-[-0.01em]` | Section titles |
| Card title | `font-serif text-[1.4rem]`–`[1.9rem] font-semibold leading-tight` | Titles inside cards and lists |
| `eyebrow` | `text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600` | Above every section title |
| `lede` | `text-[17px] md:text-lg leading-[1.6] text-stone-600` | The paragraph under a section title |
| Body | `text-[15px]`–`[16px] leading-[1.6] text-stone-600` | Paragraphs, answers |
| Small | `text-[13px]`–`[14px] text-stone-500`/`600` | Captions, notes, meta |

Headlines are sentence case and end with a full stop ("Fewer clothes, better mornings."). Keep lines short with
`max-w-[12ch]`–`[18ch]` on headlines and `max-w-[36ch]`–`[60ch]` on paragraphs.

## Layout and spacing

- Page width: the `wrap` constant (`max-w-[1200px]`, growing to 1440px on very wide screens, side padding 20–48px).
- Sections: the `section` constant (`py-20 md:py-28`), separated by `border-t border-stone-200` or a change of surface.
- Section heads: eyebrow, then title (`mt-4`), then lede (`mt-5`/`mt-6`); content starts `mt-12 md:mt-16` below.
- Two-column sections use a 7/5 split (`grid-cols-[minmax(0,7fr)_minmax(0,5fr)]`) with `gap-16` on desktop, stacked
  on phones.

## Shape and depth

| Element | Radius | Shadow |
| --- | --- | --- |
| Buttons, pills, chips, toggles | `rounded-full` | Brand pill: `shadow-[0_10px_30px_-8px_rgba(31,95,214,0.55)]` |
| Photos and their frames | `rounded-[24px]` | None |
| Panels and cards | `rounded-[20px]`, `rounded-2xl`, `rounded-3xl` | `shadow-[0_12px_40px_-12px_rgba(28,25,23,0.18)]` |
| Notes over photos (Roz's texts) | `rounded-2xl` | `shadow-[0_18px_40px_-20px_rgba(28,25,23,0.5)]`, `bg-white/85 backdrop-blur-md` |

Shadows are warm (stone-900 at low alpha) or brand blue under a blue pill; never grey-black.

## Interaction states

Every clickable element needs all five states. The `Button` component (`components/ui/Button.tsx`) has them built
in, so use it for buttons; when a custom element is unavoidable (the floating pill, the hero composer's send button),
copy the pattern:

| State | Solid brand button | Outline / text button | Raised pill |
| --- | --- | --- | --- |
| Rest | `bg-brand text-white` | `.brand-outline-button`, or `text-brand-600` | `bg-brand` + brand shadow |
| Hover | `hover:bg-brand-dark` | 8% blue wash / `hover:text-brand-700` + underline | `hover:-translate-y-0.5 hover:bg-brand-dark` |
| Focus | Global brand ring (2px, offset 2px) | Same | Same |
| Pressed | Same as hover | Same as hover | `active:translate-y-0` |
| Disabled | `disabled:opacity-50 disabled:pointer-events-none` | Same | Same |
| Cursor | `pointer` (global) | `pointer` (global) | `pointer` (global; add `cursor-pointer` too on custom ones) |

Other rules:

- Transitions on hover are `transition-colors` or `transition-[translate,background-color] duration-200` (Tailwind v4 moves things with the `translate` property, so a `transform` transition would make the rise jump).
- Links in running text are `text-brand-600 underline underline-offset-4`, `hover:text-brand-700`.
- Elements that are hidden but still in the DOM (faded-out floating bars, collapsed panels) take
  `pointer-events-none`, `aria-hidden` and `tabIndex={-1}` so they can't be clicked or tabbed to.
- Open and closed things (FAQ `details`, menus) show their state with an icon that turns (`group-open:rotate-45`)
  and respond to Escape where it applies.

## Motion

- Easing: `cubic-bezier(0.2, 0.8, 0.2, 1)` for almost everything (`ease-[cubic-bezier(0.2,0.8,0.2,1)]`).
- Durations: 200ms for hover, 300ms for small layout changes, 500–700ms for elements arriving, 1s for the hero.
- Distance: things rise 8–24px as they arrive; nothing slides in from off screen except sheets.
- Page load (home): the headline and the hero slideshow fade up together, then the rest of the hero (`hero-headline`,
  `hero-with-headline`, `hero-after` in `index.css`). They pause while the welcome screen is up. Stacked (below
  `lg`), the slideshow first sits just under the headline, then glides down as the intro, message box and checks fade
  in one by one above it (`hero-slides-unfold`, `hero-after-late`).
- Move things with `transform`/`translate`, not by animating layout: an intro that pushes content down after load
  counts as a layout shift (CLS) and hurts search ranking. The hero slideshow is offset by a measured transform
  (`--hero-lift`), so the page records no shift.
- Scroll-played sequences (`useScrollDriven` in `pages/VariantD.tsx`) follow the scroll both ways and start while
  the element is still coming into view, so the reader sees them play.
- The hero is at least a screen high and its marble fills the screen, pinned while the hero scrolls. As the hero
  scrolls away the veins break up into 3px grains, a drifting patch at a time and roughly top to bottom, and each grain
  flies outward and up and fades, while the clouding fades out behind them; gone once three quarters of the hero has
  passed (`components/sections/HeroMarble.tsx`, a canvas built on the first scroll). It follows the scroll both ways and
  does not move on its own. It loads 2 s after the page and fades in once over 1.2s; reduced motion shows it still,
  unpinned and without the fade. Grains are never darker than the darkest vein, so the copy keeps its contrast.
- Reduced motion: every animation needs a still version. Use `motion-reduce:` utilities, the
  `prefers-reduced-motion` block in `index.css`, or `useReducedMotion()` for scripted motion, and show the finished
  state rather than nothing.

## Components to reuse

- `Button` (`components/ui/Button.tsx`): every button. Marketing calls to action use `variant="primary"` or
  `"brand-outline"` with `size="xl"`.
- `RozAvatar` (`components/ui/RozAvatar.tsx`): Roz's photo wherever a message is from Style Forage.
- `Wordmark` (`components/variants/FoilMark.tsx`): the logo lockup, "STYLE", the gold sprig, "FORAGE"; the hand
  appears on hover. Never set "Style Forage" in type as a logo.
- `HeroComposer` and friends (`components/sections/TextRoz.tsx`): the message box; every "Text Style Forage" path
  goes through it or `startChat`.
- `cn()` (`utils/cn.ts`): merge class names so a `className` prop overrides cleanly.
- Form fields (`pages/Contact.tsx`): a 14px semibold label above; `rounded-xl border border-stone-300 bg-white px-4 py-3 text-[16px]`,
  `hover:border-stone-400`, and on focus `focus:border-brand-600 focus:ring-2 focus:ring-brand-600/25`. 16px text keeps
  phones from zooming in. The form sits in a white `rounded-[20px]` card with the panel shadow.

## Imagery

- Photos are warm, natural light, real clothes. Frames are `rounded-[24px]` with `object-cover` and a set
  `aspect-*` so nothing jumps while loading.
- Any large photo shown on phones gets a smaller copy and `srcSetFor()` with `sizes` (see `AGENTS.md`).
- Every image has alt text that says what's in it; decorative images use `alt=""`.
- The share image is `public/images/share-home.jpg` (1200×630); update its alt text and `?v=` in `index.html` when
  it changes.

## Voice and copy

- Style Forage is the brand and the subject ("Style Forage plans it"); Roz is the stylist behind it.
- Short, calm, specific. Sentence case. No exclamation marks.
- Curly apostrophes and quotes (’ “ ”) in page copy.
- Calls to action say what happens: "Text Style Forage", "Ask about a retainer".
- Prices and offers must match `AGENTS.md` and the structured data in `index.html`.
- Never present the old placeholder testimonials, or any made-up client, as real.

## Accessibility basics

- Contrast at least 4.5:1 for text, 3:1 for icons and large text (numbers above).
- Every control is reachable and usable by keyboard, with a visible focus ring.
- Icon-only buttons have an `aria-label`; decorative icons have `aria-hidden`.
- Headings go in order; each page has one `h1`.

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
- [ ] **Copy.** Follows the [writing style](writing-style.md); prices match the current offers in `AGENTS.md`.
- [ ] **Lean.** You've looked at it once more and taken something out. See [Keep it lean](#keep-it-lean).
- [ ] **Build.** `npx vite build` passes.

## Keep it lean

What to leave out. Adapted on Dec 25 from the `deslop-ui` skill
([gwevans/skills](https://github.com/gwevans/skills/tree/main/skills/deslop-ui), as of commit `bccaa78`), keeping what helps
this site. If the skill and this page ever disagree, this page wins.

**Words**

- **One fact, one place.** Say a price, a time or a promise where the visitor first needs it, and once more beside the button
  that acts on it. An answer under Questions may repeat it, because someone has asked. Never twice in one screen.
- **A label earns its place.** The small label above a heading says something the heading doesn't: not "Price" over a price.
- **Numbers mean order.** Number steps. A list whose order doesn't matter has no 1, 2, 3 and no 01, 02, 03.
- **A list of what's included uses plain names**, the ones a client would search for: "Tailoring and alterations". Save the
  character for the sentence under it.
- **A tick means "you get this".** A cost, a limit or a condition goes in the small print, never beside a tick.
- **No invented numbers**, in a sample card either. Sample plans, texts, closets, calls and the crew's cards carry no "Sample …, for illustration." line (owner, Dec 29: not needed; `SampleNote` is gone).
- Short text of a sentence or two uses the width it has. Only a paragraph that would run past three lines is held to 50–60
  characters.

**Boxes and decoration**

- **No box in a box.** Inside a card, separate things with space or one hairline. Buttons and form fields don't count.
- **A badge is for the exception** a visitor must notice, never for the normal state.
- Panels are plain. Gradients only darken a photo behind words or make foil. No glows, pulsing dots, sparkle icons or emoji as icons.
- Leave out counts and timestamps the visitor can't use: not "4 dates coming up" above four dates.

**Layout and behaviour**

- **One filled button on screen at a time.** The floating pill steps aside for any other way to text: put `data-text-start` on
  it, or `data-variant-pricing` on a price panel. A page's own main action is filled wherever it appears.
- The main button shows without scrolling on a small laptop (1366×650) and a small phone (390×664).
- The same thing looks the same on every page: steps, price panels, sample plans. Change one, change them all.
- Selecting or hovering never pushes anything around it or changes a font weight. (A button's 2px rise pushes nothing.)
- Things that belong together sit close; the bigger gap goes between groups. A control sits next to what it changes.
- For a big redesign, show about three different layouts and wait for a choice. When something goes, its code goes too.

**What we didn't take**, so nobody brings it in later:

| The skill says | Here | Why |
| --- | --- | --- |
| No small labels above headings, no capitals | Kept, with the limit above | Headings here are sentences, so the label is what tells a skimmer where they are |
| No `·` between words | Fine in labels and captions, once a line; never in a sentence | It's how a phone shows "4:30 PM · 45 min" |
| Secondary explanations go in tooltips | Under Questions | Tooltips don't work on a phone |
| No slogans | Two, named in the [writing style](writing-style.md) | They're the brand's own lines |
| Logos in place of names | Publications Roz worked for stay in words | Their logos would read as an endorsement |
| No numbering like 01, 02 | The phone menu keeps its numbers | A settled design; see [The phone menu](#the-phone-menu) |
| Charts, tables, empty states, skeletons, monospace | Follow the skill in admin | The public pages have none |

Every public page was checked against these rules on Dec 25 and the exceptions were fixed the next day. If you keep
something that breaks one, change the rule to say so.

## Colour

Tokens live in the `@theme` block of `index.css`. Use the Tailwind names, never a raw hex in a component (art such as
foil and gradients is the exception).

| Role | Token | Use |
| --- | --- | --- |
| Brand blue | `brand` = `brand-600` (#1F5FD6) | Primary buttons, eyebrows (the home hero's is `stone-600`: its headline carries the blue), links, check marks, focus ring |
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
- Texture: the days in between (`Handled`) on the home page, Evergreen's price panel there and on `/evergreen`, and the footer on every page, sit on a white marble (`.marble` in `index.css`, `MarbleBackdrop.tsx`, made
  by `scripts/marble-texture.mjs`: warm grey clouding and hairline veins, no colour). It is the only texture on the
  site besides the hidden `/eden` page; keep it to those. The footer's and the panels' (`.marble-panel` on the panel) stay still and run to the edge; over them small text is `stone-600` or `gold-700` and links or link hovers `brand-700`. Any vein can lie behind any line of text, so behind text it is held at 25%
  (`--marble-strength`). That section's marble is 40% in its open space, with a soft white wash behind each block of
  text (`.marble-hush`) that brings it back to 25% there; give any new text in that section the class. Over the darkest vein that keeps the section's 12px label at 5.85:1 in `brand-700` (its
  eyebrow is `brand-700` here, not the usual `brand-600`, which would fall to 4.19:1), `stone-600` text at 5.58:1 and
  the panels' gold ticks at 3.19:1. The small grey label is `stone-600` for the same reason (`stone-500` fails over any
  vein). `gold-600` reaches 3:1 at no more than 28%. Check again if you strengthen it or put lighter small text in the section. It fades out at its bottom edge.
  A `border-t` line separates the hero from the problem section below it.
- Page width: the `wrap` constant (`max-w-[1200px]`, growing to 1440px on very wide screens, side padding 20–48px).
- Sections: the `section` constant (`py-16 md:py-28`; 80px on phones until Dec 27), separated by `border-t border-stone-200` or a change of surface.
- Section heads: eyebrow, then title (`mt-4`), then lede (`mt-5`/`mt-6`); content starts `mt-8 md:mt-14` to `mt-10 md:mt-16` below.
- Heading width (Dec 28, the owner's call): no width in characters. A heading runs the full width on phones and is capped at
  half the screen from `md` (`headlineWidth` in `SiteChrome.tsx`: `md:max-w-[50vw]`, with `text-balance`). In a column, the column
  sets the width. (Laptops between `lg` and `xl` kept one fixed width on "You'll still look like you." until Dec 29, so "you." wasn't left alone; its replacement balances without it.)
- Two-column sections use a 7/5 split (`grid-cols-[minmax(0,7fr)_minmax(0,5fr)]`) with `gap-16` on desktop, stacked
  on phones.

## Type

Headings and short statements are Cormorant Garamond (`font-serif`); everything else is Inter. Pick a role below rather
than a new size: a size or weight that isn't here makes a section look like it came from another site.

| Role | Size, phone → `md` | Weight, line, tracking | Where |
|---|---|---|---|
| Hero headline | up to 88px | 600, 0.98, -0.02em | Once per page |
| Statement | 44 → 80px (`clamp`) | 600, 0.98, -0.02em | "Your life is full by design." (76px at most) and the close. Nothing else comes near it |
| Section heading | 40 → 60px, the `h2` constant | 600, 1.04, -0.01em | Every section |
| Figure | 52px (step numbers: 40 → 52px) | 600, 1 | Prices, and the How it works numbers in `gold-600`, with `lining-nums` (an old-style 1 reads as a small I). Never larger than the section's heading |
| Card title | 30px, `text-[1.9rem]` | 600, `leading-tight` | Price cards, a headline partway through a section (the problem's shopping trip). Evergreen's name on its price panels is larger, 36 → 40px, so its leaves read (`EvergreenName`) |
| Row title | 22px, `text-[1.4rem]` | 600, `leading-tight` | Titles in lists and small cards, the How it works steps, the problem's moments |
| Serif prose | 22 → 26px, `text-[1.35rem] md:text-[1.6rem]` | 400, `leading-snug`, `stone-700` | One short passage a section turns on, and Roz's words on the call (22px). Regular weight (the first sentence of Roz's story is 600: Dec 27), so it never reads as a heading |
| Lede | 17 → 18px, the `lede` constant | 400, 1.6, `stone-600` | Under a section heading, and the section's closing line |
| Body | 15–16px | 400, 1.6, `stone-600` | Lists, answers, cards. Text messages are 15px, `leading-snug`. A link in a sentence keeps its size, at 500 |
| Label | 12px, uppercase; the `eyebrow` constant in blue | 600, 0.16em | Above headings; `stone-600` for labels inside a section |

Line breaks: `text-balance` evens out the lines, so use it only for headings, labels and centred text. A sentence in a list
or a card takes `text-pretty`: it fills the width and never leaves one short word alone. Balanced, it stops halfway and looks
like its box is too narrow (Dec 25).

## Shape and depth

| Element | Radius | Shadow |
| --- | --- | --- |
| Buttons, pills, chips, toggles | `rounded-full` | Brand pill: `shadow-[0_10px_30px_-8px_rgba(31,95,214,0.55)]` |
| Photos and their frames | Square, never rounded | None |
| Panels and cards | `rounded-[20px]`, `rounded-2xl`, `rounded-3xl` | `shadow-[0_12px_40px_-12px_rgba(28,25,23,0.18)]` |
| Notes over photos (Roz's texts) | `rounded-2xl` | `shadow-[0_18px_40px_-20px_rgba(28,25,23,0.5)]`, `bg-white/85 backdrop-blur-md`. A client's text is solid `brand` with white text, right-aligned |

Shadows are warm (stone-900 at low alpha) or brand blue under a blue pill; never grey-black.

Large photos are cut square and cropped tall, 2:3 like a magazine page. (A Soft / Sharp switch for this was removed on
Dec 22; don't bring back rounded photos.) Cards, buttons, notes over photos and the phone mock-ups keep their rounding.

Give a new large photo, or the box that clips it, `aspect-[2/3] w-(--tall-photo)`: `--tall-photo` (`index.css`) narrows
the photo so all of it fits on the screen. Keep the face and the outfit in the tall crop, and give a landscape source
`WIDE_IN_TALL_SIZES` (`utils/srcSet.ts`) so it stays crisp.

The one exception is the home page's problem and How it works spread (`components/variants/Why.tsx`, Dec 24): from `lg`
each photo fills 45% of the page, runs to the edge of the screen and is as tall as the words beside it, first right, then
left; below `lg` it sits above the words, edge to edge. The words stay on `wrap`'s edges, in the usual sizes
(see Type). The packed rail is black and white, warmed to the ink and `sand-50`, with a light grain that hides its small
original; Roz's photo is in colour. Keep that turn if either photo is replaced: grey while it's a problem, colour once Roz is in it.

## Interaction states

Every clickable element needs all five states. The `Button` component (`components/ui/Button.tsx`) has them built
in, so use it for buttons; when a custom element is unavoidable (the floating pill, the hero composer's send button),
copy the pattern:

| State | Solid brand button | Outline / text button | Raised pill |
| --- | --- | --- | --- |
| Rest | `bg-brand text-white` | `.brand-outline-button`, or `text-brand-600` | `bg-brand` + brand shadow |
| Hover | `hover:bg-brand-dark` | 8% blue wash / `hover:text-brand-700` + thread underline | `hover:-translate-y-0.5 hover:bg-brand-dark` |
| Focus | Global brand ring (2px, offset 2px) | Same | Same |
| Pressed | Same as hover | Same as hover | `active:translate-y-0` |
| Disabled | `disabled:opacity-50 disabled:pointer-events-none` | Same | Same |
| Cursor | `pointer` (global) | `pointer` (global) | `pointer` (global; add `cursor-pointer` too on custom ones) |

Other rules:

- Transitions on hover are `transition-colors` or `transition-[translate,background-color] duration-200` (Tailwind v4 moves things with the `translate` property, so a `transform` transition would make the rise jump).
- Text links use the thread underline (`link-thread` in `index.css`), never a plain `underline`: on hover or focus a
  brand-blue line draws in from the left, and leaves to the right. Put `link-thread` on the words (a `<span>` when the
  link also has an icon). Alone it is bare at rest, for lists of links such as the footer; add `link-thread-rest` for a
  line that always shows, which links in running text need: `link-thread link-thread-rest text-brand-600
  hover:text-brand-700`. An arrow after the words takes `link-arrow`, or `link-arrow-out` for a link that leaves the site.
- Elements that are hidden but still in the DOM (faded-out floating bars, collapsed panels) take
  `pointer-events-none`, `aria-hidden` and `tabIndex={-1}` so they can't be clicked or tabbed to.
- Open and closed things (FAQ `details`, menus) show their state with an icon that turns (`group-open:rotate-45`)
  and respond to Escape where it applies.

## Motion

- Easing: `cubic-bezier(0.2, 0.8, 0.2, 1)` for almost everything (`ease-[cubic-bezier(0.2,0.8,0.2,1)]`).
- Durations: 200ms for hover, 300ms for small layout changes, 500–700ms for elements arriving, 1s for the hero.
- Distance: things rise 8–24px as they arrive; nothing slides in from off screen except sheets.
  The questions before a text move 24px sideways instead, because they go on and back (see [The questions](#the-questions)).
- Page load (home): the headline fades up while the hero slideshow fades up, then the rest of the hero follows
  (`hero-with-headline`, `hero-after` in `index.css`). They pause while the welcome screen is up. Stacked (below
  `lg`), the slideshow fades up in its place together with the copy above it.
- The hero slideshow's tabs sit on the photo, with the same gap below as at the sides, in line with Roz's text above them.
- The hero slideshow (`hero-stage` in `index.css`, driven by `HeroOccasions.tsx`) rests flat. As the page scrolls past it,
  at every width, it turns to the left (26° as the fading starts, 40° by the end) and its layers pull apart: the photo and its thin pale edge sink back,
  Roz's text comes forward and lifts away, the tabs hold the middle (less far apart below `lg`). Just past halfway,
  the text and the tabs fade out, then the photo; the turn and the parting carry on at the same pace until the photo has
  fully gone, so nothing fades while standing still. It follows the scroll both ways; reduced motion keeps it flat
  and visible. It is the only photo on the site that turns.
- The problem and How it works photos carry one conversation, played by scrolling (`Why.tsx`): a client's three late texts
  over the packed rail, unanswered; then over Roz's photo their last text again, her typing dots, her answer, and her outfit
  card, titled with the weekday itself ("Monday, sorted."; flat lays, `components/ui/FlatLay.tsx`, each with its name and brand). Each text pops in from its own corner in 450ms, the client's from the right, Roz's from the left. Roz's photo
  is black and white until her answer lands, then turns to colour in 1.4s; scrolling back rewinds both. Reduced motion shows
  every text, in colour. Keep the texts clear of Roz's face: on phones the photo is taller to make room.
- Photos that follow the Women / Men switch use `SwapPhoto` (`components/ui/SwapPhoto.tsx`): the new one fades in over the old
  in 0.65s, as the hero's slides do, once it has loaded. Roz's text in the hero comes in again with it. Reduced motion swaps them.
- On each slide change Roz's text fades out (0.3s), her typing dots show, then the next text fades in (`HeroBubble.tsx`).
- The hero's headline is two lines, the second in brand blue. It opens on "Impeccably dressed" / "for what's next." for
  3.6s, then what for follows the slideshow beside it ("for the keynote.", "for the work trip.", and "for the new role."
  last). Every time the slides come round it opens on "for what's next." again, over the keynote photo, which stays on
  screen that much longer. A tapped tab gives its own words straight away. On the gifts slide it reads
  "Impeccably chosen" / "client gifts.", since gifts aren't worn. Each set must fit its line at every width. The words
  that change fade in over 0.65s, as the photo does (`hero-swap`), and the slideshow runs while any of the hero is on
  screen, because stacked the photo starts below the headline. Reduced motion stops the slides, so the headline stays on
  the opening words. The lines fade up one after the other, the second 0.45s behind (`hero-line` in `index.css`), painted
  from the first frame, in the background colour, because the headline is one of the page's largest paints. The line
  under it is two sentences, one per line, the second with balanced wrapping on small phones.
- "Your life is full by design." (`FullLifeHeadline.tsx`, `FullLifeHeadline.css`), the headline of the days in between (the hero's until
  Dec 23), plays once when it scrolls into view. It rises letter by letter, 45ms apart; "Your life is full"
  fills with brand blue from the bottom like water, starting just as its last letter lands, and stays blue; "by design." follows, and its period comes out of
  the n's shoulder and rolls down the letter's edge to its place (4.4s in all, readable at about 2s). Letters only
  move up and down, never tilt or stretch. The moving letters are a decoration over the real text, which takes
  over at the end. Clicking "design." replays the period: it rolls away to the right, fades, and comes out of the n again.
  Reduced motion shows it finished. The letter positions, the n's outline and the period's path fit this font, weight, tracking,
  leading and wording only. Once on the site, on this headline only.
- Hovering "design." (`OutlinedWord.tsx`), once the entrance is over and only with a real pointer, leaves just the outline of the
  word: the black fades out as a thin ink line round each letter fades in (0.25s), and the period becomes a small ring, which
  it stays while it rolls on a click. Leaving fades the black back. Plain line work only: no bevel, shadow, texture or picture
  on a letter (a carved-marble version was tried and removed). Phones and reduced motion keep the solid word. Keep the
  outline to this one word.
- Kept in the code but not used: the version whose "full" sprouts three leaves (`LeavesHeadline`
  in `HeadlineSprig.tsx`, `hero-leaf`). Never show both.
  The leaves are the logo's own, lines in the text colour and filled white. Don't redraw them. They are cut along the
  l's right edge with an even gap, so they pass behind it; that cut fits this font, weight and tracking only. The tall
  and the wide one grow first, then the little one comes up last, behind them both, swinging in from the other side.
  Each goes slightly past its place and settles (timings chosen by eye: keep them); reduced motion shows them grown.
  They take no width, so "full" must end its line.
- Move things with `transform`/`translate`, not by animating layout: an intro that pushes content down after load
  counts as a layout shift (CLS) and hurts search ranking.
- Scroll-played sequences (`components/useScrollDriven.ts`) follow the scroll both ways and start while
  the element is still coming into view, so the reader sees them play.
- The client quote under the prices (`components/variants/ClientQuote.tsx`) lights up word by word with the scroll: each word goes
  from 22% to full strength, then the name fades in over the last fifth. Before the end it follows the scroll both ways; once it
  has been read it stays lit, the one exception to the rule above. Reduced motion shows it plain. For one quote, not for headings or body text.
- The marble behind the days in between fills the whole section and scrolls with it (it is not pinned to the screen), fading out
  over its last 120px into the section below. As soon as the photo's foot is four fifths of the way down the screen, the veins break up into
  3px grains, starting with what is on screen, a drifting patch at a time and roughly top to bottom; each grain flies
  outward and up and fades, while the clouding fades out behind them; gone as the section's foot nears the top of the
  screen (`components/sections/MarbleBackdrop.tsx`, a canvas built ahead of the crumble). It follows the scroll both
  ways and does not move on its own. It loads when the section is within a screen of view and fades in once over 1.2s;
  reduced motion shows it still and without the fade. Grains are never darker than the darkest vein.
- The Evergreen card (`WardrobeCard`, `finish="black"`): brushed near-black metal (fine horizontal strokes) with a thin bright rim, EVERGREEN
  under the Style Forage name, the hand in gold foil, the lettering pressed in gloss black, tone on tone. The metal is lighter
  behind the words so they can be made out (below 4.5:1, an exception for this sample card; its content is in the button's
  label). The back holds only "It's handled", the code (a gold plate with dark squares: it is real and must scan, and is a link once the card is turned) and "Reach us any time". The hand, the client's number
  and the code are its only gold, and despite the name nothing on it is green.
- `/eden`, the page behind the card's QR code (`pages/Eden.tsx`, `components/eden.css`), is art, outside the usual palette
  and light look. On computers (1024px up) the film hangs in a carved gilt frame on blue damask, and glides aside as the message
  appears on the wall; below that the film fills the screen with the message over it. Reduced motion shows the last frame
  and the message in place. On computers the page stays dark until the frame, wall and film
  have loaded (8s at most), then appears whole.
  "Watch again" restarts only the film, its last frame dissolving into the first (900ms); on computers the painting and the
  message stay put, and on phones and tablets the message, which lies over the film, fades until Eve looks up again.
  Frame and damask are made by `scripts/eden-frame.py`. Keep these textures to this page.
- The 404 (`pages/NotFound.tsx`, `components/notFound.css`) is art too, and dark: an old master painting of the serpent and
  the bitten apple that says 404 itself. Two gilded 4s stand among its leaves, behind the leaf, the coils and the
  branch, and the apple is the 0. `scripts/not-found-art.py` paints them in; the source is `design/not-found/serpent-apple.webp`.
  The painting sinks into its own dark, which carries the words (white, 85% for the lede, 70% at least for small text), and
  is sized so the headline and both buttons fit on the first screen. It comes up over 1s, the words rise after it, and the
  snake's tongue stays out and wiggles slightly; reduced motion shows it still.
- As the member card flies in through its runway (`WardrobeCard`), eight status updates of the kind a client gets
  (coat shipped, tailoring ready, an approval, a return) swirl around it in 3D, turning about one and a quarter
  times with the scroll and passing in front of the card and behind it; from about halfway each lifts, widens its
  orbit and fades, so all are gone before the card docks (`components/sections/StatusOrbit.tsx`, styles in
  `WardrobeCard.css`). Decorative and off with reduced motion, like the fly-in itself. The runway's height is set in
  `index.css`, so it is there before the card's code loads and `/#services` lands on the prices.
- On the home page's price cards, Evergreen comes in first: its panel fades in (0.35s) as the flying card nears its
  place and the panel is on screen, and the One event card follows 0.3s later (`.land-settle` in
  `WardrobeCard.css`). Both just show when the page opens on the prices, and with reduced motion.
- The crew cards (`components/variants/RozCrew.tsx`) step through three states in a footer: working (the job's icon in
  a turning ring), done (a solid blue tick) and with Roz (Roz's photo in a gold ring). The mock above it is plain
  rows on the card, with no panel, outlines or badges. The row the footer names takes a tint at the same time, blue while the crew has it and gold once it is with Roz. One card changes every 1.7s, so each
  line holds for about five; it runs only while the section is on screen, and reduced motion rests every card on Roz.
  Below 768px each card is one compact row with no mock (Dec 25), because the full cards put the price a screen further down:
  a photo of the piece the status is about, the status icon as a badge on its corner, then name, job and status. The photo
  changes with the status, and shows both pieces while Roz reviews the shortlist. The pieces are part of each side's story in
  `data/sampleClients.ts`, so name only what the photo shows, and keep a status to about 34 characters so it stays on one line.
  Retailers' photos (`occasion-picks`) aren't used here: they belong next to a link to the product.
- One hairline joins Roz to the crew cards (`components/variants/CrewLine.tsx`): from the foot of her video on
  desktop, from its left side and down the margin past her story when stacked. It draws down with the scroll and stays attached while the cards
  deal out. A blue glint runs down when a card starts a job and a gold one runs up when it reaches Roz; that card's
  branch stays gold while it is with her. Reduced motion shows the finished line without glints.
- Reduced motion: every animation needs a still version. Use `motion-reduce:` utilities, the
  `prefers-reduced-motion` block in `index.css`, or `useReducedMotion()` for scripted motion, and show the finished
  state rather than nothing.

## The lockup

The name and the mark appear together in one arrangement only, the one in the site's top bar: "STYLE", the two apples,
"FORAGE", on one line. The full lockup is the same with the hand holding the apples, as in the footer.

- Never stack the apples above or below the words, set them beside the name, or set "Style Forage" in type as a logo.
- The one exception is a place where the wordmark stands on its own with no mark joined to it, like the 3D member card
  (`WardrobeCard`, and the logo on its Wallet pass).
- The apples alone are a mark, not a lockup (favicon, app icons, the card's medallion). The name in running text (a
  sentence, an email sign-off, a notification's app name) is just text.
- On the site use `Wordmark`, or `ReachMark` in the footer. In generated images use `lockup()` from
  `scripts/lockup.mjs`. Don't redraw it.
- The full lockup's hand either runs off an edge or shows whole. Running off: cut the arm where the footer does
  (`hand: 'cut'`) and put the cut on the bottom edge, a rule or a frame. Standing free: the whole hand, to its closed
  end, as the top bar's hover shows it (`hand: 'whole'`).

## Components to reuse

- `Button` (`components/ui/Button.tsx`): every button. Marketing calls to action use `variant="primary"` or
  `"brand-outline"` with `size="xl"`.
- `RozAvatar` (`components/ui/RozAvatar.tsx`): Roz's photo wherever a message is from Style Forage.
- `Wordmark` (`components/variants/FoilMark.tsx`): the lockup (see "The lockup" above), "STYLE", the two-apple sprig,
  "FORAGE"; the hand appears on hover. The sprig and hand take the letters' colour: black (`stone-900`) everywhere, white only where the
  wordmark is white over the welcome's photos. The footer's mark is black too. The logo is not gold
  (it was gold foil until Dec 21). The favicon is the bold sprig in black on white (`public/images/favicon*.png`); the app icons
  (`app-icon-180.png`, `app-icon-192.png`, and the 800px `app-icon.png` used as the structured-data logo) are the fine
  line sprig in black on white, at 55% of the icon's height.
- `EvergreenName` (`components/variants/EvergreenName.tsx`): "Evergreen" with a small branch and two leaves growing out of its last n,
  for the name on the price panels (home page and `/evergreen`). The leaves are the logo's, solid because its fine lines
  vanish at this size, and in the text's own colour, so they read as part of the word: never green, blue or gold. It fits
  Cormorant Garamond 600 with no letter-spacing, at 36px or larger; smaller, the leaves look like an apostrophe. In a
  sentence, a menu or a label, Evergreen is just text.
- `ClothingNote` (`components/variants/ClothingNote.tsx`): what the price doesn't cover, directly under every price (the home
  page's cards, and each offer page's opening and price panel). 15px in `stone-900`, so it reads as part of the price rather
  than as small print. A new place that shows a price gets one too; don't repeat it further down the same panel.
- `FoundingRate` (`components/variants/FoundingRate.tsx`): the founding clients' rate, under Evergreen's price and its `ClothingNote` on
  every price panel. The headline says it's open ("Join now"); only once it's full does the label add "Closed" (`FOUNDING_OPEN`). Type between hairlines with a gold label, not a box inside the panel.
- Top bar (`TopBar`): the wordmark with the Women / Men switch beside it, then the links. The two are one lockup
  (`BrandSwitch`, a hairline between them), on screen at every width and repeated in the same place at the top of the phone menu. On the home page the switch puts the choice in the address
  (`/women`, `/men`), so the link can be shared; read the choice with `useImagePref()` (`utils/imagePref.ts`). No text button: the floating one covers it. `onDark` turns it
  white over a dark picture (the 404) until it floats.
- `MenuOverlay` (`components/variants/MenuOverlay.tsx`): the menu below 1280px. See [The phone menu](#the-phone-menu).
- `Foot` (`components/variants/SiteChrome.tsx`): the footer on every main-site page. It ends on `ReachMark`, the
  wordmark at page width: the hand rises from the page's bottom edge to hold the fruit. The hand is the logo's own
  drawing (`markArt.ts`); don't redraw it. The lower apple's line has square ends,
  tucked behind the upper apple; round ends bulge at this size. It is one unbroken line, because the apple shows before the thumb covers it. The page's edge must cut the wrist before the drawing's own end shows
  (`.foot-stage` in `SiteFoot.css`).
- `HeroComposer` and friends (`components/sections/TextRoz.tsx`): the message box; every "Text Style Forage" path
  goes through it or `startChat`.
- `cn()` (`utils/cn.ts`): merge class names so a `className` prop overrides cleanly.
- Form fields (`pages/Contact.tsx`): a 14px semibold label above; `rounded-xl border border-stone-300 bg-white px-4 py-3 text-[16px]`,
  `hover:border-stone-400`, and on focus `focus:border-brand-600 focus:ring-2 focus:ring-brand-600/25`. 16px text keeps
  phones from zooming in. The form sits in a white `rounded-[20px]` card with the panel shadow.

## Imagery

- Photos are warm, natural light, real clothes. Frames are square-cornered with `object-cover` and a set
  `aspect-*` so nothing jumps while loading.
- Any large photo shown on phones gets a smaller copy and `srcSetFor()` with `sizes` (see `AGENTS.md`).
- The sample closet is drawn, not photographed, because its pieces carry brand names. Use `FlatLay`, and don't mix in
  retailers' product photos or another app's pictures.
- Every image has alt text that says what's in it; decorative images use `alt=""`.
- The 404 has its own share image, `share-404.jpg`: its painting and headline (`scripts/share-404.mjs`), set in `404.html` by `vite.config.ts`.
- The share image is `public/images/share-home.jpg` (1200×630), drawn by `scripts/share-home.mjs` with the home hero's
  headline and first line; when it changes, update its alt text and `?v=` in `index.html`.

## The phone menu

`MenuOverlay` (`components/variants/MenuOverlay.tsx`), opened by the menu button in `TopBar`, on every main-site page
below 1280px (phones, tablets, small laptops). **This is a settled design: keep it.** It has been lost twice, when the home
page was rewritten and when the branch that restored it was never merged, and put back each time. Don't replace it with a dropdown, a side drawer or a dark panel, and
after any merge or change that touches `SiteChrome.tsx`, open the menu at 390px and check it against this list.

| Part | Pattern |
| --- | --- |
| Panel | Covers the whole screen, plain `white`; no leather, texture or navy (the old look) |
| Top row | The same as the bar's: the black wordmark with the Women / Men switch beside it (`BrandSwitch`; moved here from its own row on Dec 22), and a close button where the bar has its menu button |
| 1. Links | One per row, at least 72px tall, with `stone-200` lines between: number (`brand-600`, 01, 02…), serif label (`stone-900`, 28–38px), a small line under it (`stone-600`, 14px), arrow (`brand-600`) |
| Current page or section, and hover | The label turns `brand-600`; on hover the arrow also moves 4px |
| 2. Text Style Forage | At the foot of the screen: the solid brand pill, 56px, the only filled button |

- Motion: the panel fades in over 300ms while each link and the button rise 32px into place one after
  another, 60ms apart, 500ms each on the house easing. This rise is what makes the menu; a plain fade is not enough. Closing
  fades everything together. Reduced motion shows it in place at once.
- Behaviour: the page behind stays still (`overflow` on `<html>`, never the body, which would break sticky parts); focus
  moves to Close, stays inside, and goes back to the menu button; Escape closes it; so does widening past 1280px.
- Content: the links are the page's own nav list (`HOME_NAV`, `SERVICE_NAV`). A new link needs a `note`, its small line:
  under about 30 characters, so it stays on one line.

## The women / men question

`HeroAsk` (`components/look/HeroAsk.tsx`): on a first visit to `/`, "Who are we dressing?" stands in the home hero where the
message box goes. Choosing brings the message box. The full-screen welcome (`LookWelcome`) is only for `/?welcome`.

| Part | Pattern |
| --- | --- |
| Question | A text from Roz: the same white bubble as over the hero photo (`rounded-2xl rounded-bl-sm`, her photo, "Roz now"), with a `stone-200` border and 17px words, because it sits on the page and not on a photo |
| Answers | Under it, two photo buttons as wide as the message box together: "Woman" and "Man" (the top-bar switch stays "Women" and "Men"), the welcome's New role pair cropped to the face and jacket. 144 to 320px tall on phones, taking the spare height of the screen, 160 to 224px from 768px, `rounded-2xl` (they are buttons, so not square like large photos), darkened at the foot, with a white serif label and arrow. On hover the photo grows slightly and the arrow moves. The chosen one gets a blue ring and tick for 400ms while the other fades |

- When: until they choose, here or with the switch in the top bar. No Close in the hero: they can scroll on.
- On phones (below 768px) the hero's words and the question or message box fill the first screen (`100svh`, the height with the
  browser's bars showing), and the photo starts below it. Spare height goes to the two photo buttons first, then evenly above
  and below the words and the box together. The words always sit 32px above the question or the box, so they read as one
  piece. On the smallest phones it grows past the screen.
- Who Roz has worked for (`RozCredits`, 14px, 15px from 768px, the name in `stone-900`) is not in the home page's hero (Dec 29:
  the owner found it far too cluttered there); the home page says it in Roz's story. On the offer pages it goes under the
  buttons, so the button stays on the first screen.
- The two ticks ("Every message read by a real stylist", "Nothing to pay until you decide to go ahead") belong to the message
  box and show only with it, so nothing competes with the two answers.
- Past the hero, still unanswered: the floating "Text Style Forage" pill is the question instead (`StickyAsk`): Roz's bubble at
  15px over two white 56px pills, each with a round photo of the face. The chosen one turns brand blue with a tick, then
  the usual pill takes their place. The page holds still under them while the hero changes out of sight.
- That floating question follows them down the page, so it can be closed: a white 44px round button level with the bubble, at the
  right edge of the pills. The question fades in 200ms, the usual pill takes its place, and it stays closed until the page
  is loaded again. Closing chooses nothing: the hero still asks, and a refresh, or coming back from another page, brings
  the floating question back until they choose (Dec 25).
- The browser remembers the choice (`utils/imagePref.ts`).
- Both the question and the message box are in the page; `html.sf-asking`, set before the first paint in `index.html`, picks
  which one shows, so nothing flashes or jumps on load.
- Motion: Roz's typing dots show as the hero arrives, her question pops in at 1.8s and the answers rise just after. On choosing,
  the message box rises 8px in over 500ms and the rest of the hero glides to its new place over 600ms. Reduced motion shows
  the question and answers at once and swaps them for the box.

## The questions

`GetReadySheet` (`components/sections/GetReadySheet.tsx`, `GetReadySheet.css`): what every "Text Style Forage" path opens
before the text. Full screen at every width (Dec 22; before that a bottom sheet on phones and a box on desktop).

| Part | Pattern |
| --- | --- |
| Screen | Plain white over the whole page, one question at a time in a 560px column. The question always starts at the same height, so it doesn't jump between screens |
| Top row | Back (hidden on the first question), the wordmark, Close; under it a 3px brand-blue progress line on `brand-100`. Stays at the top when a short screen scrolls |
| Order | What’s coming up, when it is, how they want to come across, the note. The date is skipped for a few things in the months ahead, and when their own words already give one; the progress line then counts one fewer. The question fits the occasion ("When does it start?" for a new role) |
| Answers | One per row, at least 60px tall, `rounded-2xl` with a `stone-300` border, `stone-700` on hover (blue is only for the chosen one). A tap shows a tick on `brand-50` for 220ms, then moves on: no Continue button. Going back shows the answer they gave |
| Their own words | The last row, always labelled "Something else", opens a text box and Continue under it |
| Last screen | The drafted note, editable, with womenswear or menswear added if they chose Woman or Man (not for gifts), and the solid Text Style Forage button |

- Motion: the answered screen leaves 24px to the left (200ms), then the next arrives from the right, line by line, 40ms
  apart, 500ms each; Back runs the other way. The whole thing fades in and out over 300ms, sending included. Reduced
  motion swaps screens in place.
- Behaviour: as the phone menu (the page behind stays still, focus stays inside and goes back after, Escape closes). Focus moves to
  each question, never to a text box, so a phone's keyboard doesn't jump up; it comes only when they tap to write. While
  it is open the panel takes only the space left above it, and the box with its Continue button is scrolled into view.

## Voice and copy

How Style Forage sounds, the words to use and avoid, and the checks for a line are in
[writing-style.md](writing-style.md). Read it before changing any words. What's left here is how the copy is built:

- The home page takes a reader from the problem to the offer (Dec 23): the hero's second line says what
  Style Forage does; then the problem and its stakes in moments they recognise, then what this is, then how it works on one real-looking date.
  Lists of what's included live on the offer pages, one link away; the price panels keep to four lines each.
- How it works is one card, not three sections (`components/variants/OneDate.tsx`, Dec 27): a sample client's board meeting on
  January 14, followed through the closet, the plan and the call. The intro above the card names the three steps, not the date (Dec 28).
  Side by side from `lg`, stacked below, divided by hairlines. The small label
  over each title says how often the step happens ("Once, at the start", "Every month", "When it matters"), which explains
  the service to someone who only skims. The pictures play one after another with the scroll: the closet's photos turn into flat lays and pale until
  only the suit is left, beside the empty place of the missing knit; the plan arrives; Roz gives her verdict on the call and the outfit
  appears, shoes included.
- Every sample (texts, closet, plan, call, morning note) comes in two, for the Women / Men switch: `data/sampleClients.ts`,
  one client a side. Each side is one story: the suit and the missing knit in step 1 are what step 2's plan uses and what
  Roz confirms in step 3, so change them together.
- The virtual closet (`components/variants/ClientProfile.tsx`, on `/evergreen`; the client profile until Dec 29) is the full version of step 1's picture: the closet as
  photos taken at home, each row turning into flat lays as it nears the middle of the screen, then Roz's notes. The piece the
  notes call missing is a dashed empty place. It's **made and kept for the client, not an app they use** (they can open it at a private link, but most won't): no tabs, search, filters, counts or
  buttons, and wherever it shows, the line under its name says what it saves them ("Photographed for you, so you only have to
  show Roz your closet once").
- A piece looks the same wherever it appears: the virtual closet, Roz's outfit card and the monthly plan (`PlanLine`) all use the
  flat lays in `public/images/closet/`, listed in `data/closet.ts` and drawn by `scripts/closet-art.mjs`.
- A new role goes last in every list of occasions: the hero's tabs, the message box's examples and questions, the moments,
  the welcome's photos, the One event page.
- The problem and How it works headings say "tomorrow" (`utils/bigDay.ts`), the same in both: people look for help in the
  middle of the problem, and Roz can help in an emergency (Dec 27). On a Friday or Saturday they say Monday. Never use
  today's weekday, which reads as next week. Roz's outfit card names the weekday, because she sends it the next morning.
- Prices and offers must match `AGENTS.md` and the structured data in `index.html`.

## Accessibility basics

- Contrast at least 4.5:1 for text, 3:1 for icons and large text (numbers above).
- Every control is reachable and usable by keyboard, with a visible focus ring. On dark art the ring is white:
  `focus-visible:outline-white!` (the `!` is needed, or the global blue ring wins).
- Icon-only buttons have an `aria-label`; decorative icons have `aria-hidden`.
- Headings go in order; each page has one `h1`.

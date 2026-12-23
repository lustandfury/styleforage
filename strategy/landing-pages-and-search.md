# Landing pages for the two offers, and a starting plan for SEO, AEO and GEO

*Drafted Dec 20, 2026. **Built the same day** in `pages/ServicePages.tsx`, with the [CONFIRM] facts answered: Event Styling is online only, 1–3 outfits, 24–48 hours; the retainer is in person in Toronto and remote elsewhere, starts with a call then an in-home closet edit when possible, has a one-quarter minimum and can be cancelled any time before renewal; the founding-client rate lock stays; Roz has worked for Sharp Magazine, the Huffington Post and Today's Parent; the old blog is offline. The page copy below is the first draft. The live wording is in the code.*

*Copy follows the voice in `icp-long-hours-professionals.md`: warm, calm and specific, about days and seasons, never "membership", "subscription" or "platform". Facts are taken from the live home page (`pages/VariantD.tsx`) and the text assistant (`netlify/functions/lib/onboarding.ts`). Anything marked **[CONFIRM]** is a fact I don't have. Don't publish a page until those are filled in or cut.*

*Revised Dec 20 after feedback: the copy below is superseded where it conflicts with this. The job to be done is not "a look" or "being styled": the client has a high-visibility moment coming up and wants the strategy and the decision taken off their plate, with Roz shaping how they come across and adapting it to each moment. So: lean toward image consultant, not fashionista; lead with career and credibility moments (talks, podcasts and video, interviews, board and investor meetings, new roles, headshots), keep weddings out of the lead; no "styling", "looks", "on trend" or "discount" in page copy; the offers are named by what they cover (**Evergreen**, called Ongoing until Dec 22, and **One event**), not by the billing model, and their pages moved to `/evergreen` and `/one-event` (the old addresses 301 there). Title tags keep the search terms ("personal stylist on retainer", "personal stylist for one event"). The live wording is in `pages/ServicePages.tsx` and `pages/VariantD.tsx`.*

---

## 0. Decisions to make before building

1. **Which search terms each page targets, so the pages don't compete with each other.** The home page title is currently *Personal Stylist on Retainer in Toronto*. The retainer page should own that phrase, and the home page should broaden to the brand and *personal stylist in Toronto*. Proposed split:

   | Page | Main target | Supporting terms |
   | --- | --- | --- |
   | `/` | personal stylist Toronto, Style Forage | stylist for professionals, wardrobe stylist Toronto |
   | `/wardrobe-retainer` | personal stylist on retainer | ongoing personal stylist, wardrobe management service, personal stylist for busy professionals, how much does a personal stylist cost in Toronto |
   | `/event-styling` | event stylist / stylist for one event | what to wear to a wedding, board meeting or interview; online personal stylist; wedding guest stylist Toronto |

   Nobody searches for "Wardrobe Retainer", because it's our own name for the offer. So the slug and the H1 use the product name, and the title tag and the first paragraph use the words people actually search for. These are educated guesses: I don't have search-volume data here. Check them in Google Search Console after a month, or in Google Keyword Planner before launch.

2. **Where the service happens.** Is Event Styling online only (the old service data says "online")? Is the retainer in person in Toronto and remote elsewhere? Where in Toronto? **[CONFIRM]** This decides `areaServed`, the copy and whether Google treats Style Forage as a local business.

3. **Skip the first-visit welcome on these pages.** The women / men welcome covers the page on a first visit. Someone arriving from search or an AI answer should land straight on the content, as on `/c`. A full-screen layer on arrival is also the kind of interstitial Google demotes on mobile. **Done Dec 22 for the whole site:** the welcome now opens only on links that ask for it (`/?welcome`). Since Dec 23 a first visit to the home page (only) gets the choice in a small note at the foot of the page, after the visitor's first scroll, tap or key press; crawlers don't interact, so they never get it.

---

## 1. `/wardrobe-retainer`

**Title (≤60):** Personal Stylist on Retainer in Toronto | Style Forage
**Meta description (≤155):** Keep a personal stylist on retainer. Style Forage plans your outfits around your calendar and handles tailoring, shopping and returns. From $1,500 a quarter.
**Share title:** The Wardrobe Retainer | Style Forage
**H1:** The Wardrobe Retainer

### Opening (the answer block: first thing on the page, plain text, ~50 words)
> The Wardrobe Retainer keeps a personal stylist looking after your wardrobe all year. Style Forage edits what you own, plans outfits ahead of what's on your calendar, and takes care of tailoring, shopping, orders and returns. It's $1,500 a quarter, billed each season, for professionals in Toronto **[and worldwide — CONFIRM]**.

*Why it's written this way: search snippets and AI answers lift a self-contained paragraph that says what it is, who it's for, where and what it costs. Keep the price and the place in it.*

### Who it's for
Your days are already spoken for: client meetings, long shifts, travel, a full calendar at home. You'd rather not spend a Sunday in a fitting room or an evening on returns. You already pay people to look after parts of your life, and you'd like your wardrobe to be one of them.

It works the same way for men and women.

### What's included
- **A wardrobe built around what you own.** We start with your closet, keep what works and fill only the gaps, so every piece goes with the rest.
- **Outfits planned for your calendar.** A short check-in each month: tell us what's ahead, and your outfits are planned before the week begins.
- **Tailoring, out of sight.** Hems, fittings and alterations are arranged for you. **[CONFIRM: batched each season?]**
- **Shopping without the shopping.** When something new is worth having, we find it, order it and handle any returns. You approve every cost by text first.
- **Discounts passed on.** If a retailer gives us a discount on your purchase, the full discount is yours.
- **Roz, by text.** Your looks and your questions go to her. **[CONFIRM: reply time, e.g. within one business day]**

### How a season works
1. **First text.** Tell Roz what's coming up. You'll hear how she'd approach it before you pay anything.
2. **Getting to know your wardrobe.** **[CONFIRM: in-home closet edit in Toronto? photos or video call elsewhere? how long?]** The first few weeks take a little more of your time.
3. **Monthly check-in.** Send a note about the next 60 to 90 days: a board meeting, an offsite, a wedding, a trip.
4. **Outfits ahead of time.** Each plan arrives before you need it, built mostly from what you own.
5. **Everything else, handled.** Tailoring, orders and returns happen in the background.

*Use the board meeting / offsite / wedding / client dinner exchange from the home page here as the example (`CHECKIN_ASK` / `CHECKIN_PLAN`). It shows the service better than any list.*

### Price
**$1,500 a quarter.** That's $500 a month, billed each season.
- Clothing and alterations are separate, and you approve every cost first.
- Founding clients keep their starting rate for as long as they stay. **[CONFIRM: still offering this?]**
- Not ready for a season? Start with **[Event Styling](/event-styling)** for $195. Go on retainer within 30 days and the full $195 counts toward your first quarter, so it costs $1,305.
- **[CONFIRM: minimum term and how to stop, e.g. "Stay one season at a time. Stop any time before the next season starts."]** People ask this before they ask anything else, and answer engines quote it.

### Behind Style Forage (short; link to an About page when there is one)
Style Forage began as a blog more than a decade ago. The stylist behind it is Roz: she styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. **[CONFIRM: name two or three of the titles. Named publications do more for trust and AI recognition than the general claim.]**

### Questions (visible on the page, and as FAQPage data)
- **How much does a personal stylist on retainer cost?** At Style Forage, $1,500 a quarter ($500 a month), billed each season. Clothing and alterations are separate, and you approve every cost before anything is bought.
- **How much of my time does it take?** A short check-in each month and a quick yes or no on anything suggested. The first few weeks take a bit more while we get to know your wardrobe.
- **Do I have to buy a lot of new clothes?** No. The retainer starts with what you own and fills only real gaps, so a wardrobe that works together usually means buying less.
- **Who will I be talking to?** Roz, the stylist behind Style Forage. A small team helps behind the scenes with sourcing, orders and scheduling, but your looks and your questions go to her.
- **Do you work with clients outside Toronto?** **[CONFIRM]**
- **Do you dress men too?** Yes. The retainer works the same way for men and women.
- **Can I cancel?** **[CONFIRM]**
- **Can I try it first?** Yes. Start with Event Styling for one event, $195. If you go on retainer within 30 days, the full $195 counts toward your first quarter.

**Call to action:** *Ask about a retainer* (opens the text flow with `CHAT_RETAINER.retainer`).

---

## 2. `/event-styling`

**Title (≤60):** Event Styling: A Stylist for One Event | Style Forage
**Meta description (≤155):** One finished look for a wedding, interview, talk or dinner, built mostly from what you own. Event Styling with Roz of Style Forage is $195.
**H1:** Event Styling

### Opening (answer block)
> Event Styling is one finished look for a date that matters: a wedding, an interview, a talk or a dinner. Roz builds it mostly from what you already own, suggests pieces for any gaps and handles orders, returns and alterations. It's $195 for one event, **[online, anywhere — CONFIRM]**.

### Good for
- A wedding, as a guest or in the party
- An interview, a pitch or a first week in a new role
- A talk, a panel or a photo shoot
- A gala, an awards night or a client dinner
- A trip where one bag has to cover everything **[CONFIRM: counts as one event?]**

*Each of these is a search people make ("what to wear to a winter wedding in Toronto"). Later each one can become its own guide that links here (see section 4).*

### What you get
- A look built around pieces you own **[CONFIRM: one look, or one or two outfits as the old service data said?]**
- Options for any gaps, each with its price, for your approval
- Orders, returns and alterations handled
- **[CONFIRM: how it arrives, e.g. in your lookbook, and how soon, e.g. within three business days]**

### How it works
1. **Text Roz about the event:** what it is, when and where, the dress code and how you'd like to come across.
2. **Show her what you have.** **[CONFIRM: photos of your closet? a short call?]**
3. **Get your look**, with anything missing priced for your approval.
4. **Wear it.** Anything ordered, returned or altered is handled for you.

### Price
**$195 for one event.** Clothing and alterations are separate, and you approve every cost first.
If you'd like this for everything on your calendar, the **[Wardrobe Retainer](/wardrobe-retainer)** is $1,500 a quarter. Go on retainer within 30 days and your $195 counts in full toward your first quarter.

### Questions
- **How much does a stylist for one event cost?** Event Styling with Style Forage is $195 for one event. Clothing and alterations are extra, and you approve each cost first.
- **How far ahead should I book?** **[CONFIRM, e.g. at least a week; rush possible?]**
- **Do I have to buy something new?** No. The look is built mostly from what you own. New pieces are suggested only for real gaps, and only with your approval.
- **Can you help if I'm not in Toronto?** **[CONFIRM]**
- **Do you style men?** Yes.
- **What if I want help with more than one event?** The Wardrobe Retainer covers everything on your calendar, and your $195 counts toward the first quarter if you join within 30 days.

**Call to action:** *Start with one event* (opens the text flow with `CHAT_RETAINER.event`).

---

## 3. Building them (when the copy is confirmed)

Following `AGENTS.md`:
- Add the routes to `App.tsx` (imported eagerly, since they're prerendered), to `public/_redirects` and to `scripts/routes.mjs` (sitemap and prerender).
- Give each page its own Helmet title, description, canonical, og and twitter tags, an og image and a `BreadcrumbList`.
- Each page gets a `Service` with an `Offer` in JSON-LD, pointing to the business by `@id`. To make that work, give the `LocalBusiness` block in `index.html` an `"@id": "https://styleforage.com/#business"`. The prices must stay identical to `RETAINER` in `components/variants/shared.tsx` and to `onboarding.ts`.
- Each FAQ is visible on its page and repeated as `FAQPage` data. Google no longer shows FAQ rich results for most sites, so don't expect stars or dropdowns in results. The data still helps search and AI systems read the answers. Never mark up questions that aren't on the page.
- Reuse the home page's pieces (pricing cards, check-in exchange, FAQ accordion, text composer, footer) rather than designing new ones. Turn the home page's pricing cards into links to these pages ("What's included →"), and add both pages to the footer.
- Copy to change while we're there: the home page title moves to *personal stylist in Toronto* (section 0.1). `data/services.ts` still describes Executive Membership and a "first year" credit; it isn't shown, but it's stale.

---

## 4. Everything else, for SEO, AEO and GEO, in order

Shared idea: search engines and AI assistants recommend businesses they can **identify** (the same name, description and links everywhere), **verify** (other sites mention them, and real clients review them) and **quote** (plain answers on the page). Most of this happens off the site.

### Do first (this week)
1. **Google Business Profile**, as a service-area business with the address hidden and Toronto as the service area. This is the biggest single lever for "personal stylist Toronto", and it feeds Google's AI answers and Maps. Category: *Personal stylist* (check that it exists in the list). Add Roz's photos, both services with prices, and the site link.
2. **Bing Places, and Bing Webmaster Tools.** ChatGPT's search and Microsoft Copilot draw heavily on Bing's index. Import the Google profile, submit the sitemap, and turn on IndexNow, which Netlify can do with a plugin.
3. **Google Search Console.** Verify the domain, submit `sitemap.xml`, and check that `/`, `/contact` and the new pages are indexed.
4. **Apple Business Connect,** so Siri and Apple Maps know the business. It takes ten minutes.

### Reviews (start now, they take the longest)
5. **Ask every real client for a Google review** after their first look. The old testimonials were placeholders, so there's no social proof on the site yet. Reviews are one of the strongest signals for local ranking and for AI recommendations. Once there are real ones, quote them on the landing pages with first name and job, with permission. Don't add review stars to the structured data for reviews from the site itself: Google doesn't allow that for a business's own reviews.

### Make Roz recognisable (E-E-A-T and GEO)
6. **An About page** (`/about`, indexable) for Roz: her photo, the magazines and brands she worked with by name, how long she's been styling and the blog's history. Add `Person` structured data linking Instagram and LinkedIn with `sameAs`. AI answers lean on people who are named and can be verified.
7. **Consistent identity everywhere.** Use the same name and a one-line description ("Style Forage: personal wardrobe care in Toronto, by stylist Roz") on Instagram, LinkedIn, Google, Bing, Apple and any directory. Instagram's bio should link to the site. Is the old Style Forage blog still online anywhere? **[CONFIRM]** If it is, redirect its posts here: a decade of history is worth keeping.

### Be mentioned elsewhere (this is most of GEO)
8. AI assistants answer "who's a good personal stylist in Toronto?" by summarising lists, articles and threads. So:
   - Pitch the "best personal stylists in Toronto" roundups that already rank (blogTO, Toronto Life, Narcity, local "best of" sites). Ask each one to add Style Forage.
   - Roz's press background helps here: a byline or a quote in a Toronto or business publication ("What to wear to a board meeting") is worth more than a page of our own copy.
   - Reddit threads (r/askTO, r/toronto, r/malefashionadvice) are a big source for AI answers. Roz can answer honestly as herself, but no posting as "a happy customer". It breaks Reddit's rules and does lasting damage if found.
   - Partners the ICP already uses (tailors, dry cleaners, laundry services, Suitsupply or Theory stores) can link to us, and we can link to them.

### Content that answers questions (after the two pages)
9. **"How much does a personal stylist cost in Toronto?"** This is the best page to write next. Few stylists publish prices, and we do. A fair, factual guide (hourly, per event, retainer; what's included; when each makes sense) is exactly what answer engines quote, and the obvious next click is our own price. Don't name or price competitors unless we can cite them.
10. **Event guides**, one per occasion, each linking to Event Styling: what to wear to a winter wedding in Toronto, to a board meeting, to a job interview in finance or law, to a conference talk. Roz's Reels could become short written posts, so each video also lives as text on the site.
11. Keep each guide to the questions people ask, with the answer in the first paragraph and the author named (Roz, with a link to her About page).

### Small technical items
12. `robots.txt` already allows every crawler, AI ones included (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended). That's the right call for a business that wants to be recommended. Leave it as it is.
13. `llms.txt`: cheap to add, but there's little evidence assistants use it. Do it last, if at all.
14. **Measure AI traffic.** In GA4, add a channel group or exploration for referrals from chatgpt.com, perplexity.ai, gemini.google.com, copilot.microsoft.com and claude.ai. Also ask in the first text how they found Style Forage. With traffic this small, a person saying "ChatGPT suggested you" is the clearest signal there is.
15. Every indexable page needs real text in the prerendered HTML (the build already does this). Images need descriptive alt text, and each page needs its own og image.

### What I'd skip
- Separate pages for each Toronto neighbourhood ("personal stylist Yorkville", "…Leslieville"). With nothing different to say on each, they're doorway pages, and Google demotes them.
- Buying links or directory packages.
- Any claim we can't back up yet: client numbers, how much clients save (`icp-long-hours-professionals.md` already says to hold the "$6,000 to $12,000 a year" figure), or "Toronto's best".

# The 30-day LinkedIn pilot

*Drafted Dec 28, 2026. This is the next step in the launch plan, "Brand Repositioning & Landing Page Strategy", v11 (Dec 18, in the owner's Drive). v11 says: lock the landing page, prepare the pilot (target list, DM script, a first text that asks for the event and its date), update Roz's LinkedIn profile, run it for 30 days, then review. The site is locked. This page prepares the rest, brought up to date with the offers as they are now.*

*This repository is public. Keep prospects' names, notes and results in the private tracking sheet, never here.*

## What changed since v11

v11 was written before the Dec 19 to 28 changes. Where they differ, the site and `AGENTS.md` win.

| v11 said | Now |
| --- | --- |
| Event Readiness, $195 | **One event**, $195, by video. One to three outfits, ready within 24 to 48 hours of the call |
| Executive Membership, $2,000 a year | **Evergreen**, $1,500 a quarter. The first 25 clients keep their starting rate as long as they stay |
| Upgrade: $1,805 for the first year | The $195 counts toward the first quarter ($1,305) if they continue within 30 days |
| 100% of trade savings passed back | Preferred pricing *as partner brands sign on*. None is signed, so say nothing about savings |
| "Your first text is free" | "You'll hear how Roz would approach it before you pay anything." Never "free" |
| A prefilled first text that asks for the event and its date | Done: the text questions on the site ask for the occasion, then the date |

## Fix before the first message

The pilot sends people to the site and asks them to pay. Right now, three things would let them down.

1. **There's no way to pay, as far as I can see.** The texting assistant has slots for three payment links (One event; Evergreen's first quarter; the first quarter after One event, $1,305), set in `/admin/inbox`, which I can't read from here. The only Stripe account connected to these tools is the owner's design business, and it has no payment links. Style Forage needs its own Stripe account (or Roz's) and the three links. With live texting off, Roz sends the link herself.
2. **The site promises a reply that doesn't happen.** The questions on `/` and `/evergreen` say the first reply "usually comes within minutes, from Style Forage's AI assistant". Live texting is switched off in production (the messaging service has no keys there), so a text goes straight to Roz's phone and no assistant answers. Either switch the assistant on, or change that answer to what happens now: Roz replies herself, by the next working day at the latest. **Recommended: keep the pilot manual and change the answer.** One to three conversations a day is a manageable load for Roz, her first replies will be better than the assistant's, and she'll hear clients' own words, which `writing-style.md` still lacks. (If the assistant is switched on later, note that the texting service's only line is not a Toronto number.)
3. **Roz hasn't confirmed what the site already says.** The hours (four or five to start, then about 15 minutes in a typical month; about an hour for One event) and when each offer is paid are live, and both are marked as estimates until Roz confirms them. She should read them before anyone is sent to the site.

Also before Jan 4:

4. **Release the waiting batch** as one merge, with the fix in 2.
5. **Roz's LinkedIn profile** (below), and LinkedIn Premium or Sales Navigator. Free accounts can add a note to only five connection requests a month, which rules out a pilot. Premium allows a note on every request. LinkedIn also caps invitations each week (it doesn't publish the number; around 100 is commonly reported), so plan on 10 a day at most.
6. **Ask an accountant about HST.** A business with $30,000 or less of taxable sales over four consecutive calendar quarters doesn't have to register. Five Evergreen clients come to $30,000 a year, so it could arrive within the year, and the prices on the site don't mention tax.

Before the first Evergreen closet edit, but not before the pilot starts: the photographer agrees in writing to hand over the photos and keep no copies, and the tool that makes the flat lays doesn't keep or train on them (`positioning.md`, "Still to decide"). `/privacy` depends on both.

## Timing

- **Dec 28 to Jan 3:** the fixes above, the profile, the warm list and the sheet. Executives are mostly away this week, so it's the time to prepare, not send.
- **Week 1, Jan 4 to 10:** warm messages and comments.
- **Weeks 2 to 4, Jan 11 to Feb 3:** add connection requests to people with a dated moment.
- **Feb 3:** review against the rules below.

January works in our favour. The quarter's board meetings, kick-offs and conferences are being booked, so "what's on your calendar this winter?" is an easy question to answer.

## Who sends, and who finds

The messages come from Roz's own account, in her words, and the replies go to her. The owner can do the finding: build the lists, fill in the sheet and draft each note for Roz to send. Budget about 45 minutes a day of Roz's time (comments 15, requests 15, replies 15). If it takes much more, cut the request count, not the replies.

## Three lanes, warmest first

v11 planned about 15 cold messages a day. I'd keep the daily effort and change the mix. A cold message from a stylist to an executive is the hardest sale here; the Dec 18 room showed real demand from people who had met Roz or heard about her, and the Dec 10 conversation about LinkedIn found that useful comments travel further than links.

1. **Warm, from Jan 4.** People Roz, the owner and Bert already know who fit "Who it's for" in `positioning.md`, starting with the people from the Dec 18 room who asked about her. Aim for 30 to 50 names, messaged over the first week. This is the likeliest source of the first paid clients.
2. **Comments, every day.** Find posts from the target group about an upcoming moment and leave a useful comment: something a stylist would know about that occasion, in one or two sentences, with no link, no price and no "message me". Look at about 10 posts a day and comment on three or four. It builds a public record of Roz's judgment, and it's how cold names get warm before a request.
3. **Connection requests, from Jan 11.** Up to 10 a day, only to people who have announced a dated moment in the next two to eight weeks: a talk, a panel, a podcast or video appearance, a board appointment, a new role. The note has no link and no price. The offer comes in the first message after they accept.

### Where to find them

- Sales Navigator: Greater Toronto Area; Director, VP, CXO, Partner, Founder or Owner; tech, finance, consulting, law and healthcare; "Posted on LinkedIn in the past 30 days" and "Changed jobs in the past 90 days". Women and men equally.
- Post search, past week, Toronto: "excited to speak", "keynote", "panel", "fireside chat", "podcast", "joining as", "board".
- Speaker pages of Toronto conferences and industry events in the next two to eight weeks.

### Leave out

- People who post their outfits for fun: they enjoy choosing, so they're not a fit.
- Stylists, image consultants and fashion people.
- Anyone whose post is about something hard: a layoff, an illness, a loss.

Never mention someone's appearance, photos or body, in a message or a comment.

## The messages

Each is under LinkedIn's 300 characters with its placeholders; keep it there once they're filled in. One question per message, no emojis unless they use them, and the price always comes with what it doesn't cover. Send the follow-up once, then stop.

**Warm, someone Roz knows**
> Hi [first name], I've started something new: Style Forage. I plan what people wear for the days that matter, like a talk, a board meeting or a new role. Is anything like that on your calendar this winter?

**Warm, an introduction**
> Hi [first name], [who introduced you] mentioned you'd asked about me. I'm Roz, the stylist behind Style Forage, and I plan what people wear for the days that matter. Is there a date coming up you'd like help with?

**Connection request** (to someone who announced a moment)
> Congratulations on [the keynote at the conference], [first name]. I'm a personal stylist in Toronto (I styled for Sharp Magazine), and I plan what people wear for talks, board meetings and new roles. I'd be glad to connect.

**After they accept**
> Thanks for connecting, [first name]. If you'd like help with what to wear for [the keynote], reply with the date and you'll hear how I'd approach it before you pay anything. One event is $195. Clothing and alterations are separate, and you approve every cost first.

**Follow-up, once, five to seven days later**
> Hi [first name], if a date comes up later in the year, the details are on styleforage.com/one-event/, with a button to text me.

**When they've heard her approach and want to go ahead**
> Great. Here's the link for One event, $195: [payment link]. Clothing and alterations are separate, and you approve every cost first. Once you've paid, when suits you for a quick video call this week?

**After the event: their words**
> Thank you for trusting me with [the keynote]. Would you write a line or two about working together? I'd only put it on the site if you say yes in writing, and you choose how your name appears.

A yes in writing is what lets `data/clientQuote.ts` show a real client's words (set `real` to `true`).

**After the event: Evergreen** (two messages, within the 30 days)
> Hi [first name], how did [the keynote] go? With Evergreen, I plan every date on your calendar and keep your closet ready in between.

> Evergreen is $1,500 a quarter, and your $195 counts in full toward the first quarter until [date, 30 days after the event]. Clothing and alterations are separate, and you approve every cost first.

**A comment** (an example; write each one for the post)
> Congratulations. For most of a panel you're seated, and the photos are from the waist up, so the jacket and what's under it do most of the work. Good luck on the 14th.

## Roz's LinkedIn profile

v11 calls LinkedIn the pilot channel, so the profile is the first page most prospects will read. It has to say what she does before they scroll. Roz speaks for herself on her own profile, as she does in a text. Every fact here is one she has confirmed; add only what she confirms.

- **Photo:** her own, the same one as the site.
- **Headline:** Personal stylist & image consultant · I plan what you'll wear for the days that matter: a talk, a board meeting, an interview, a new role · Style Forage · In person in Toronto, remotely anywhere else
- **Location:** where she lives (LinkedIn may list Dundas under Hamilton). The headline says where she works.
- **Featured:** styleforage.com/one-event/ and styleforage.com/evergreen/.
- **Experience:** Style Forage (now); stylist, Sharp Magazine; PR for food and fashion brands, The PR Department. Roz adds the dates.
- **About:**

> I plan what people wear for the days that matter: a talk, a podcast, a board meeting, an interview, a new role. Then I keep their closet ready for all the others.
>
> I was a stylist for Sharp Magazine in Toronto, and I did PR for food and fashion brands at an agency, The PR Department. Style Forage is how I work with clients: people whose work puts them in front of others.
>
> You don't need to have hired a stylist before. I start with what you like and what you'd never wear, and I tell you honestly what works. Style Forage orders what you approve, books the tailor and returns anything that isn't right.
>
> One event is $195, by video, for one moment that matters. Your outfits are ready within 24 to 48 hours of our call.
>
> With Evergreen, I plan every date on your calendar and keep your closet ready in between, in person in Toronto and remotely anywhere else. It's $1,500 a quarter.
>
> Clothing and alterations are separate, and you approve every cost first.
>
> Send me the date and the occasion at styleforage.com. You'll hear how I'd approach it before you pay anything.

## The tracking sheet

Private: a spreadsheet in the owner's Drive, never this repository. One row per person:

date first touched · lane (warm, comment, request) · their moment and its date · request sent · accepted · first message sent · replied · texted · heard Roz's approach · paid One event (date) · continued to Evergreen within 30 days (date) · the words they used about why · yes to quoting them

The site can't link a visit to a text (decided Dec 14), so count by name: Roz knows who she messaged. The visit log in `/admin/inbox` shows UTM tags if a link carries them, which counts visits, not clients.

## How to judge it

v11's measure stands: **paid One event clients** in 30 days, then how many continue to Evergreen within the 30-day credit window. Not clicks, replies or visits. Hold the prices for the whole 30 days so the result can be read.

v11's model, at today's prices and this plan's reach. v11 assumed 15 cold messages a day, about 450 people. Within LinkedIn's limits, this plan asks about 250 directly (30 to 50 warm, about 180 requests on weekdays from Jan 11), plus the comments. The rates are v11's assumptions; from cold messages I'd expect the low case or below, and the warm lane is what could lift it. Fees are One events × $195 plus Evergreen clients × $1,305 (the first quarter after the credit).

| About 250 people asked | Paid One events → Evergreen | Fees in the first quarter |
| --- | --- | --- |
| Low: 2% pay for one event, a quarter of them continue | 5 → 1 | $2,280 |
| Mid: 4%, a quarter continue | 10 → 3 | $5,865 |
| High: 6%, a quarter continue | 15 → 4 | $8,145 |

Each Evergreen client is $6,000 a year at the founding rate, so five are $30,000 a year and all 25 founding clients are $150,000. That makes Evergreen the number that matters; One event is the way in. How many Evergreen clients Roz can look after well is still undecided (`positioning.md`) and should be settled before the review.

**Where it breaks** (my thresholds, to agree before Jan 4):

- Fewer than one in four requests accepted, after 50: the profile or the note.
- Fewer than one in ten accepted people reply: the first message.
- Fewer than one in five who hear Roz's approach pay: the first reply, the price or the payment step.

**On Feb 3:**

- Five or more paid One events, and at least one Evergreen client: keep going, and put more time into whichever lane produced them.
- One to four: find the stage that broke, fix it and run two more weeks.
- None: LinkedIn isn't the channel, or One event isn't the offer. Move the effort to rooms like Dec 18's, and to introductions.

Afterwards, add what was learned to "What we've learned" in `positioning.md`, and the words clients used to `writing-style.md`.

## Later, not part of the pilot

- A short address for messages, such as `styleforage.com/hello/`, redirecting to `/one-event/` with UTM tags. It needs a deploy, so put it in a batch.
- v11's wallet pass and savings ledger, once there are Evergreen clients and partner brands.

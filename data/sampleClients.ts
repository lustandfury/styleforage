import type { PieceId } from './closet';
import type { ImagePref } from '../utils/imagePref';

/**
 * The two sample clients behind the page's texts, notes and plans, one for each side of the Women / Men switch. Each is
 * one person's story from top to bottom (what they own in step 1 is what Roz uses in step 2), so change a side as a whole.
 * Voice and brand rules: docs/writing-style.md. The hero's own texts are in HeroBubble.tsx.
 */
interface SampleClient {
  /** Late-night texts over the packed closet; "What do I wear tomorrow?" follows them (Why.tsx) */
  late: [string, string];
  /** Roz's answer the next morning. She works from what she recorded in step 1, so it never sounds as if she can see in */
  answer: string;
  /** The outfit card she sends with it: every piece to put on, shoes included */
  outfit: { piece: PieceId; name: string; detail: string }[];
  /** Step 1: the notes in the client profile, under the closet itself (data/closet.ts), which shows what's staying */
  notes: { label: string; note: string }[];
  /** Step 2: the month ahead (home page and /evergreen). It's called a month, so keep the dates within one */
  plan: { when: string; what: string; note: string; pieces: PieceId[] }[];
  /** Step 1, on the home page: the piece the notes above call missing, in a few words */
  missing: string;
  /** Step 3: Roz's verdict on the call before the plan's first date, and the whole outfit, shoes included (OneDate.tsx) */
  call: { line: string; outfit: { piece: PieceId; name: string }[] };
  /** The days in between: this morning's note, over a photo of them at home. A weekend away, because looking good off duty
   *  counts too. It's on the calendar like everything else Roz plans: a text on a day with no plans isn't something we do */
  morning: string;
  /** What the AI crew is working on (RozCrew.tsx). Name only what the photo shows. `line` is the card's status: keep it
   *  to about 34 characters, so it fits one line on a phone */
  crew: {
    found: Piece & { line: string };
    watching: Piece;
    awards: string;
    lisbon: string;
    returned: Piece & { line: string };
    tailor: Piece & { line: string };
    arriving: Piece & { line: string };
  };
}
interface Piece { name: string; meta: string; photo: string }

const COMING_UP = { label: 'Coming up', note: 'A board meeting, an offsite, a podcast and a client dinner' };

export const SAMPLE_CLIENTS: Record<ImagePref, SampleClient> = {
  women: {
    late: ['I’ve tried on everything I own.', 'In the black blazer I look like I’m going to a funeral.'],
    answer: 'Not the black one. Here’s exactly what to wear, all from your closet:',
    outfit: [
      { piece: 'grey-blazer', name: 'Grey blazer', detail: 'Theory' },
      { piece: 'white-tee', name: 'White tee', detail: 'Vince' },
      { piece: 'navy-trousers', name: 'Navy trousers', detail: 'Just hemmed' },
      { piece: 'brown-loafers', name: 'Brown loafers', detail: 'Vince' },
    ],
    notes: [
      COMING_UP,
      { label: 'Not you', note: 'Shoes you can’t walk in, and loud prints' },
      { label: 'Missing', note: 'One knit that works under the suit' },
    ],
    plan: [
      { when: 'Jan 14', what: 'Board meeting', note: 'Your navy Theory suit, with a new Vince knit under it.', pieces: ['navy-jacket', 'new-knit', 'navy-trousers'] },
      { when: 'Jan 19–21', what: 'Team offsite', note: 'One bag: the Frame jeans, the grey blazer, your white sneakers.', pieces: ['jeans', 'grey-blazer', 'white-sneakers'] },
      { when: 'Jan 27', what: 'Podcast taping', note: 'On camera from the waist up: the new knit, not the striped shirt.', pieces: ['new-knit'] },
      { when: 'Feb 4', what: 'Client dinner', note: 'Straight from the office. Keep the suit, change into the heels.', pieces: ['navy-jacket', 'navy-trousers', 'black-heels'] },
    ],
    missing: 'One knit to go under it',
    call: {
      line: 'The knit works. Brown loafers, not the heels: you’ll be on your feet.',
      outfit: [
        { piece: 'navy-jacket', name: 'Navy jacket' },
        { piece: 'new-knit', name: 'New knit' },
        { piece: 'navy-trousers', name: 'Navy trousers' },
        { piece: 'brown-loafers', name: 'Brown loafers' },
      ],
    },
    morning: 'Off to the cottage today: the Frame jeans, the navy knit and your white sneakers. The blazers stay home.',
    crew: {
      found: { name: 'Camel wool coat', meta: 'Size 8 · in stock', photo: '/images/hero-items/camel-coat.webp', line: 'Camel coat found in your size' },
      watching: { name: 'Cashmere knit', meta: 'Size M · watching for a restock', photo: '/images/hero-items/cashmere-knit.webp' },
      awards: '/images/hero-items/black-sheath-dress.webp',
      lisbon: '/images/crew/lisbon-women.webp',
      returned: { name: 'Ankle boots returned', meta: 'Refund on its way', photo: '/images/hero-items/ankle-boots.webp', line: 'Ankle boots returned' },
      tailor: { name: 'Blazer at the tailor', meta: 'Pickup Tuesday', photo: '/images/hero-items/navy-blazer.webp', line: 'Roz is checking the blazer’s fit' },
      arriving: { name: 'Wrap dress arriving', meta: 'Thursday, by noon', photo: '/images/hero-items/wrap-dress.webp', line: 'Tracking your wrap dress' },
    },
  },
  men: {
    late: ['I’m on my fifth shirt.', 'The navy suit says best man.'],
    answer: 'Not the full suit. Here’s exactly what to wear, all from your closet:',
    outfit: [
      { piece: 'grey-blazer', name: 'Grey blazer', detail: 'Suitsupply' },
      { piece: 'white-polo', name: 'White polo', detail: 'Vince' },
      { piece: 'navy-trousers', name: 'Navy trousers', detail: 'Just hemmed' },
      { piece: 'brown-loafers', name: 'Brown loafers', detail: 'Suitsupply' },
    ],
    notes: [
      COMING_UP,
      { label: 'Not you', note: 'Ties, and anything with a logo on it' },
      { label: 'Missing', note: 'One fine knit to wear instead of a shirt and tie' },
    ],
    plan: [
      { when: 'Jan 14', what: 'Board meeting', note: 'Your navy Suitsupply suit and a new Vince knit, no tie.', pieces: ['navy-jacket', 'new-knit', 'navy-trousers'] },
      { when: 'Jan 19–21', what: 'Team offsite', note: 'One bag: the Frame jeans, the field jacket, your brown boots.', pieces: ['jeans', 'field-jacket', 'brown-boots'] },
      { when: 'Jan 27', what: 'Podcast taping', note: 'On camera from the waist up: the new knit, not the checked shirt.', pieces: ['new-knit'] },
      { when: 'Feb 4', what: 'Client dinner', note: 'Straight from the office. Keep the suit, change into the loafers.', pieces: ['navy-jacket', 'navy-trousers', 'brown-loafers'] },
    ],
    missing: 'One fine knit, instead of a tie',
    call: {
      line: 'The knit works without a tie. Brown loafers, not the black oxfords.',
      outfit: [
        { piece: 'navy-jacket', name: 'Navy jacket' },
        { piece: 'new-knit', name: 'New knit' },
        { piece: 'navy-trousers', name: 'Navy trousers' },
        { piece: 'brown-loafers', name: 'Brown loafers' },
      ],
    },
    morning: 'Off to the cottage today: the Frame jeans, the field jacket and your brown boots. The suit stays home.',
    crew: {
      found: { name: 'Brown brogues', meta: 'Size 10 · in stock', photo: '/images/hero-items/oxford-shoes.webp', line: 'Brogues found in your size' },
      watching: { name: 'Cashmere knit', meta: 'Size L · watching for a restock', photo: '/images/hero-items/cashmere-knit.webp' },
      awards: '/images/hero-items/suit-jacket.webp',
      lisbon: '/images/crew/lisbon-men.webp',
      returned: { name: 'Straw hat returned', meta: 'Refund on its way', photo: '/images/hero-items/straw-hat.webp', line: 'Straw hat returned' },
      tailor: { name: 'Overcoat at the tailor', meta: 'Pickup Tuesday', photo: '/images/crew/overcoat.webp', line: 'Roz is checking the overcoat’s fit' },
      arriving: { name: 'Weekend bag arriving', meta: 'Thursday, by noon', photo: '/images/crew/weekend-bag.webp', line: 'Tracking your weekend bag' },
    },
  },
};

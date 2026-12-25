import type { ImagePref } from '../utils/imagePref';

/**
 * The two sample clients behind the page's texts, notes and plans, one for each side of the Women / Men switch. Each is
 * one person's story from top to bottom (what they own in step 1 is what Roz uses in step 2), so change a side as a whole.
 * Voice and brand rules: docs/design-system.md, "Voice and copy". The hero's own texts are in HeroBubble.tsx.
 */
interface SampleClient {
  /** Late-night texts over the packed closet; "What do I wear on {day}?" follows them (Why.tsx) */
  late: [string, string];
  /** Roz's answer the next morning, over her own photo. True to what that photo shows: grey jackets at the back */
  answer: string;
  /** Step 1: what Roz knows after the call and the closet */
  notes: { label: string; note: string }[];
  /** Step 2: the month ahead (home page and /evergreen) */
  plan: { when: string; what: string; note: string }[];
  /** Step 3: the call's first and third lines, about the pieces it shows (CallMock.tsx) */
  call: { show: string; add: string };
  /** What's handled: this morning's note */
  morning: string;
}

const COMING_UP = { label: 'Coming up', note: 'A board meeting, an offsite, a podcast and a client dinner' };

export const SAMPLE_CLIENTS: Record<ImagePref, SampleClient> = {
  women: {
    late: ['I’ve tried on everything I own.', 'In the black blazer I look like I’m going to a funeral.'],
    answer: 'Not the black one. Your grey Theory blazer is at the back, behind the striped shirts. Wear it with the white Vince tee and the navy trousers we had hemmed.',
    notes: [
      COMING_UP,
      { label: 'Staying', note: 'The navy Theory suit, both blazers, the Frame jeans' },
      { label: 'Not you', note: 'Shoes you can’t walk in, and anything that needs ironing' },
      { label: 'Missing', note: 'One knit that works under the suit' },
    ],
    plan: [
      { when: 'Jan 14', what: 'Board meeting', note: 'Your navy Theory suit, with a new Vince knit under it.' },
      { when: 'Feb 2–5', what: 'Team offsite', note: 'One bag: the Frame jeans, the grey blazer, your white sneakers.' },
      { when: 'Feb 18', what: 'Podcast taping', note: 'On camera from the waist up: the new knit, not the striped shirt.' },
      { when: 'Mar 10', what: 'Client dinner', note: 'Straight from the office. Keep the suit, change into the heels.' },
    ],
    call: { show: 'Thursday’s the panel? Show me the cream blazer.', add: 'Add this top and a wide trouser, and you’re set.' },
    morning: 'Investor call on camera at 10: the navy Vince knit and the gold hoops. Rain later, so take the trench.',
  },
  men: {
    late: ['I’m on my fifth shirt.', 'The navy suit says best man.'],
    answer: 'Not the full suit. Your grey Suitsupply blazer is at the back, behind the striped shirts. Wear it with the white Vince polo and the navy trousers we had hemmed.',
    notes: [
      COMING_UP,
      { label: 'Staying', note: 'The navy Suitsupply suit, the grey blazer, the Frame jeans' },
      { label: 'Not you', note: 'Stiff collars, and anything that needs ironing' },
      { label: 'Missing', note: 'One fine knit to wear instead of a shirt and tie' },
    ],
    plan: [
      { when: 'Jan 14', what: 'Board meeting', note: 'Your navy Suitsupply suit and a new Vince knit, no tie.' },
      { when: 'Feb 2–5', what: 'Team offsite', note: 'One bag: the Frame jeans, the field jacket, your brown boots.' },
      { when: 'Feb 18', what: 'Podcast taping', note: 'On camera from the waist up: the new knit, not the checked shirt.' },
      { when: 'Mar 10', what: 'Client dinner', note: 'Straight from the office. Keep the suit, change into the loafers.' },
    ],
    call: { show: 'Thursday’s the panel? Show me the camel blazer.', add: 'Add this knit and the dark trousers, and you’re set.' },
    morning: 'Investor call on camera at 10: the navy Vince knit, no tie. Rain later, so leave the suede shoes at home.',
  },
};

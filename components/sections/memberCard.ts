/**
 * One source for the Executive Membership card: the 3D card on the site and the Apple / Google Wallet pass
 * (PRD: Style Forage digital member card) show the same fields, the same sample values and the same colours,
 * so the two read as one object when the wallet pass launches.
 *
 * Wallet passes allow only a flat background, a text colour and a label colour, so those three are fixed
 * here and the site card is built around them. `scripts/render-wallet-pass-art.cjs` renders the pass's
 * banner (strip/hero) and logo images from the same values.
 */

export interface MemberCardData {
  name: string;
  /** Members 1 to 25 are founding members */
  number: number;
  /** Month the membership began, as printed */
  memberSince: string;
  /** Trade savings passed back this membership year, in dollars */
  savingsThisYear: number;
  /** Trade savings passed back since joining, in dollars */
  lifetimeSavings: number;
  /** Renewal date, as printed */
  renews: string;
}

export const FOUNDING_MEMBERS = 25;

/**
 * Is founding membership still open? Set to false when client 25 joins: the price panels then say it has closed, the
 * sample card stops being a founding one, and the text assistant stops offering the founding rate. Nothing counts
 * sign-ups automatically. Clients who joined while it was open keep their rate.
 */
export const FOUNDING_OPEN: boolean = true;

/** Sample values, shared with the PRD's pass mockup. */
export const SAMPLE_MEMBER: MemberCardData = {
  name: 'Fidelia H.',
  number: FOUNDING_OPEN ? 7 : 31,
  memberSince: 'Jan 2027',
  savingsThisYear: 1140,
  lifetimeSavings: 1140,
  renews: 'Jan 2028',
};

/** The men's sample, shown when the visitor picks men's imagery (the site's Women / Men toggle). */
export const SAMPLE_MEMBER_MEN: MemberCardData = {
  ...SAMPLE_MEMBER,
  name: 'Bertrand K.',
  number: FOUNDING_OPEN ? 1 : 32,
};

export type ImagePreference = 'women' | 'men';

export function sampleMember(preference: ImagePreference): MemberCardData {
  return preference === 'men' ? SAMPLE_MEMBER_MEN : SAMPLE_MEMBER;
}

/** Where the site card's savings figure starts before the "update" lands (an eligible purchase). */
export const SAMPLE_PREVIOUS_SAVINGS = 860;


/** "FOUNDING MEMBER" for members 1 to 25, "MEMBER" from 26 (PRD R4). */
export function statusLabel(number: number): string {
  return number <= FOUNDING_MEMBERS ? 'Founding Member' : 'Member';
}

/** Nº 007 */
export function memberNumber(number: number): string {
  return `Nº ${String(number).padStart(3, '0')}`;
}

export function dollars(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

/** The iPhone change message when savings update (PRD R7). One line, no exclamation marks. */
export function changeMessage(amount: number): string {
  return `Savings this year: ${dollars(amount)}`;
}

/** Pass colours: the flat values a wallet pass accepts, taken from the site card's metal and gold. */
export const PASS_COLORS = {
  /** The card's gunmetal at rest */
  background: '#15252e',
  /** Field values */
  foreground: '#e9eef1',
  /** Field labels: the card's gold */
  label: '#d9ad4d',
} as const;

export const CARD_FONT = "'Cormorant Garamond', Georgia, serif";

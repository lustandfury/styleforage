/**
 * Chat-first onboarding by text message.
 *
 * A prospect messages (iMessage via Sendblue, or SMS via Twilio; see ./messaging.ts) or enters their number on the site → the assistant persona sends a fixed,
 * openly-AI welcome → every later reply is drafted by Claude and waits for Roz's approval
 * (by text to her phone, or in the admin Inbox). Every step is logged as a funnel event.
 */
import type { HandlerEvent } from '@netlify/functions';
import { getStorage } from './storage';
import { generateId } from './auth';
import { askClaude, parseJsonObject } from './forage';

// ---------------------------------------------------------------- types

export type Stage = 'intake' | 'first_look' | 'offer' | 'won' | 'lost';
export type ConvoStatus = 'active' | 'stopped';
export type Tier = 'event-edit' | 'membership' | 'concierge';
export type FunnelEventType =
  | 'started'
  | 'replied'
  | 'intake_complete'
  | 'first_look_sent'
  | 'offer_sent'
  | 'won'
  | 'lost'
  | 'stopped'
  | 'restarted';

export interface Message {
  id: string;
  direction: 'in' | 'out';
  body: string;
  at: string;
  author: 'client' | 'assistant' | 'roz';
  /** For outgoing drafts Roz approved: whether she changed the wording */
  edited?: boolean;
}

export interface Draft {
  id: string;
  code: string;
  body: string;
  purpose: 'question' | 'first_look' | 'offer' | 'other';
  status: 'pending' | 'sent' | 'discarded' | 'superseded';
  /** Sent by the AI on its own, outside business hours */
  autoSent?: boolean;
  createdAt: string;
  decidedAt?: string;
  sentBody?: string;
}

export interface Intake {
  name?: string;
  upcoming?: string;
  work?: string;
  frustration?: string;
  nextDate?: string;
  scope?: string;
  /** Usual sizes */
  sizes?: string;
  /** Pieces they already own and love, to build around */
  loves?: string;
  notes?: string;
}

export interface Conversation {
  phone: string;
  status: ConvoStatus;
  stage: Stage;
  consent: { at: string; source: 'web' | 'text-in'; ip?: string };
  intake: Intake;
  recommendedTier?: Tier;
  lookbookSlug?: string;
  messages: Message[];
  drafts: Draft[];
  events: { type: FunnelEventType; at: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface IndexEntry {
  phone: string;
  name?: string;
  stage: Stage;
  status: ConvoStatus;
  lastMessage?: string;
  lastAt: string;
  pendingDraft: boolean;
  createdAt: string;
}

export interface BusinessHours {
  /** IANA time zone, e.g. America/Toronto */
  timezone: string;
  /** Days Roz is available: 0 = Sunday … 6 = Saturday */
  days: number[];
  /** 24h "HH:MM" */
  start: string;
  end: string;
  /** Outside hours, let the AI send getting-to-know-you questions on its own */
  afterHoursAutoReply: boolean;
}

export interface OnboardingSettings {
  assistantName: string;
  hours: BusinessHours;
  welcomeWeb: string;
  welcomeTextIn: string;
  paymentLinks: { eventEdit?: string; membershipQuarterly?: string; membershipAnnual?: string };
  bookingLink?: string;
}

export const DEFAULT_SETTINGS: OnboardingSettings = {
  assistantName: 'Forager',
  hours: { timezone: 'America/Toronto', days: [1, 2, 3, 4, 5], start: '09:00', end: '18:00', afterHoursAutoReply: true },
  welcomeWeb:
    "Hi{name}! I'm {assistant}, Roz's assistant at Style Forage, and I'm an AI. {availability} To start: what's coming up for you in the next few months? Reply STOP anytime to opt out.",
  welcomeTextIn:
    "Thanks for reaching out to Style Forage! I'm {assistant}, Roz's assistant, and I'm an AI. {availability} Reply STOP anytime to opt out.",
  paymentLinks: {},
  bookingLink: 'https://styleforage.com/book/membership',
};

const KEYS = {
  convo: (phone: string) => `onboarding/convo/${phone.replace(/[^\d+]/g, '')}`,
  index: 'onboarding/index',
  settings: 'onboarding/settings',
  approvals: 'onboarding/approval-queue',
  digest: 'onboarding/last-digest',
};

const STOP_WORDS = new Set(['STOP', 'STOPALL', 'UNSUBSCRIBE', 'CANCEL', 'END', 'QUIT', 'ARRET', 'ARRÊT']);
const START_WORDS = new Set(['START', 'UNSTOP', 'YES']);

// ---------------------------------------------------------------- helpers

/** Normalize a North American or international number to E.164 (+14165551234). Returns null if invalid. */
export function normalizePhone(input: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('+')) return digits.length >= 10 && digits.length <= 15 ? `+${digits}` : null;
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return null;
}

/** "+14165551234" → "(416) 555-1234" for display */
export function displayPhone(phone: string): string {
  const m = phone.match(/^\+1(\d{3})(\d{3})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : phone;
}

export function fillTemplate(template: string, vars: { name?: string; assistant: string; availability?: string }): string {
  return template
    .replace(/\{name\}/g, vars.name ? ` ${vars.name}` : '')
    .replace(/\{assistant\}/g, vars.assistant)
    .replace(/\{availability\}/g, vars.availability || '')
    .replace(/ {2,}/g, ' ')
    .trim();
}

// ---------------------------------------------------------------- business hours

/** Day of week (0–6), minutes since midnight and calendar date in the given time zone. */
function localNow(timezone: string, now: Date): { day: number; minutes: number; date: string } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => parts.find(p => p.type === type)?.value || '';
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const hour = Number(get('hour')) % 24;
  return { day, minutes: hour * 60 + Number(get('minute')), date: `${get('year')}-${get('month')}-${get('day')}` };
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/** Is Roz "in" right now? */
export function isWithinHours(hours: BusinessHours, now: Date = new Date()): boolean {
  try {
    const { day, minutes } = localNow(hours.timezone, now);
    return hours.days.includes(day) && minutes >= toMinutes(hours.start) && minutes < toMinutes(hours.end);
  } catch {
    return true; // bad time zone: fail safe to "Roz approves"
  }
}

/** Calendar date (YYYY-MM-DD) in Roz's time zone, for once-a-day jobs. */
export function localDate(hours: BusinessHours, now: Date = new Date()): string {
  return localNow(hours.timezone, now).date;
}

function formatTime(hhmm: string): string {
  const total = toMinutes(hhmm);
  const h = Math.floor(total / 60);
  const m = total % 60;
  const suffix = h >= 12 ? 'pm' : 'am';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m ? `${h12}:${String(m).padStart(2, '0')}${suffix}` : `${h12}${suffix}`;
}

/** e.g. "weekdays, 9am–6pm" */
export function hoursLabel(hours: BusinessHours): string {
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const sorted = [...hours.days].sort();
  const days =
    sorted.join() === '1,2,3,4,5' ? 'weekdays'
    : sorted.length === 7 ? 'every day'
    : sorted.map(d => names[d]).join(', ');
  return `${days}, ${formatTime(hours.start)}–${formatTime(hours.end)}`;
}

/** The sentence the welcome uses to set expectations. */
export function availabilityLine(hours: BusinessHours, now: Date = new Date()): string {
  return isWithinHours(hours, now)
    ? 'Roz is in today and personally reviews every reply I send.'
    : "Roz is offline right now, so I'll get us started and she'll pick things up when she's back.";
}

export function isStopWord(body: string): boolean {
  return STOP_WORDS.has(body.trim().toUpperCase());
}
export function isStartWord(body: string): boolean {
  return START_WORDS.has(body.trim().toUpperCase());
}

/** Short code so Roz can answer a specific draft by text, e.g. "K7 1" */
function draftCode(): string {
  const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  return letters[Math.floor(Math.random() * letters.length)] + String(Math.floor(Math.random() * 9) + 1);
}

// ---------------------------------------------------------------- storage

export function store(event: HandlerEvent) {
  return getStorage('cms-editorial', event);
}

export async function getSettings(event: HandlerEvent): Promise<OnboardingSettings> {
  const saved = (await store(event).get(KEYS.settings, { type: 'json' })) as Partial<OnboardingSettings> | null;
  return {
    ...DEFAULT_SETTINGS,
    ...(saved || {}),
    hours: { ...DEFAULT_SETTINGS.hours, ...(saved?.hours || {}) },
    paymentLinks: { ...DEFAULT_SETTINGS.paymentLinks, ...(saved?.paymentLinks || {}) },
  };
}

export async function saveSettings(event: HandlerEvent, settings: OnboardingSettings): Promise<void> {
  await store(event).setJSON(KEYS.settings, settings);
}

export async function getConversation(event: HandlerEvent, phone: string): Promise<Conversation | null> {
  return (await store(event).get(KEYS.convo(phone), { type: 'json' })) as Conversation | null;
}

export async function getIndex(event: HandlerEvent): Promise<IndexEntry[]> {
  const data = await store(event).get(KEYS.index, { type: 'json' });
  return Array.isArray(data) ? (data as IndexEntry[]) : [];
}

/** Save a conversation and keep the inbox index in step. */
export async function saveConversation(event: HandlerEvent, convo: Conversation): Promise<void> {
  convo.updatedAt = new Date().toISOString();
  const s = store(event);
  await s.setJSON(KEYS.convo(convo.phone), convo);

  const index = await getIndex(event);
  const last = convo.messages[convo.messages.length - 1];
  const entry: IndexEntry = {
    phone: convo.phone,
    name: convo.intake.name,
    stage: convo.stage,
    status: convo.status,
    lastMessage: last?.body.slice(0, 140),
    lastAt: last?.at || convo.createdAt,
    pendingDraft: convo.drafts.some(d => d.status === 'pending'),
    createdAt: convo.createdAt,
  };
  const next = [entry, ...index.filter(e => e.phone !== convo.phone)].sort((a, b) => b.lastAt.localeCompare(a.lastAt));
  await s.setJSON(KEYS.index, next);
}

export async function deleteConversation(event: HandlerEvent, phone: string): Promise<void> {
  const s = store(event);
  await s.delete(KEYS.convo(phone));
  const index = await getIndex(event);
  await s.setJSON(KEYS.index, index.filter(e => e.phone !== phone));
  const queue = await getApprovalQueue(event);
  await s.setJSON(KEYS.approvals, queue.filter(q => q.phone !== phone));
}

export function newConversation(phone: string, source: 'web' | 'text-in', name?: string, ip?: string): Conversation {
  const now = new Date().toISOString();
  return {
    phone,
    status: 'active',
    stage: 'intake',
    consent: { at: now, source, ...(ip && { ip }) },
    intake: name ? { name } : {},
    messages: [],
    drafts: [],
    events: [{ type: 'started', at: now }],
    createdAt: now,
    updatedAt: now,
  };
}

export function addEvent(convo: Conversation, type: FunnelEventType): void {
  // Funnel steps (except stop/restart) are counted once per conversation
  if (type !== 'stopped' && type !== 'restarted' && convo.events.some(e => e.type === type)) return;
  convo.events.push({ type, at: new Date().toISOString() });
}

export function addMessage(convo: Conversation, direction: 'in' | 'out', body: string, author: Message['author'], edited?: boolean): Message {
  const message: Message = { id: generateId(), direction, body, at: new Date().toISOString(), author, ...(edited !== undefined && { edited }) };
  convo.messages.push(message);
  return message;
}

// ---------------------------------------------------------------- messaging

export { sendMessage } from './messaging';
import { sendMessage } from './messaging';

export function rozPhone(): string | null {
  return normalizePhone(process.env.ROZ_PHONE || '');
}

/** Ask the background function to draft the next reply for a conversation. */
export async function requestDraft(event: HandlerEvent, phone: string, manual = false): Promise<void> {
  const origin = event.rawUrl ? new URL(event.rawUrl).origin : process.env.URL;
  if (!origin) return;
  try {
    await fetch(`${origin}/.netlify/functions/onboarding-draft-background`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Passcode': process.env.ADMIN_PASSCODE || '' },
      body: JSON.stringify({ phone, manual }),
    });
  } catch (error) {
    console.error('Could not request a draft:', error);
  }
}

// ---------------------------------------------------------------- approvals

interface QueueItem {
  phone: string;
  draftId: string;
  code: string;
  at: string;
}

async function getApprovalQueue(event: HandlerEvent): Promise<QueueItem[]> {
  const data = await store(event).get(KEYS.approvals, { type: 'json' });
  return Array.isArray(data) ? (data as QueueItem[]) : [];
}

async function setApprovalQueue(event: HandlerEvent, queue: QueueItem[]): Promise<void> {
  await store(event).setJSON(KEYS.approvals, queue.slice(-50));
}

/** Text a new draft to Roz for approval. */
export async function notifyRoz(event: HandlerEvent, convo: Conversation, draft: Draft): Promise<void> {
  const roz = rozPhone();
  if (!roz) return;
  const queue = (await getApprovalQueue(event)).filter(q => !(q.phone === convo.phone));
  queue.push({ phone: convo.phone, draftId: draft.id, code: draft.code, at: new Date().toISOString() });
  await setApprovalQueue(event, queue);

  const who = convo.intake.name ? `${convo.intake.name} ${displayPhone(convo.phone)}` : displayPhone(convo.phone);
  const lastIn = [...convo.messages].reverse().find(m => m.direction === 'in');
  const text =
    `[${draft.code}] ${who}` +
    (lastIn ? `\nThey said: "${lastIn.body.slice(0, 160)}"` : '') +
    `\n\nDraft: ${draft.body}` +
    `\n\nReply 1 to send, 0 to skip, or type your own reply.` +
    (queue.length > 1 ? ` Start with ${draft.code} to answer this one later.` : '');
  try {
    await sendMessage(roz, text);
  } catch (error) {
    console.error('Could not text Roz:', error);
  }
}

/**
 * Send a draft (as is, or with Roz's wording) to the client and log it.
 * Returns the updated conversation.
 */
export async function sendDraft(
  event: HandlerEvent,
  convo: Conversation,
  draftId: string,
  overrideBody?: string,
  author: 'roz' | 'assistant' = 'roz'
): Promise<Conversation> {
  const draft = convo.drafts.find(d => d.id === draftId);
  if (!draft || draft.status !== 'pending') throw new Error('That draft is no longer waiting');
  if (convo.status === 'stopped') throw new Error('This person has opted out of texts');

  const body = (overrideBody ?? draft.body).trim();
  if (!body) throw new Error('Message is empty');
  await sendMessage(convo.phone, body);

  draft.status = 'sent';
  draft.decidedAt = new Date().toISOString();
  draft.sentBody = body;
  if (author === 'assistant') {
    draft.autoSent = true;
    addMessage(convo, 'out', body, 'assistant');
  } else {
    addMessage(convo, 'out', body, 'roz', body !== draft.body);
  }
  if (draft.purpose === 'first_look') addEvent(convo, 'first_look_sent');
  if (draft.purpose === 'offer') {
    addEvent(convo, 'offer_sent');
    if (convo.stage === 'intake' || convo.stage === 'first_look') convo.stage = 'offer';
  }
  await saveConversation(event, convo);
  await removeFromQueue(event, convo.phone, draftId);
  return convo;
}

/** Text Roz every draft that waited outside business hours. Once per local day. */
export async function sendMorningDigest(event: HandlerEvent, now: Date = new Date()): Promise<number> {
  const settings = await getSettings(event);
  if (!rozPhone() || !isWithinHours(settings.hours, now)) return 0;
  const today = localDate(settings.hours, now);
  const last = await store(event).get(KEYS.digest, { type: 'text' });
  if (last === today) return 0;
  await store(event).set(KEYS.digest, today);

  const waiting = (await getIndex(event)).filter(e => e.pendingDraft && e.status === 'active');
  let sent = 0;
  for (const entry of waiting) {
    const convo = await getConversation(event, entry.phone);
    const draft = convo?.drafts.find(d => d.status === 'pending');
    if (convo && draft) {
      await notifyRoz(event, convo, draft);
      sent++;
    }
  }
  if (sent > 1) {
    await sendMessage(rozPhone()!, `Good morning! ${sent} conversations are waiting for you. Each draft above has its code.`).catch(() => {});
  }
  return sent;
}

export async function discardDraft(event: HandlerEvent, convo: Conversation, draftId: string): Promise<Conversation> {
  const draft = convo.drafts.find(d => d.id === draftId);
  if (!draft || draft.status !== 'pending') throw new Error('That draft is no longer waiting');
  draft.status = 'discarded';
  draft.decidedAt = new Date().toISOString();
  await saveConversation(event, convo);
  await removeFromQueue(event, convo.phone, draftId);
  return convo;
}

async function removeFromQueue(event: HandlerEvent, phone: string, draftId: string): Promise<void> {
  const queue = await getApprovalQueue(event);
  await setApprovalQueue(event, queue.filter(q => !(q.phone === phone && q.draftId === draftId)));
}

/**
 * Handle a text from Roz's own phone: "1" sends the latest draft, "0" skips it,
 * anything else is sent as her own wording. "K7 1" / "K7 your text" targets a specific draft.
 */
export async function handleRozCommand(event: HandlerEvent, body: string): Promise<string> {
  const queue = await getApprovalQueue(event);
  if (queue.length === 0) return 'Nothing is waiting for approval.';

  let text = body.trim();
  let item = queue[queue.length - 1];
  const codeMatch = text.match(/^([A-Za-z]\d)\b\s*(.*)$/s);
  if (codeMatch) {
    const found = queue.find(q => q.code.toUpperCase() === codeMatch[1].toUpperCase());
    if (found) {
      item = found;
      text = codeMatch[2].trim();
    }
  }

  const convo = await getConversation(event, item.phone);
  if (!convo) {
    await removeFromQueue(event, item.phone, item.draftId);
    return 'That conversation no longer exists.';
  }
  const who = convo.intake.name || displayPhone(convo.phone);

  try {
    if (/^(1|y|yes|send|ok)$/i.test(text)) {
      await sendDraft(event, convo, item.draftId);
      return `Sent to ${who}.`;
    }
    if (/^(0|n|no|skip)$/i.test(text)) {
      await discardDraft(event, convo, item.draftId);
      return `Skipped. Nothing sent to ${who}.`;
    }
    if (!text) return 'Reply 1 to send, 0 to skip, or type your own reply.';
    await sendDraft(event, convo, item.draftId, text);
    return `Sent your version to ${who}.`;
  } catch (error) {
    await removeFromQueue(event, item.phone, item.draftId);
    return error instanceof Error ? error.message : 'Could not send.';
  }
}

// ---------------------------------------------------------------- drafting

const TIER_NAMES: Record<Tier, string> = {
  'event-edit': 'The Event Edit ($95, one occasion, credited toward membership within 30 days)',
  membership: "Membership ($300/month: $900 quarterly or $3,000/year; starts with a Wardrobe Plan; 30-day promise: if the first month isn't right Roz makes it right, and if she can't, the membership is refunded in full)",
  concierge: 'Concierge (by conversation, for public-facing leaders)',
};

function transcript(convo: Conversation): string {
  return convo.messages
    .slice(-30)
    .map(m => `${m.direction === 'in' ? 'CLIENT' : m.author === 'roz' ? 'STYLE FORAGE' : 'ASSISTANT'}: ${m.body}`)
    .join('\n');
}

interface DraftResult {
  reply: string;
  purpose: Draft['purpose'];
  stage: 'intake' | 'first_look' | 'offer';
  recommendedTier?: Tier | null;
  intake?: Intake;
}

/** Ask Claude for the next reply. Applies intake updates to the conversation and returns the new pending draft. */
export async function draftNextReply(event: HandlerEvent, convo: Conversation): Promise<Draft> {
  const settings = await getSettings(event);
  const afterHours = !isWithinHours(settings.hours);
  const links = settings.paymentLinks;

  let lookbookLink = '';
  if (convo.lookbookSlug) {
    const lookbooks = (await store(event).get('lookbooks', { type: 'json' })) as { slug: string; accessToken?: string }[] | null;
    const lb = (lookbooks || []).find(l => l.slug === convo.lookbookSlug);
    const origin = event.rawUrl ? new URL(event.rawUrl).origin : process.env.URL || 'https://styleforage.com';
    if (lb?.accessToken) lookbookLink = `${origin}/p/${lb.accessToken}`;
  }

  const system =
    `You are ${settings.assistantName}, the openly-AI assistant for Roz Costanzo, a Toronto personal stylist (Style Forage). ` +
    `Roz has an editorial styling and PR background. She serves busy, visible professionals: people who speak, travel, meet clients and appear on camera. ` +
    `You text prospects to understand what's coming up for them, then Roz decides how to help. Roz reviews and approves every message you draft before it is sent.\n\n` +
    `Voice: warm, brief, curious, first person, plain words, no emojis unless the client uses them, never salesy. One question per message. Under 300 characters unless sending an offer.\n` +
    `Never claim to be Roz or a human. Never invent prices, availability, discounts or promises. Never give medical or body-related judgments; talk about clothes and occasions.\n\n` +
    `OFFERINGS\n- ${TIER_NAMES['event-edit']}\n- ${TIER_NAMES.membership}\n- ${TIER_NAMES.concierge}\n` +
    `Roz is paid by the client's fee only; she does not mark up clothes.\n\n` +
    `STAGES\n` +
    `1. intake: learn, one question at a time: what's coming up; what their work asks of them (stage, camera, clients, travel); the next date that matters; what they need most (one occasion vs the whole year); a piece they already own and love to build around; their usual sizes; their first name if unknown. ` +
    `Texts started from the website already say who they are, when the date is and what they need most: never ask those again. Instead, open by acknowledging their request in a few words, then ask the next missing thing (usually a piece they love to build around).\n` +
    `2. first_look: once you know the next event and what they need, tell them Roz will put together a few ideas for it in a private lookbook, usually the same day. If a LOOKBOOK LINK is given below, share it instead.\n` +
    `3. offer: after the first look, write as Style Forage: say Roz would love to work with them, recommend ONE offering that fits (event-only → Event Edit; ongoing or several events → Membership; on stage, on camera or travelling constantly → Concierge), and include the matching payment link if provided. If no link is provided for it, offer to set it up and ask a simple yes/no.\n` +
    `If the client asks something you can't answer, say Roz will follow up.`;

  const user =
    (afterHours
      ? `ROZ IS OFFLINE (outside ${hoursLabel(settings.hours)}). This reply may be sent without her review, so during intake only ask the next getting-to-know-you question. Do not promise picks, prices, offers or timing beyond "Roz will pick this up when she's back".\n`
      : '') +
    `CURRENT STAGE: ${convo.stage}\n` +
    `WHAT WE KNOW: ${JSON.stringify(convo.intake)}\n` +
    `RECOMMENDED TIER SO FAR: ${convo.recommendedTier || 'none'}\n` +
    `LOOKBOOK LINK: ${lookbookLink || 'none yet'}\n` +
    `PAYMENT LINKS: Event Edit: ${links.eventEdit || 'none'}; Membership quarterly: ${links.membershipQuarterly || 'none'}; Membership annual: ${links.membershipAnnual || 'none'}; Wardrobe Plan booking: ${settings.bookingLink || 'none'}\n\n` +
    `CONVERSATION\n${transcript(convo)}\n\n` +
    `Draft the next message to the client. Also extract anything new you learned.\n` +
    `Reply with JSON only:\n` +
    `{"reply": "...", "purpose": "question|first_look|offer|other", "stage": "intake|first_look|offer", "recommendedTier": "event-edit|membership|concierge|null", ` +
    `"intake": {"name": "", "upcoming": "", "work": "", "frustration": "", "nextDate": "", "scope": "", "sizes": "", "loves": "", "notes": ""}}\n` +
    `Leave intake fields empty if nothing new.`;

  const parsed = parseJsonObject<DraftResult>(await askClaude(system, user, 900));
  const reply = (parsed.reply || '').trim().slice(0, 1200);
  if (!reply) throw new Error('The draft came back empty');

  // Merge what Claude learned (only non-empty values)
  for (const [key, value] of Object.entries(parsed.intake || {})) {
    if (typeof value === 'string' && value.trim()) (convo.intake as Record<string, string>)[key] = value.trim().slice(0, 500);
  }
  if (parsed.recommendedTier && ['event-edit', 'membership', 'concierge'].includes(parsed.recommendedTier)) {
    convo.recommendedTier = parsed.recommendedTier;
  }
  // Stages only move forward from intake → first_look → offer; won/lost are set by Roz
  const order = ['intake', 'first_look', 'offer'];
  if (order.includes(convo.stage) && order.indexOf(parsed.stage) > order.indexOf(convo.stage)) {
    convo.stage = parsed.stage;
    if (parsed.stage !== 'intake') addEvent(convo, 'intake_complete');
  }

  // A newer draft replaces any older one still waiting
  for (const d of convo.drafts) if (d.status === 'pending') d.status = 'superseded';
  const purposes: Draft['purpose'][] = ['question', 'first_look', 'offer', 'other'];
  const draft: Draft = {
    id: generateId(),
    code: draftCode(),
    body: reply,
    purpose: purposes.includes(parsed.purpose) ? parsed.purpose : 'other',
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  convo.drafts.push(draft);
  convo.drafts = convo.drafts.slice(-40);
  return draft;
}

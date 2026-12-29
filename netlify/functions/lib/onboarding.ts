/**
 * Chat-first onboarding by text message.
 *
 * A prospect messages (iMessage via Sendblue, or SMS via Twilio; see ./messaging.ts) or enters their number on the site.
 * The assistant acts as Roz's front desk, openly an AI:
 * - In business hours it says it's checking whether Roz is free to chat, and texts Roz. If she takes it
 *   (reply 1, or her own hello), she chats live: Claude drafts her replies in her voice and she sends them.
 *   If she's busy (0) or doesn't answer within a few minutes, the assistant says so and starts gathering
 *   details so she's ready; anything beyond getting-to-know-you questions still waits for her.
 * - After hours it says Roz is offline and starts gathering details; the rest waits for her morning text.
 * Every step is logged as a funnel event.
 */
import { FOUNDING_MEMBERS, FOUNDING_OPEN } from '../../../components/sections/memberCard';
import type { HandlerEvent } from '@netlify/functions';
import { getStorage } from './storage';
import { generateId } from './auth';
import { askClaude, parseJsonObject } from './forage';
import { deleteVisit, type Visit } from './visit';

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
  | 'restarted'
  | 'live_check'
  | 'roz_live'
  | 'roz_busy';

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
  /** They need it today or tomorrow, or before Roz is next in */
  urgent?: boolean;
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
  /** Where they usually shop (a budget signal without asking for a number) */
  shops?: string;
  /** What never works on them or they won't wear */
  avoids?: string;
  /** Dress code for the event and at work */
  dressCode?: string;
  /** Other trips, events and changes in the year ahead (membership signal) */
  yearAhead?: string;
  /** Whether their company might cover the cost (asked by Roz only) */
  companyCovers?: string;
  notes?: string;
}

/** The front desk's "let me see if Roz is free" check */
export interface LiveCheck {
  /** checking: waiting for Roz · live: Roz took it · missed: Roz was busy or didn't answer in time */
  status: 'checking' | 'live' | 'missed';
  code: string;
  askedAt: string;
  decidedAt?: string;
  reason?: 'declined' | 'timeout';
}

export interface Conversation {
  phone: string;
  /** The live check, when the conversation started in business hours (absent for older or after-hours ones) */
  live?: LiveCheck;
  /** When Roz was last texted that this one can't wait. She hears about it at any hour for a while after (isUrgent) */
  urgentAt?: string;
  status: ConvoStatus;
  stage: Stage;
  consent: { at: string; source: 'web' | 'text-in'; ip?: string };
  intake: Intake;
  recommendedTier?: Tier;
  lookbookSlug?: string;
  /** The website visit the first text came from, when it carried a "(ref …)" */
  visit?: Visit;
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
  /** In business hours: the front desk checks whether Roz is free */
  welcomeCheck: string;
  /** When Roz is busy or doesn't answer in time */
  busyText: string;
  // retainer / retainerUpgrade replaced the Executive Membership links (tradePass / tradePassUpgrade) in Dec 2026,
  // so an old $2,000 link saved under the old names is never offered as the retainer.
  paymentLinks: { eventReadiness?: string; retainer?: string; retainerUpgrade?: string };
  bookingLink?: string;
}

export const DEFAULT_SETTINGS: OnboardingSettings = {
  assistantName: 'Forager',
  hours: { timezone: 'America/Toronto', days: [1, 2, 3, 4, 5], start: '09:00', end: '18:00', afterHoursAutoReply: true },
  welcomeWeb:
    "Hi{name}! I'm {assistant}, Roz's assistant at Style Forage, and I'm an AI. {availability} To start: what's coming up for you in the next few months? Reply STOP anytime to opt out.",
  welcomeTextIn:
    "Thanks for reaching out to Style Forage! I'm {assistant}, Roz's assistant, and I'm an AI. {availability} Reply STOP anytime to opt out.",
  welcomeCheck:
    "Hi{name}! I'm {assistant}, Roz's assistant at Style Forage, and I'm an AI. Let me see if Roz is free to chat now. One moment! (Reply STOP anytime to opt out.)",
  busyText:
    "Roz is with a client right now, so I'll get you started. She'll pick this up as soon as she's free today.",
  paymentLinks: {},
  bookingLink: 'https://styleforage.com/',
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

/** e.g. "Sunday, December 27, 2026 at 11:40 PM", so "tomorrow" and "Friday" can be worked out */
function nowLabel(hours: BusinessHours, now: Date = new Date()): string {
  const format = (timeZone?: string) => new Intl.DateTimeFormat('en-US', { timeZone, dateStyle: 'full', timeStyle: 'short' }).format(now);
  try {
    return format(hours.timezone);
  } catch {
    return format();
  }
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
  // The website visit it came from goes too: once the text arrives, the visit is about a person
  const ref = (await getConversation(event, phone))?.visit?.ref;
  if (ref) await deleteVisit(event, ref);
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
  /** Empty for a live check */
  draftId: string;
  code: string;
  at: string;
  kind?: 'draft' | 'live' | 'urgent';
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
  queue.push({ phone: convo.phone, draftId: draft.id, code: draft.code, at: new Date().toISOString(), kind: 'draft' });
  await setApprovalQueue(event, queue);

  const who = convo.intake.name ? `${convo.intake.name} ${displayPhone(convo.phone)}` : displayPhone(convo.phone);
  const lastIn = [...convo.messages].reverse().find(m => m.direction === 'in');
  const text =
    `[${draft.code}] ${draft.urgent ? 'URGENT: ' : ''}${who}` +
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

/** Was Roz told in the last two days that this one can't wait? If so, she's texted about it outside her hours too. */
export function isUrgent(convo: Conversation, now: Date = new Date()): boolean {
  return !!convo.urgentAt && now.getTime() - new Date(convo.urgentAt).getTime() < 48 * 60 * 60 * 1000;
}

/**
 * Text Roz, at any hour, that someone needs help today or tomorrow, while the assistant keeps getting the details.
 * Once per emergency. Returns whether she was told, so the client only hears that she was when it's true.
 */
export async function alertRoz(event: HandlerEvent, convo: Conversation): Promise<boolean> {
  const roz = rozPhone();
  if (!roz || isUrgent(convo)) return false;
  const code = draftCode();
  const queue = (await getApprovalQueue(event)).filter(q => q.phone !== convo.phone);
  const lastIn = [...convo.messages].reverse().find(m => m.direction === 'in');
  const who = convo.intake.name ? `${convo.intake.name} ${displayPhone(convo.phone)}` : displayPhone(convo.phone);
  try {
    await sendMessage(
      roz,
      `[${code}] URGENT: ${who}` +
        (lastIn ? `\nThey said: "${lastIn.body.slice(0, 200)}"` : '') +
        `\n\nI'm getting the details. Reply 1 to take over (I'll draft your first text), 0 to leave it with me, or type your own text to them.` +
        (queue.length > 0 ? ` Start with ${code} to answer this one later.` : '')
    );
  } catch (error) {
    console.error('Could not text Roz:', error);
    return false;
  }
  const now = new Date().toISOString();
  queue.push({ phone: convo.phone, draftId: '', code, at: now, kind: 'urgent' });
  await setApprovalQueue(event, queue);
  convo.urgentAt = now;
  await saveConversation(event, convo);
  return true;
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
    markRozJoined(convo);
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

  if (item.kind === 'live') return answerLiveCheck(event, convo, item, text, who);
  if (item.kind === 'urgent') return answerUrgent(event, convo, item, text, who);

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

// ---------------------------------------------------------------- front desk: is Roz free?

/** How long the front desk waits for Roz before getting started without her */
export function liveWaitMs(): number {
  const seconds = Number(process.env.LIVE_CHECK_WAIT_SECONDS);
  return (Number.isFinite(seconds) && seconds >= 0 ? seconds : 300) * 1000;
}

/** Roz sent something herself: she has the conversation from here (drafts switch to her voice). */
function markRozJoined(convo: Conversation): void {
  if (!convo.live) {
    convo.live = { status: 'live', code: '', askedAt: new Date().toISOString(), decidedAt: new Date().toISOString() };
  } else if (convo.live.status !== 'live') {
    convo.live.status = 'live';
    convo.live.decidedAt = new Date().toISOString();
  }
  addEvent(convo, 'roz_live');
}

/**
 * First contact. In business hours (and with Roz's phone set), the front desk says it's checking whether
 * Roz is free and texts her; otherwise it sends the usual welcome and starts gathering details.
 * The conversation should already hold the client's first message, if they wrote one.
 */
export async function beginFirstContact(
  event: HandlerEvent,
  convo: Conversation,
  settings: OnboardingSettings,
  opts: { name?: string; fallbackTemplate: string }
): Promise<'checking' | 'welcomed'> {
  const roz = rozPhone();
  if (roz && isWithinHours(settings.hours)) {
    const hello = fillTemplate(settings.welcomeCheck, { name: opts.name, assistant: settings.assistantName });
    await sendMessage(convo.phone, hello);
    addMessage(convo, 'out', hello, 'assistant');
    convo.live = { status: 'checking', code: draftCode(), askedAt: new Date().toISOString() };
    addEvent(convo, 'live_check');
    await saveConversation(event, convo);

    const queue = (await getApprovalQueue(event)).filter(q => q.phone !== convo.phone);
    queue.push({ phone: convo.phone, draftId: '', code: convo.live.code, at: convo.live.askedAt, kind: 'live' });
    await setApprovalQueue(event, queue);
    const lastIn = [...convo.messages].reverse().find(m => m.direction === 'in');
    const who = opts.name ? `${opts.name} ${displayPhone(convo.phone)}` : displayPhone(convo.phone);
    const minutes = Math.max(1, Math.round(liveWaitMs() / 60000));
    await sendMessage(
      roz,
      `[${convo.live.code}] New client, free to chat? ${who}` +
        (lastIn ? `\nThey said: "${lastIn.body.slice(0, 200)}"` : '') +
        `\n\nReply 1 to chat now (I'll draft your hello), 0 if you're busy, or type your own hello. ` +
        `If I don't hear back in ${minutes} min, I'll get them started.` +
        (queue.length > 1 ? ` Start with ${convo.live.code} to answer this one.` : '')
    ).catch(err => console.error('Could not text Roz:', err));
    await startLiveTimer(event, convo.phone);
    return 'checking';
  }

  const welcome = fillTemplate(opts.fallbackTemplate, {
    name: opts.name,
    assistant: settings.assistantName,
    availability: availabilityLine(settings.hours),
  });
  await sendMessage(convo.phone, welcome);
  addMessage(convo, 'out', welcome, 'assistant');
  await saveConversation(event, convo);
  return 'welcomed';
}

/** Ask the background timer to hand over to the assistant if Roz doesn't answer in time. */
async function startLiveTimer(event: HandlerEvent, phone: string): Promise<void> {
  const origin = event.rawUrl ? new URL(event.rawUrl).origin : process.env.URL;
  if (!origin) return;
  try {
    await fetch(`${origin}/.netlify/functions/onboarding-live-timeout-background`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Passcode': process.env.ADMIN_PASSCODE || '' },
      body: JSON.stringify({ phone }),
    });
  } catch (error) {
    console.error('Could not start the live-check timer:', error);
  }
}

/**
 * Roz is busy (she said 0, or didn't answer in time): tell the client honestly, then start gathering details.
 * Returns false if the check was already settled.
 */
export async function rozUnavailable(event: HandlerEvent, convo: Conversation, reason: 'declined' | 'timeout'): Promise<boolean> {
  if (convo.live?.status !== 'checking') return false;
  const settings = await getSettings(event);
  convo.live.status = 'missed';
  convo.live.decidedAt = new Date().toISOString();
  convo.live.reason = reason;
  addEvent(convo, 'roz_busy');
  if (convo.status === 'active') {
    await sendMessage(convo.phone, settings.busyText);
    addMessage(convo, 'out', settings.busyText, 'assistant');
  }
  await saveConversation(event, convo);
  const queue = await getApprovalQueue(event);
  await setApprovalQueue(event, queue.filter(q => !(q.phone === convo.phone && q.kind === 'live')));
  if (convo.status === 'active') await requestDraft(event, convo.phone);
  return true;
}

/** Roz answered a live check by text: 1 = chat now, 0 = busy, anything else = her own hello. */
async function answerLiveCheck(event: HandlerEvent, convo: Conversation, item: QueueItem, text: string, who: string): Promise<string> {
  const queue = await getApprovalQueue(event);
  await setApprovalQueue(event, queue.filter(q => !(q.phone === item.phone && q.kind === 'live')));
  if (convo.live?.status !== 'checking') {
    return convo.live?.status === 'missed'
      ? `Too late for a live hello: I've already started with ${who}. Their drafts will come to you.`
      : `You're already chatting with ${who}.`;
  }
  if (/^(0|n|no|skip|busy|later)$/i.test(text)) {
    await rozUnavailable(event, convo, 'declined');
    return `No problem. I've told ${who} you'll pick this up later today and started getting details.`;
  }
  if (!text) return "Reply 1 to chat now, 0 if you're busy, or type your own hello.";
  return takeOver(event, convo, text, who);
}

/** Roz answered an urgent text: 1 = take over, 0 = leave it with the assistant, anything else = her own text to them. */
async function answerUrgent(event: HandlerEvent, convo: Conversation, item: QueueItem, text: string, who: string): Promise<string> {
  if (!text) return 'Reply 1 to take over, 0 to leave it with me, or type your own text to them.';
  const queue = await getApprovalQueue(event);
  await setApprovalQueue(event, queue.filter(q => !(q.phone === item.phone && q.kind === 'urgent')));
  if (/^(0|n|no|skip|busy|later)$/i.test(text)) return `OK. I'll keep getting the details from ${who}. You can pick it up from your inbox.`;
  return takeOver(event, convo, text, who);
}

/** Roz takes the conversation: 1 = draft her hello, anything else is her own and goes straight to the client. */
async function takeOver(event: HandlerEvent, convo: Conversation, text: string, who: string): Promise<string> {
  if (convo.status === 'stopped') return `${who} has opted out of texts.`;

  if (/^(1|y|yes|ok|sure)$/i.test(text)) {
    markRozJoined(convo);
    await saveConversation(event, convo);
    await requestDraft(event, convo.phone);
    return `Great. Drafting your hello to ${who} now.`;
  }
  // Her own hello goes straight to the client
  await sendMessage(convo.phone, text);
  addMessage(convo, 'out', text, 'roz');
  markRozJoined(convo);
  await saveConversation(event, convo);
  return `Sent. You're chatting with ${who}; I'll draft your replies as they answer.`;
}

// ---------------------------------------------------------------- drafting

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
  urgent?: boolean;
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

  // Once Roz has taken the conversation, drafts are written for her to send in her own voice
  const asRoz = convo.live?.status === 'live';
  const rozHasWritten = convo.messages.some(m => m.direction === 'out' && m.author === 'roz');
  const who = asRoz
    ? `You draft text messages that Roz Costanzo, a personal stylist (Style Forage), sends to prospective clients in her own voice. ` +
      `She reviews, edits and sends every one herself. Write as Roz, in the first person. ` +
      (rozHasWritten ? '' : `This is her first message to them: open with "Hi, it's Roz!" and pick up naturally from what her assistant (${settings.assistantName}, an AI) already said. `) +
      `Roz has an editorial styling and PR background. She serves busy, visible professionals: people who speak, travel, meet clients and appear on camera.\n\n`
    : `You are ${settings.assistantName}, the openly-AI assistant for Roz Costanzo, a personal stylist (Style Forage). ` +
      `Roz has an editorial styling and PR background. She serves busy, visible professionals: people who speak, travel, meet clients and appear on camera. ` +
      `You text prospects to understand what's coming up for them, then Roz decides how to help.\n\n`;
  const system =
    who +
    `Voice: warm, brief, curious, first person, plain words, no emojis unless the client uses them, never salesy. One question per message. Under 300 characters unless sending an offer.\n` +
    (asRoz ? '' : `Never claim to be Roz or a human. `) +
    `Never invent prices, availability, discounts or promises. Never give medical or body-related judgments; talk about clothes and occasions.\n\n` +
    `Clients come to Roz because a high-visibility moment is coming up (a talk, a podcast or video appearance, an interview, a board meeting, a new role) and they want the thinking and the decisions taken off their plate. Talk about how they want to come across and what to wear; never call it "styling" or "a look", and never say "retainer", "Event Styling" or "discount". The two offers are One event and Evergreen.\n` +
    `Getting in touch commits the client to nothing: they hear how Roz would approach it before they decide or pay. Never call the first text or inquiry "free". Whenever you give a price, say in the same message that clothing and alterations are separate and that they approve every cost first. One event is $195, done online wherever the client is: how to come across at that moment, then one to three outfits depending on the event, built mostly from the client's own wardrobe, with any gaps filled from a few options Roz finds and sends as links, with prices, so the client never has to search (they buy from the link, or Style Forage orders it for them), ready within 24 to 48 hours of the video call, depending on the event type and complexity; returns and alterations are handled. Clothing and alterations are separate. It takes about an hour of the client's time in all, and is paid once they've decided to go ahead, before the video call. Two days' notice is ideal, and more if something has to be ordered or altered. If it's sooner, even today or tomorrow, never turn them away: Roz can help in an emergency, mostly with what they already own. Never say when she'll reply, and never mention a rush fee; if they ask about either, Roz confirms it.\n` +
    `Evergreen is ongoing help, at $1,500 a quarter ($500 a month, billed each quarter). It covers working out how they want to come across, a wardrobe edited to match (what stays, what goes, what's missing), what to wear planned ahead from their calendar (they connect it once, and Style Forage looks ahead each month and sends the plan without waiting to be asked; Roz sets the connection up with them, so never describe how it works or name an app; if their work calendar is confidential, Style Forage builds one to coordinate their key events instead, and names and details can stay out of it), tailoring and alterations taken care of, and new pieces found for them: Roz finds a few options and sends the links, so they never have to search, and they buy from the link or Style Forage orders it for them and handles any returns, with every cost approved by the client first. It starts with a call, then an in-home closet edit in Toronto when possible; elsewhere it runs remotely, with the closet edit by video. Wherever the client is, Style Forage arranges a photographer to come to their home and capture every piece they're keeping, and AI turns the photos into clean pictures; with Roz's notes these make the client's virtual closet, which Roz plans from and Style Forage keeps up to date. The photographer is included in the quarterly fee wherever the client lives, and the client never has to photograph anything. The client has no app to download and nothing to keep up to date; if they ever want to look, their virtual closet is on their phone at a private link, but they never need to open it. If they ask when the photographer comes, say Roz will arrange it with them; never guess. If they ask about privacy, for either offer: only the client, Roz and the people working on their wardrobe can see their photos and screenshots, these are never used in marketing without a yes in writing, and they're deleted whenever the client asks. The rest is at styleforage.com/privacy; for anything it doesn't cover, say Roz will answer. If they ask about their time: four or five hours across the first few weeks (a call, the closet edit and the photographer's visit), then about 15 minutes in most months, mostly yes or no texts, with a little more for a fitting or a call before a big day. The first quarter is paid after their call with Roz, once they've decided to go ahead, and before the closet edit; after that it's billed at the start of each quarter. The minimum term is one quarter (three months); after that it renews each quarter and they can cancel any time before the next renewal. Clothing and alterations are separate. Evergreen clients also get preferred pricing at partner brands as Style Forage agrees it, passed on in full; mention it as a small perk, never as the reason to join. No partnership is signed yet: if asked which brands, say partnerships are being set up and none is signed yet, and never name a brand or a saving. Only if asked about other retailer pricing: any price reduction a retailer gives Style Forage on a purchase goes to the client in full. ${FOUNDING_OPEN ? `Founding places are open: the first ${FOUNDING_MEMBERS} clients to join Evergreen keep their starting rate for as long as they stay. Never say how many places are left; Roz confirms that.` : `Founding places are closed: all ${FOUNDING_MEMBERS} places are taken, so never offer the founding rate. Clients who already have it keep it for as long as they stay.`} For One event, the client walks Roz through their closet on a quick video call and she takes notes and screenshots, so never ask for photos of their closet; the photographer and the virtual closet come only with Evergreen. A One event client who continues with Evergreen within 30 days gets the full $195 credited toward their first quarter and owes $1,305 for it.\n` +
    `During intake, ask only for what's still missing, one question per message, in this order: the event date; the dress code (for the event and at work); a piece they own and love to build around; where they usually shop (never ask for a budget figure); what never works on them or what they won't wear; their usual sizes. Use information already in the thread. If they need it today or tomorrow, ask only about the event, the dress code and what they already own. Roz confirms scope and timing before requesting payment. Never promise a free look.\n` +
    `After the first suggestions, ask what else is coming up this year (trips, events, a change of season, a new role). Several dates or ongoing needs point to Evergreen; a single moment points to One event.\n` +
    (asRoz ? `Before the offer, if it fits naturally, Roz may ask whether their company would cover the cost.\n` : `Never ask about money, budgets or whether their company would pay; Roz handles that.\n`) +
    `For internal recommendedTier, event-edit means One event and membership means Evergreen. At the offer stage, use One event for a single moment or Evergreen for everything on their calendar. For an upgrade, have Roz confirm eligibility and use only the credited upgrade link. When the correct link is unavailable, arrange manual follow-up with Roz. Never reuse another offer's link. Share a lookbook only after Roz confirms payment.\n` +
    `If the client asks something you can't answer, say Roz will follow up.`;

  const rozAway = afterHours || convo.live?.status === 'missed';
  const user =
    (!asRoz && rozAway
      ? `ROZ IS ${afterHours ? 'OFFLINE' : 'BUSY'}${afterHours ? ` (outside ${hoursLabel(settings.hours)})` : ''}. This reply may be sent without her review, so during intake only ask the next getting-to-know-you question. Do not promise picks, prices, offers or timing beyond "Roz will pick this up when she's free".\n`
      : '') +
    `NOW: ${nowLabel(settings.hours)}. Roz works ${hoursLabel(settings.hours)}.\n` +
    `CURRENT STAGE: ${convo.stage}\n` +
    `WHAT WE KNOW: ${JSON.stringify(convo.intake)}\n` +
    `RECOMMENDED TIER SO FAR: ${convo.recommendedTier || 'none'}\n` +
    `LOOKBOOK LINK: ${lookbookLink || 'none yet'}\n` +
    `PAYMENT LINKS: One event: ${links.eventReadiness || 'none'}; Evergreen (first quarter): ${links.retainer || 'none'}; credited first quarter after One event: ${links.retainerUpgrade || 'none'}\n\n` +
    `CONVERSATION\n${transcript(convo)}\n\n` +
    `Draft the next message to the client. Also extract anything new you learned.\n` +
    `Set "urgent" to true only if they've said they need help today or tomorrow, or before Roz is next in; if they haven't said when, it's false. Never write that you've told Roz it's urgent: that's added for you when it's true.\n` +
    `Reply with JSON only:\n` +
    `{"reply": "...", "purpose": "question|first_look|offer|other", "stage": "intake|first_look|offer", "recommendedTier": "event-edit|membership|null", "urgent": false, ` +
    `"intake": {"name": "", "upcoming": "", "work": "", "frustration": "", "nextDate": "", "scope": "", "sizes": "", "loves": "", "shops": "", "avoids": "", "dressCode": "", "yearAhead": "", "companyCovers": "", "notes": ""}}\n` +
    `Leave intake fields empty if nothing new.`;

  const parsed = parseJsonObject<DraftResult>(await askClaude(system, user, 900));
  const reply = (parsed.reply || '').trim().slice(0, 1200);
  if (!reply) throw new Error('The draft came back empty');

  // Merge what Claude learned (only non-empty values)
  for (const [key, value] of Object.entries(parsed.intake || {})) {
    if (typeof value === 'string' && value.trim()) (convo.intake as Record<string, string>)[key] = value.trim().slice(0, 500);
  }
  if (parsed.recommendedTier && ['event-edit', 'membership'].includes(parsed.recommendedTier)) {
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
    ...(parsed.urgent === true && { urgent: true }),
    createdAt: new Date().toISOString(),
  };
  convo.drafts.push(draft);
  convo.drafts = convo.drafts.slice(-40);
  return draft;
}

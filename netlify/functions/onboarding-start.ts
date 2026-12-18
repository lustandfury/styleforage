import type { Handler, HandlerEvent } from '@netlify/functions';
import { checkRateLimit, RATE_LIMITED_RESPONSE } from './lib/auth';
import { businessNumber, isMessagingConfigured, sendMessage } from './lib/messaging';
import { visitFromText } from './lib/visit';
import {
  addMessage,
  beginFirstContact,
  displayPhone,
  getConversation,
  getSettings,
  hoursLabel,
  isWithinHours,
  newConversation,
  normalizePhone,
  requestDraft,
  rozPhone,
  saveConversation,
} from './lib/onboarding';
import { asV2 } from './lib/v2';

const json = (statusCode: number, body: unknown) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

/**
 * Start a conversation from the website.
 * GET  → { enabled, number }   (number is for tap-to-text links on phones)
 * POST { phone, name?, consent: true } → texts the welcome message
 */
const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod === 'GET') {
    const settings = await getSettings(event).catch(() => null);
    return json(200, {
      enabled: isMessagingConfigured(),
      number: isMessagingConfigured() ? businessNumber() : null,
      open: settings ? isWithinHours(settings.hours) : null,
      hours: settings ? hoursLabel(settings.hours) : null,
    });
  }
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!isMessagingConfigured()) return json(503, { error: 'Texting is not set up yet. Please use the contact form.' });
  if (!(await checkRateLimit(event, 'onboarding-start', 5, 60 * 60 * 1000))) return RATE_LIMITED_RESPONSE;

  try {
    const body = JSON.parse(event.body || '{}');
    const phone = normalizePhone(typeof body.phone === 'string' ? body.phone : '');
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 60) : '';
    const firstMessage = typeof body.message === 'string' ? body.message.trim().slice(0, 700) : '';
    if (!phone) return json(400, { error: 'Please enter a valid mobile number.' });
    if (body.consent !== true) return json(400, { error: 'Please agree to receive texts so we can reply.' });

    const existing = await getConversation(event, phone);
    if (existing) {
      if (existing.status === 'stopped') {
        return json(409, { error: 'This number opted out of our texts. Text START to us to resume.' });
      }
      // Already talking: don't send a second welcome
      return json(200, { ok: true, existing: true });
    }

    const settings = await getSettings(event);
    const ip = event.headers['x-nf-client-connection-ip'] || undefined;
    const convo = newConversation(phone, 'web', name || undefined, ip);
    // If they wrote a request in the hero, it's their first message; the welcome acknowledges it
    // (no opening question) and a draft reply to their request follows.
    if (firstMessage) {
      addMessage(convo, 'in', firstMessage, 'client');
      const visit = await visitFromText(event, firstMessage);
      if (visit) convo.visit = visit;
    }
    // In business hours the front desk checks whether Roz is free; otherwise the usual welcome
    // (which asks an opening question only when they didn't write a request)
    const outcome = await beginFirstContact(event, convo, settings, {
      name: name || undefined,
      fallbackTemplate: firstMessage ? settings.welcomeTextIn : settings.welcomeWeb,
    });
    if (outcome === 'checking') return json(200, { ok: true });
    if (firstMessage) await requestDraft(event, phone);

    const roz = rozPhone();
    if (roz && isWithinHours(settings.hours)) {
      await sendMessage(roz, `New from the website: ${name || 'someone'} ${displayPhone(phone)}. Welcome sent; I'll draft replies as they answer.`).catch(() => {});
    }
    return json(200, { ok: true });
  } catch (error) {
    console.error('Onboarding start failed:', error);
    return json(500, { error: 'Something went wrong. Please try again.' });
  }
};

// Functions v2, so guess counters can use strong-consistency reads (see lib/v2.ts)
export default asV2(handler);

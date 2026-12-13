import type { Handler, HandlerEvent } from '@netlify/functions';
import { checkRateLimit, RATE_LIMITED_RESPONSE } from './lib/auth';
import { businessNumber, isMessagingConfigured, sendMessage } from './lib/messaging';
import {
  addMessage,
  availabilityLine,
  displayPhone,
  fillTemplate,
  getConversation,
  getSettings,
  hoursLabel,
  isWithinHours,
  newConversation,
  normalizePhone,
  rozPhone,
  saveConversation,
} from './lib/onboarding';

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
    const welcome = fillTemplate(settings.welcomeWeb, {
      name: name || undefined,
      assistant: settings.assistantName,
      availability: availabilityLine(settings.hours),
    });
    await sendMessage(phone, welcome);
    addMessage(convo, 'out', welcome, 'assistant');
    await saveConversation(event, convo);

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

export { handler };

import type { Handler, HandlerEvent } from '@netlify/functions';
import { requireAdmin } from './lib/auth';
import { activeProvider, isMessagingConfigured, sendMessage } from './lib/messaging';
import {
  addEvent,
  addMessage,
  deleteConversation,
  discardDraft,
  getConversation,
  getIndex,
  getSettings,
  hoursLabel,
  isWithinHours,
  normalizePhone,
  requestDraft,
  rozPhone,
  saveConversation,
  saveSettings,
  sendDraft,
  type Conversation,
  type FunnelEventType,
  type OnboardingSettings,
  type Stage,
} from './lib/onboarding';
import { asV2 } from './lib/v2';

const json = (statusCode: number, body: unknown) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const FUNNEL: FunnelEventType[] = ['started', 'replied', 'intake_complete', 'first_look_sent', 'offer_sent', 'won', 'lost', 'stopped'];

/**
 * Inbox - Roz's view of onboarding conversations (admin only)
 * GET                 → { conversations, funnel, settings, setup }
 * GET  ?phone=…       → full conversation
 * PUT  { settings }   → save assistant name, welcome texts, payment links
 * POST { phone, action, … } → send | discard | regenerate | message | stage | link-lookbook | delete
 */
const handler: Handler = async (event: HandlerEvent) => {
  const denied = await requireAdmin(event);
  if (denied) return denied;

  try {
    if (event.httpMethod === 'GET') {
      const phoneParam = event.queryStringParameters?.phone;
      if (phoneParam) {
        const phone = normalizePhone(phoneParam);
        const convo = phone ? await getConversation(event, phone) : null;
        return convo ? json(200, convo) : json(404, { error: 'Conversation not found' });
      }

      const index = await getIndex(event);
      // Funnel: how many conversations reached each step (small volumes, so read each conversation)
      const convos = (await Promise.all(index.slice(0, 300).map(e => getConversation(event, e.phone)))).filter(
        (c): c is Conversation => !!c
      );
      const funnel = Object.fromEntries(FUNNEL.map(t => [t, convos.filter(c => c.events.some(e => e.type === t)).length]));
      const edits = convos.flatMap(c => c.drafts.filter(d => d.status === 'sent'));
      const settings = await getSettings(event);

      return json(200, {
        conversations: index,
        funnel,
        draftsSent: edits.length,
        draftsSentUnedited: edits.filter(d => d.sentBody === d.body).length,
        settings,
        open: isWithinHours(settings.hours),
        hoursLabel: hoursLabel(settings.hours),
        setup: {
          provider: activeProvider(),
          messaging: isMessagingConfigured(),
          rozPhone: !!rozPhone(),
          ai: !!process.env.ANTHROPIC_API_KEY,
        },
      });
    }

    const body = JSON.parse(event.body || '{}');

    if (event.httpMethod === 'PUT') {
      const incoming = body.settings as Partial<OnboardingSettings> | undefined;
      if (!incoming) return json(400, { error: 'Settings are required' });
      const current = await getSettings(event);
      const str = (v: unknown, max: number, fallback: string) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : fallback);
      const link = (v: unknown) => (typeof v === 'string' && /^https:\/\//.test(v.trim()) ? v.trim().slice(0, 500) : undefined);
      const time = (v: unknown, fallback: string) => (typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : fallback);
      const h = incoming.hours;
      const days = Array.isArray(h?.days) ? h!.days.filter(d => Number.isInteger(d) && d >= 0 && d <= 6) : current.hours.days;
      const next: OnboardingSettings = {
        assistantName: str(incoming.assistantName, 40, current.assistantName),
        hours: {
          timezone: current.hours.timezone,
          days: [...new Set(days)].sort(),
          start: time(h?.start, current.hours.start),
          end: time(h?.end, current.hours.end),
          afterHoursAutoReply: typeof h?.afterHoursAutoReply === 'boolean' ? h.afterHoursAutoReply : current.hours.afterHoursAutoReply,
        },
        welcomeWeb: str(incoming.welcomeWeb, 600, current.welcomeWeb),
        welcomeTextIn: str(incoming.welcomeTextIn, 600, current.welcomeTextIn),
        welcomeCheck: str(incoming.welcomeCheck, 600, current.welcomeCheck),
        busyText: str(incoming.busyText, 600, current.busyText),
        bookingLink: link(incoming.bookingLink) ?? current.bookingLink,
        paymentLinks: {
          eventReadiness: link(incoming.paymentLinks?.eventReadiness),
          tradePassUpgrade: link(incoming.paymentLinks?.tradePassUpgrade),
          tradePass: link(incoming.paymentLinks?.tradePass),
        },
      };
      await saveSettings(event, next);
      return json(200, next);
    }

    if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });

    const phone = normalizePhone(body.phone || '');
    if (!phone) return json(400, { error: 'Phone is required' });
    const convo = await getConversation(event, phone);
    if (!convo) return json(404, { error: 'Conversation not found' });

    switch (body.action) {
      case 'send':
        return json(200, await sendDraft(event, convo, body.draftId, typeof body.body === 'string' ? body.body : undefined));
      case 'discard':
        return json(200, await discardDraft(event, convo, body.draftId));
      case 'regenerate':
        await requestDraft(event, phone, true);
        return json(202, { ok: true });
      case 'message': {
        const text = typeof body.body === 'string' ? body.body.trim().slice(0, 1200) : '';
        if (!text) return json(400, { error: 'Message is empty' });
        if (convo.status === 'stopped') return json(409, { error: 'This person has opted out of texts' });
        await sendMessage(phone, text);
        addMessage(convo, 'out', text, 'roz');
        await saveConversation(event, convo);
        return json(200, convo);
      }
      case 'stage': {
        const stage = body.stage as Stage;
        if (!['intake', 'first_look', 'offer', 'won', 'lost'].includes(stage)) return json(400, { error: 'Invalid stage' });
        convo.stage = stage;
        if (stage === 'won') addEvent(convo, 'won');
        if (stage === 'lost') addEvent(convo, 'lost');
        if (stage !== 'intake') addEvent(convo, 'intake_complete');
        await saveConversation(event, convo);
        return json(200, convo);
      }
      case 'link-lookbook':
        convo.lookbookSlug = typeof body.slug === 'string' && body.slug ? body.slug.slice(0, 100) : undefined;
        await saveConversation(event, convo);
        return json(200, convo);
      case 'delete':
        await deleteConversation(event, phone);
        return json(200, { ok: true });
      default:
        return json(400, { error: 'Unknown action' });
    }
  } catch (error) {
    console.error('Inbox error:', error);
    return json(500, { error: error instanceof Error ? error.message : 'Failed to process request' });
  }
};

// Functions v2, so guess counters can use strong-consistency reads (see lib/v2.ts)
export default asV2(handler);

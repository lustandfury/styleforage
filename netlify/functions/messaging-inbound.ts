import type { Handler, HandlerEvent } from '@netlify/functions';
import { activeProvider, inboundAck, parseInbound, sendMessage } from './lib/messaging';
import { visitFromText } from './lib/visit';
import {
  addEvent,
  addMessage,
  beginFirstContact,
  displayPhone,
  getConversation,
  getSettings,
  handleRozCommand,
  isStartWord,
  isWithinHours,
  isStopWord,
  newConversation,
  normalizePhone,
  requestDraft,
  rozPhone,
  saveConversation,
} from './lib/onboarding';

/**
 * Messaging inbound webhook (Sendblue or Twilio).
 * Point the provider's "receive" webhook at /.netlify/functions/messaging-inbound
 * (Sendblue: add ?key=<SENDBLUE_WEBHOOK_SECRET>).
 */
const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405 };

  const parsed = parseInbound(event);
  if ('rejected' in parsed) return { statusCode: 403, body: 'Forbidden' };
  if ('ignore' in parsed) return inboundAck();

  const phone = normalizePhone(parsed.message.from);
  const body = parsed.message.body.trim().slice(0, 2000);
  if (!phone) return inboundAck();

  try {
    // Roz approving or editing a draft from her own phone
    const roz = rozPhone();
    if (roz && phone === roz) {
      const reply = await handleRozCommand(event, body);
      await sendMessage(roz, reply).catch(err => console.error('Reply to Roz failed:', err));
      return inboundAck();
    }

    const settings = await getSettings(event);
    let convo = await getConversation(event, phone);

    // Opt-out and opt-back-in
    if (isStopWord(body)) {
      if (convo && convo.status !== 'stopped') {
        convo.status = 'stopped';
        addMessage(convo, 'in', body, 'client');
        addEvent(convo, 'stopped');
        await saveConversation(event, convo);
      }
      // Twilio sends its own opt-out confirmation; for other providers we confirm once
      if (activeProvider() !== 'twilio') {
        await sendMessage(phone, "You're unsubscribed from Style Forage messages. Reply START to resume.").catch(() => {});
      }
      return inboundAck();
    }
    if (convo?.status === 'stopped') {
      if (isStartWord(body)) {
        convo.status = 'active';
        addMessage(convo, 'in', body, 'client');
        addEvent(convo, 'restarted');
        const welcomeBack = `Welcome back! It's ${settings.assistantName}, Roz's assistant. Pick up wherever you like.`;
        await sendMessage(phone, welcomeBack);
        addMessage(convo, 'out', welcomeBack, 'assistant');
        await saveConversation(event, convo);
      }
      return inboundAck();
    }

    if (!convo) {
      // New person texting in: they started the conversation, so this is consent to reply
      convo = newConversation(phone, 'text-in');
      addMessage(convo, 'in', body, 'client');
      // Texted from the website? Link the visit it came from (what they asked, their answers, their look)
      const visit = await visitFromText(event, body);
      if (visit) convo.visit = visit;
      // In business hours the front desk checks whether Roz is free (and Roz decides); otherwise welcome + details
      const outcome = await beginFirstContact(event, convo, settings, { fallbackTemplate: settings.welcomeTextIn });
      if (outcome === 'checking') return inboundAck();
      if (roz && isWithinHours(settings.hours)) {
        await sendMessage(roz, `New conversation from ${displayPhone(phone)}: "${body.slice(0, 160)}". A draft reply is on its way.`).catch(() => {});
      }
    } else {
      addMessage(convo, 'in', body, 'client');
      // Any message after our welcome counts as a reply (recorded once per conversation)
      addEvent(convo, 'replied');
      await saveConversation(event, convo);
      // Still waiting to hear whether Roz is free: she'll see this when she picks it up
      if (convo.live?.status === 'checking') return inboundAck();
    }

    await requestDraft(event, phone);
  } catch (error) {
    console.error('Inbound message error:', error);
  }

  return inboundAck();
};

export { handler };

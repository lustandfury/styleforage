import type { Handler, HandlerEvent } from '@netlify/functions';
import { isAdminValid } from './lib/auth';
import { draftNextReply, getConversation, normalizePhone, notifyRoz, saveConversation } from './lib/onboarding';

/**
 * Background: draft the next reply for a conversation and text it to Roz for approval.
 * POST { phone }  (admin passcode required; called by the inbound webhook and the Inbox)
 */
const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== 'POST' || !isAdminValid(event)) return { statusCode: 401 };
  const { phone: rawPhone } = JSON.parse(event.body || '{}');
  const phone = normalizePhone(rawPhone || '');
  if (!phone) return { statusCode: 400 };

  try {
    const convo = await getConversation(event, phone);
    if (!convo || convo.status === 'stopped') return { statusCode: 202 };
    const draft = await draftNextReply(event, convo);
    await saveConversation(event, convo);
    await notifyRoz(event, convo, draft);
  } catch (error) {
    console.error('Drafting failed:', error);
  }
  return { statusCode: 202 };
};

export { handler };

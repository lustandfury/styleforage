import type { Handler, HandlerEvent } from '@netlify/functions';
import { isAdminValid } from './lib/auth';
import {
  draftNextReply,
  getConversation,
  getSettings,
  isWithinHours,
  normalizePhone,
  notifyRoz,
  saveConversation,
  sendDraft,
} from './lib/onboarding';

/**
 * Background: draft the next reply for a conversation.
 * POST { phone, manual? }  (admin passcode required; called by the inbound webhook and the Inbox)
 *
 * - During business hours: the draft is texted to Roz, who approves, edits or skips it.
 * - After hours (if enabled): getting-to-know-you questions go out automatically from the AI;
 *   anything else (first look, offers) waits and reaches Roz in the morning digest.
 * - Drafts Roz asks for from the Inbox ("manual") always wait for her.
 */
const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== 'POST' || !isAdminValid(event)) return { statusCode: 401 };
  const { phone: rawPhone, manual } = JSON.parse(event.body || '{}');
  const phone = normalizePhone(rawPhone || '');
  if (!phone) return { statusCode: 400 };

  try {
    const convo = await getConversation(event, phone);
    if (!convo || convo.status === 'stopped') return { statusCode: 202 };

    const settings = await getSettings(event);
    const draft = await draftNextReply(event, convo);
    await saveConversation(event, convo);

    const inHours = isWithinHours(settings.hours);
    if (inHours || manual) {
      if (!manual) await notifyRoz(event, convo, draft);
    } else if (settings.hours.afterHoursAutoReply && convo.stage === 'intake' && draft.purpose === 'question') {
      await sendDraft(event, convo, draft.id, undefined, 'assistant');
    }
    // Otherwise it waits quietly for the morning digest
  } catch (error) {
    console.error('Drafting failed:', error);
  }
  return { statusCode: 202 };
};

export { handler };

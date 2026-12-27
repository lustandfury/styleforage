import type { Handler, HandlerEvent } from '@netlify/functions';
import { requireAdmin } from './lib/auth';
import {
  alertRoz,
  draftNextReply,
  getConversation,
  getSettings,
  isUrgent,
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
 * - During business hours: the draft is texted to Roz, who approves, edits or skips it. Once she's taken
 *   the conversation live, drafts are written in her voice.
 * - When Roz is away (after hours, or busy when the front desk checked), getting-to-know-you questions
 *   go out automatically from the openly-AI assistant (if enabled); anything else (first look, offers)
 *   waits for Roz (texted to her in hours, or in the morning digest).
 * - If they need help today or tomorrow, Roz is texted right away whatever the hour, and keeps hearing about
 *   that conversation for two days (isUrgent).
 * - Drafts Roz asks for from the Inbox ("manual") always wait for her.
 */
const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405 };
  const denied = await requireAdmin(event);
  if (denied) return denied;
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
    // Roz is away: after hours, or she was busy when the front desk checked (and hasn't picked it up since)
    const rozBusy = convo.live?.status === 'missed';
    const assistantMayAsk =
      settings.hours.afterHoursAutoReply && convo.stage === 'intake' && draft.purpose === 'question' && convo.live?.status !== 'live';
    if (manual) {
      // Asked for from the Inbox: waits there for Roz
    } else if ((!inHours || rozBusy) && assistantMayAsk) {
      const told = !!draft.urgent && (await alertRoz(event, convo));
      await sendDraft(event, convo, draft.id, told ? `${draft.body} I've let Roz know it's urgent.` : undefined, 'assistant');
    } else if (inHours || draft.urgent || isUrgent(convo)) {
      await notifyRoz(event, convo, draft);
    }
    // Otherwise (after hours) it waits quietly for the morning digest
  } catch (error) {
    console.error('Drafting failed:', error);
  }
  return { statusCode: 202 };
};

export { handler };

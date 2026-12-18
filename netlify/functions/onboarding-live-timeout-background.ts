import type { Handler, HandlerEvent } from '@netlify/functions';
import { requireAdmin } from './lib/auth';
import { displayPhone, getConversation, liveWaitMs, normalizePhone, rozPhone, rozUnavailable, sendMessage } from './lib/onboarding';

/**
 * Background: after the front desk asks Roz whether she's free, wait a few minutes
 * (LIVE_CHECK_WAIT_SECONDS, default 300). If she hasn't answered, tell the client she's with
 * a client and start gathering details, then let Roz know.
 * POST { phone }  (admin passcode required; started by the first-contact step)
 */
const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405 };
  const denied = await requireAdmin(event);
  if (denied) return denied;
  const { phone: rawPhone } = JSON.parse(event.body || '{}');
  const phone = normalizePhone(rawPhone || '');
  if (!phone) return { statusCode: 400 };

  await new Promise(resolve => setTimeout(resolve, liveWaitMs()));

  try {
    const convo = await getConversation(event, phone);
    if (!convo || convo.live?.status !== 'checking') return { statusCode: 202 };
    const handedOver = await rozUnavailable(event, convo, 'timeout');
    const roz = rozPhone();
    if (handedOver && roz) {
      const who = convo.intake.name || displayPhone(phone);
      await sendMessage(roz, `No answer, so I've told ${who} you'll pick this up later today and started getting details. Their drafts will come to you.`).catch(() => {});
    }
  } catch (error) {
    console.error('Live-check timeout failed:', error);
  }
  return { statusCode: 202 };
};

export { handler };

import { schedule } from '@netlify/functions';
import type { HandlerEvent } from '@netlify/functions';
import { sendMorningDigest } from './lib/onboarding';

/**
 * Every 15 minutes: once business hours begin, text Roz the drafts that waited overnight.
 * (sendMorningDigest only acts once per day, inside business hours.)
 */
export const handler = schedule('*/15 * * * *', async (event) => {
  try {
    const sent = await sendMorningDigest(event as unknown as HandlerEvent);
    if (sent) console.log(`Morning digest: ${sent} drafts sent to Roz`);
  } catch (error) {
    console.error('Morning digest failed:', error);
  }
  return { statusCode: 200 };
});

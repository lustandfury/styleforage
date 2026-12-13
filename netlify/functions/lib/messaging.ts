/**
 * Messaging provider layer, so the onboarding flow doesn't care who carries the texts.
 *
 * - sendblue: iMessage (blue bubbles) with RCS/SMS fallback. https://docs.sendblue.com
 * - twilio:   SMS. https://www.twilio.com/docs/messaging
 *
 * Pick with MESSAGING_PROVIDER ("sendblue" | "twilio"); defaults to whichever is configured.
 */
import { createHmac } from 'crypto';
import type { HandlerEvent } from '@netlify/functions';
import { safeEqual } from './auth';

export type Provider = 'sendblue' | 'twilio';

export interface InboundMessage {
  from: string;
  body: string;
  /** iMessage, SMS, RCS… when the provider says */
  service?: string;
}

export function activeProvider(): Provider | null {
  const chosen = (process.env.MESSAGING_PROVIDER || '').toLowerCase();
  if (chosen === 'sendblue' || chosen === 'twilio') return chosen;
  if (process.env.SENDBLUE_API_KEY) return 'sendblue';
  if (process.env.TWILIO_ACCOUNT_SID) return 'twilio';
  return null;
}

export function isMessagingConfigured(): boolean {
  const p = activeProvider();
  if (p === 'sendblue') return !!(process.env.SENDBLUE_API_KEY && process.env.SENDBLUE_API_SECRET && process.env.SENDBLUE_FROM_NUMBER);
  if (p === 'twilio') return !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER);
  return false;
}

/** The number clients text, for tap-to-text links on the site. */
export function businessNumber(): string | null {
  const p = activeProvider();
  if (p === 'sendblue') return process.env.SENDBLUE_FROM_NUMBER || null;
  if (p === 'twilio') return process.env.TWILIO_PHONE_NUMBER || null;
  return null;
}

export async function sendMessage(to: string, body: string): Promise<void> {
  const provider = activeProvider();

  if (provider === 'sendblue') {
    const key = process.env.SENDBLUE_API_KEY;
    const secret = process.env.SENDBLUE_API_SECRET;
    const from = process.env.SENDBLUE_FROM_NUMBER;
    if (!key || !secret || !from) throw new Error('Sendblue is not configured');
    const res = await fetch('https://api.sendblue.co/api/send-message', {
      method: 'POST',
      headers: { 'sb-api-key-id': key, 'sb-api-secret-key': secret, 'Content-Type': 'application/json' },
      body: JSON.stringify({ number: to, from_number: from, content: body }),
    });
    if (!res.ok) throw new Error(`Message failed to send (${res.status}): ${(await res.text()).slice(0, 200)}`);
    return;
  }

  if (provider === 'twilio') {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_PHONE_NUMBER;
    if (!sid || !token || !from) throw new Error('Twilio is not configured');
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ To: to, From: from, Body: body }).toString(),
    });
    if (!res.ok) throw new Error(`Message failed to send (${res.status}): ${(await res.text()).slice(0, 200)}`);
    return;
  }

  throw new Error('No messaging provider is configured');
}

function rawBody(event: HandlerEvent): string {
  if (!event.body) return '';
  return event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf-8') : event.body;
}

/**
 * Twilio signs each webhook: base64(HMAC-SHA1(authToken, url + sorted key/value pairs)).
 * https://www.twilio.com/docs/usage/security#validating-requests
 */
function isValidTwilio(event: HandlerEvent, params: Record<string, string>): boolean {
  const token = process.env.TWILIO_AUTH_TOKEN;
  const signature = event.headers['x-twilio-signature'];
  if (!token || !signature || !event.rawUrl) return false;
  const data = Object.keys(params).sort().reduce((acc, k) => acc + k + params[k], event.rawUrl);
  const expected = createHmac('sha1', token).update(Buffer.from(data, 'utf-8')).digest('base64');
  return safeEqual(expected, signature);
}

/**
 * Sendblue includes a configured secret in its webhook headers, but its docs don't name the
 * header. We accept the secret either in any header or as ?key= on the webhook URL we register.
 */
function isValidSendblue(event: HandlerEvent): boolean {
  const secret = process.env.SENDBLUE_WEBHOOK_SECRET;
  if (!secret) return false;
  const fromQuery = event.queryStringParameters?.key;
  if (fromQuery && safeEqual(fromQuery, secret)) return true;
  return Object.values(event.headers).some(v => typeof v === 'string' && safeEqual(v, secret));
}

/**
 * Read an inbound webhook. Returns:
 *  - { message } for a verified incoming text
 *  - { ignore: true } for verified events that aren't incoming texts (delivery receipts, our own sends)
 *  - { rejected: true } when the request can't be verified
 */
export function parseInbound(event: HandlerEvent):
  | { message: InboundMessage }
  | { ignore: true }
  | { rejected: true } {
  const provider = activeProvider();
  const raw = rawBody(event);

  if (provider === 'sendblue') {
    if (!isValidSendblue(event)) return { rejected: true };
    let data: Record<string, unknown>;
    try {
      data = JSON.parse(raw || '{}');
    } catch {
      return { ignore: true };
    }
    if (data.is_outbound === true || data.group_id) return { ignore: true };
    const from = typeof data.from_number === 'string' ? data.from_number : typeof data.number === 'string' ? data.number : '';
    const body = typeof data.content === 'string' ? data.content : '';
    if (!from || !body.trim()) return { ignore: true };
    return { message: { from, body, service: typeof data.service === 'string' ? data.service : undefined } };
  }

  if (provider === 'twilio') {
    const params = Object.fromEntries(new URLSearchParams(raw));
    if (!isValidTwilio(event, params)) return { rejected: true };
    if (!params.From || !params.Body?.trim()) return { ignore: true };
    return { message: { from: params.From, body: params.Body, service: 'SMS' } };
  }

  return { rejected: true };
}

/** What to send back to the provider's webhook. */
export function inboundAck() {
  if (activeProvider() === 'twilio') {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'text/xml' },
      body: '<?xml version="1.0" encoding="UTF-8"?><Response></Response>',
    };
  }
  return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: '{"ok":true}' };
}

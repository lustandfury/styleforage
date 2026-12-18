import type { Handler, HandlerEvent } from '@netlify/functions';
import { checkRateLimit, requireAdmin, RATE_LIMITED_RESPONSE } from './lib/auth';
import { cleanVisit, getVisit, saveVisit } from './lib/visit';
import { asV2 } from './lib/v2';

const json = (statusCode: number, body: unknown) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

/**
 * POST (public) { ref, request?, answers?, look?, accent?, landing?, referrer?, utm?, device? }
 *   → records the visit a text is about to come from (see lib/visit.ts)
 * GET ?ref=K7Q2 (admin) → that visit
 */
const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod === 'GET') {
    const denied = await requireAdmin(event);
    if (denied) return denied;
    const visit = await getVisit(event, event.queryStringParameters?.ref || '');
    return visit ? json(200, visit) : json(404, { error: 'No visit with that reference' });
  }
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!(await checkRateLimit(event, 'visit', 30, 60 * 60 * 1000))) return RATE_LIMITED_RESPONSE;
  try {
    const visit = cleanVisit(JSON.parse(event.body || '{}'));
    if (!visit) return json(400, { error: 'Missing or invalid reference' });
    await saveVisit(event, visit);
    return json(200, { ok: true });
  } catch {
    return json(400, { error: 'Invalid request' });
  }
};

// Functions v2, so guess counters can use strong-consistency reads (see lib/v2.ts)
export default asV2(handler);

import type { Handler, HandlerEvent } from '@netlify/functions';
import { getStorage } from './lib/storage';
import { requireAdmin } from './lib/auth';
import { forageKeys, type Candidate, type CandidateStatus, type ClientProfile, type ForageRun } from './lib/forage';
import { asV2 } from './lib/v2';

const json = (statusCode: number, body: unknown) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const clean = (v: unknown, max = 1000) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined);

/**
 * Forage - Roz's AI sourcing review queue (admin only)
 * GET   ?slug=…                                → { run, candidates, profile, brands, configured }
 * PUT   { slug, profile } | { brands }         → saves client profile or Roz's brand list
 * PATCH { slug, id, status }                   → approve or dismiss a candidate
 */
const handler: Handler = async (event: HandlerEvent) => {
  const denied = await requireAdmin(event);
  if (denied) return denied;
  const store = getStorage('cms-editorial', event);

  try {
    if (event.httpMethod === 'GET') {
      const slug = event.queryStringParameters?.slug;
      if (!slug) return json(400, { error: 'Lookbook slug is required' });
      const [run, candidates, profile, brands] = await Promise.all([
        store.get(forageKeys.run(slug), { type: 'json' }),
        store.get(forageKeys.candidates(slug), { type: 'json' }),
        store.get(forageKeys.profile(slug), { type: 'json' }),
        store.get(forageKeys.brands, { type: 'text' }),
      ]);
      return json(200, {
        run: (run as ForageRun) || null,
        candidates: ((candidates as Candidate[]) || []).filter(c => c.status === 'pending'),
        profile: (profile as ClientProfile) || {},
        brands: (brands as string) || '',
        configured: !!process.env.ANTHROPIC_API_KEY && !!process.env.SERPAPI_API_KEY,
      });
    }

    const body = JSON.parse(event.body || '{}');

    if (event.httpMethod === 'PUT') {
      if (typeof body.brands === 'string') {
        await store.set(forageKeys.brands, body.brands.slice(0, 5000));
        return json(200, { brands: body.brands.slice(0, 5000) });
      }
      const slug = clean(body.slug, 100);
      if (!slug || typeof body.profile !== 'object' || !body.profile) {
        return json(400, { error: 'Slug and profile are required' });
      }
      const profile: ClientProfile = {
        sizes: clean(body.profile.sizes, 300),
        budget: clean(body.profile.budget, 200),
        avoid: clean(body.profile.avoid, 500),
        owned: clean(body.profile.owned, 2000),
        notes: clean(body.profile.notes, 1000),
      };
      await store.setJSON(forageKeys.profile(slug), profile);
      return json(200, { profile });
    }

    if (event.httpMethod === 'PATCH') {
      const slug = clean(body.slug, 100);
      const status = body.status as CandidateStatus;
      if (!slug || !body.id || !['approved', 'dismissed'].includes(status)) {
        return json(400, { error: 'Slug, id and a valid status are required' });
      }
      const candidates = ((await store.get(forageKeys.candidates(slug), { type: 'json' })) || []) as Candidate[];
      const index = candidates.findIndex(c => c.id === body.id);
      if (index === -1) return json(404, { error: 'Candidate not found' });
      candidates[index].status = status;
      await store.setJSON(forageKeys.candidates(slug), candidates);
      return json(200, candidates[index]);
    }

    return json(405, { error: 'Method not allowed' });
  } catch (error) {
    console.error('Forage error:', error);
    return json(500, { error: 'Failed to process request' });
  }
};

// Functions v2, so guess counters can use strong-consistency reads (see lib/v2.ts)
export default asV2(handler);

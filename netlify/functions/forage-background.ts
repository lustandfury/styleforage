import type { Handler, HandlerEvent } from '@netlify/functions';
import { getStorage } from './lib/storage';
import { generateId, requireAdmin } from './lib/auth';
import {
  forageKeys,
  planQueries,
  gatherPool,
  curate,
  type Candidate,
  type ClientProfile,
  type ForageBrief,
  type ForageRun,
} from './lib/forage';

/**
 * Forage (background) - runs an AI sourcing search for one client.
 * POST /.netlify/functions/forage-background  { slug, brief }
 *
 * Netlify returns 202 immediately and lets this run for up to 15 minutes.
 * Progress and results are written to storage; the admin polls /api/forage.
 */
const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405 };
  const denied = await requireAdmin(event);
  if (denied) return denied;

  const body = JSON.parse(event.body || '{}');
  const slug = typeof body.slug === 'string' ? body.slug : '';
  const brief = body.brief as ForageBrief | undefined;
  if (!slug || !brief?.occasion?.trim()) return { statusCode: 400 };

  const store = getStorage('cms-editorial', event);
  const started = Date.now();
  const run: ForageRun = {
    id: generateId(),
    status: 'running',
    brief,
    startedAt: new Date(started).toISOString(),
  };
  await store.setJSON(forageKeys.run(slug), run);

  try {
    const profile = ((await store.get(forageKeys.profile(slug), { type: 'json' })) || {}) as ClientProfile;
    const brands = ((await store.get(forageKeys.brands, { type: 'text' })) || '') as string;

    run.queries = await planQueries(brief, profile, brands);
    await store.setJSON(forageKeys.run(slug), run);

    const pool = await gatherPool(run.queries);
    if (pool.length === 0) throw new Error('The searches returned no products. Try a broader brief.');

    const { candidates, outfits } = await curate(pool, brief, profile, brands, run.id);

    // Keep earlier pending picks; add the new ones on top
    const existing = ((await store.get(forageKeys.candidates(slug), { type: 'json' })) || []) as Candidate[];
    await store.setJSON(forageKeys.candidates(slug), [...candidates, ...existing].slice(0, 200));

    run.outfits = outfits;
    run.status = 'done';
    run.finishedAt = new Date().toISOString();
    run.stats = {
      searched: run.queries.length,
      found: pool.length,
      picked: candidates.length,
      seconds: Math.round((Date.now() - started) / 1000),
    };
    await store.setJSON(forageKeys.run(slug), run);
  } catch (error) {
    console.error('Forage failed:', error);
    run.status = 'error';
    run.error = error instanceof Error ? error.message : 'Something went wrong';
    run.finishedAt = new Date().toISOString();
    await store.setJSON(forageKeys.run(slug), run);
  }

  return { statusCode: 202 };
};

export { handler };

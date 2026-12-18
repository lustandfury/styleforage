import type { Handler, HandlerEvent } from '@netlify/functions';
import { getStorage } from './lib/storage';
import { asV2 } from './lib/v2';
import {
  safeEqual,
  credentialMatches,
  isTokenActive,
  checkRateLimit,
  checkGuarded,
  RATE_LIMITED_RESPONSE,
  guardDebug,
  type LookbookAccess,
} from './lib/auth';

type Season = 'spring' | 'summer' | 'fall' | 'winter';

interface Lookbook extends LookbookAccess {
  id: string;
  clientName: string;
  title?: string;
  description?: string;
  season?: Season;
  createdAt: string;
}

const json = (statusCode: number, body: unknown) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

/**
 * CMS Auth - Validates admin codes, lookbook codes and private-link tokens
 * POST /api/cms-auth
 *
 * Admin:          { type: 'admin', passcode }           → { success: true }
 * Private link:   { type: 'link', token }               → { slug }
 * Lookbook view:  { type: 'view', slug, passcode }      → { lookbook, relatedLookbooks }
 *                 (passcode may be the 4-digit code or the private-link token)
 * Code login:     { code }                              → { slug, clientName }
 */
const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'Method not allowed' });
  }

  try {
    const body = JSON.parse(event.body || '{}');

    // Admin authentication
    if (body.type === 'admin') {
      const passcode = body.passcode?.trim();
      const envAdminPasscode = process.env.ADMIN_PASSCODE;

      if (!passcode) return json(400, { error: 'Passcode is required' });
      if (!envAdminPasscode) {
        console.error('ADMIN_PASSCODE environment variable not set');
        return json(500, { error: 'Server configuration error' });
      }
      // Shares the 'admin' guess budget with every admin endpoint
      const result = await checkGuarded(event, 'admin', () => safeEqual(passcode, envAdminPasscode));
      if (result === 'limited') return RATE_LIMITED_RESPONSE;
      return result === 'ok' ? json(200, { success: true }) : json(401, { error: 'Invalid code' });
    }

    const store = getStorage('cms-editorial', event);
    const lookbooksData = await store.get('lookbooks', { type: 'json' });
    const lookbooks: Lookbook[] = Array.isArray(lookbooksData) ? lookbooksData : [];

    // Private link: resolve token → lookbook slug
    if (body.type === 'link') {
      if (!(await checkRateLimit(event, 'link'))) return RATE_LIMITED_RESPONSE;

      const token = typeof body.token === 'string' ? body.token.trim() : '';
      if (!token) return json(400, { error: 'Link is incomplete' });

      const lookbook = lookbooks.find(
        l => l.accessToken && isTokenActive(l) && safeEqual(token, l.accessToken)
      );
      if (!lookbook) {
        return json(404, { error: 'This link has expired or been replaced.' });
      }
      return json(200, { slug: lookbook.slug });
    }

    // Lookbook view: validate a credential against one specific lookbook
    if (body.type === 'view') {
      const slug = typeof body.slug === 'string' ? body.slug : '';
      const credential = typeof body.passcode === 'string' ? body.passcode.trim() : '';
      if (!slug || !credential) return json(400, { error: 'Code is required' });

      const lookbook = lookbooks.find(l => l.slug === slug);
      // Only wrong guesses count, and a locked-out client is refused even with the
      // right code, so the lockout can't be used to confirm a guess
      const result = await checkGuarded(event, 'view', () => !!lookbook && credentialMatches(lookbook, credential));
      if (result === 'limited') return RATE_LIMITED_RESPONSE;
      if (result !== 'ok' || !lookbook) return json(401, { error: 'Invalid code' });

      const relatedLookbooks = lookbooks
        .filter(l => l.clientName.trim().toLowerCase() === lookbook.clientName.trim().toLowerCase())
        .map(l => ({ slug: l.slug, clientName: l.clientName, season: l.season }));

      return json(200, {
        lookbook: {
          slug: lookbook.slug,
          clientName: lookbook.clientName,
          title: lookbook.title,
          description: lookbook.description,
          season: lookbook.season,
        },
        relatedLookbooks,
      });
    }

    // Code login from /lookbook (code only). Rate limited; no longer accepts the slug as a code.
    if (!(await checkRateLimit(event, 'code-login'))) return RATE_LIMITED_RESPONSE;

    const code = (body.code || body.passcode)?.trim();
    if (!code) return json(400, { error: 'Code is required' });

    const lookbook = lookbooks.find(l => l.passcode && safeEqual(code, l.passcode));
    if (!lookbook) {
      return json(404, { error: 'Invalid code. Please check and try again.' });
    }

    return json(200, { slug: lookbook.slug, clientName: lookbook.clientName });
  } catch (error) {
    console.error('Auth error:', error);
    return json(500, { error: 'Something went wrong. Please try again.' });
  }
};

// Functions v2, so the guess counter can use strong-consistency reads (see lib/v2.ts)
const v2 = asV2(handler);
// TEMPORARY diagnostics for the deploy-preview test; remove after.
export default async (req: Request, context: unknown) => {
  guardDebug.length = 0;
  (globalThis as { __strongFallback?: boolean }).__strongFallback = false;
  const res = await v2(req, context as never);
  const ctx = (globalThis as { netlifyBlobsContext?: string }).netlifyBlobsContext;
  let keys = 'none';
  try { keys = ctx ? Object.keys(JSON.parse(Buffer.from(ctx, 'base64').toString())).join('+') : 'none'; } catch { keys = 'unparsable'; }
  res.headers.set('x-guard-debug', [...guardDebug, `fallback:${(globalThis as { __strongFallback?: boolean }).__strongFallback}`, `ctx:${keys}`, `env:${!!process.env.NETLIFY_BLOBS_CONTEXT}`].join(' | '));
  return res;
};

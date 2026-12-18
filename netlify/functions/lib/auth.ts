import type { HandlerEvent } from '@netlify/functions';
import { randomBytes, timingSafeEqual } from 'crypto';
import { getStorage } from './storage';

/**
 * Generate a simple UUID v4
 */
export function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Generate an unguessable token for a client's private lookbook link.
 * 24 random bytes → 32 URL-safe characters.
 */
export function generateAccessToken(): string {
  return randomBytes(24).toString('base64url');
}

/** Constant-time string comparison, to avoid leaking secrets through timing. */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Compare the X-Admin-Passcode header with ADMIN_PASSCODE. No rate limiting:
 * endpoints must use requireAdmin() or checkAdmin(), which count wrong guesses.
 */
function isAdminValid(event: HandlerEvent): boolean {
  const adminPasscode = event.headers['x-admin-passcode'];
  const envAdminPasscode = process.env.ADMIN_PASSCODE;
  return !!(adminPasscode && envAdminPasscode && safeEqual(adminPasscode, envAdminPasscode));
}

export interface LookbookAccess {
  slug: string;
  passcode: string;
  /** Unguessable token used in the private link /p/:token */
  accessToken?: string;
  /** Optional ISO date after which the private link stops working */
  accessTokenExpiresAt?: string;
}

/** True when the lookbook's private link token exists and hasn't expired. */
export function isTokenActive(lookbook: LookbookAccess): boolean {
  if (!lookbook.accessToken) return false;
  if (!lookbook.accessTokenExpiresAt) return true;
  return new Date(lookbook.accessTokenExpiresAt).getTime() > Date.now();
}

/**
 * Check a credential (4-digit code or private-link token) against one lookbook.
 */
export function credentialMatches(lookbook: LookbookAccess, credential: string): boolean {
  if (!credential) return false;
  if (lookbook.accessToken && isTokenActive(lookbook) && safeEqual(credential, lookbook.accessToken)) {
    return true;
  }
  return !!lookbook.passcode && safeEqual(credential, lookbook.passcode);
}


/** Best-effort client IP for rate limiting. */
function getClientIp(event: HandlerEvent): string {
  return (
    event.headers['x-nf-client-connection-ip'] ||
    event.headers['x-forwarded-for']?.split(',')[0].trim() ||
    'unknown'
  );
}

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

/**
 * Simple fixed-window rate limit per client IP, stored in Netlify Blobs.
 * Returns true if the request may proceed. Best effort: Blobs is eventually
 * consistent, so a burst may slip a few extra attempts through, which is fine
 * for slowing down code guessing.
 */
export async function checkRateLimit(
  event: HandlerEvent,
  bucket: string,
  maxAttempts = 10,
  windowMs = 15 * 60 * 1000
): Promise<boolean> {
  try {
    const store = getStorage('rate-limits', event);
    const key = `${bucket}/${getClientIp(event).replace(/[^\w.:-]/g, '_')}`;
    const now = Date.now();
    const existing = (await store.get(key, { type: 'json', consistency: 'strong' })) as RateLimitRecord | null;

    const record: RateLimitRecord =
      existing && existing.resetAt > now
        ? { count: existing.count + 1, resetAt: existing.resetAt }
        : { count: 1, resetAt: now + windowMs };

    await store.setJSON(key, record);
    return record.count <= maxAttempts;
  } catch (error) {
    // Never lock clients out because the limiter itself failed
    console.error('Rate limit check failed:', error);
    return true;
  }
}

export const RATE_LIMITED_RESPONSE = {
  statusCode: 429,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ error: 'Too many attempts. Please wait a few minutes and try again.' }),
};

export const UNAUTHORIZED_RESPONSE = {
  statusCode: 401,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ error: 'Unauthorized' }),
};

/** Wrong guesses allowed per client IP and bucket within the window. */
const MAX_FAILED_GUESSES = 10;
const FAILED_GUESS_WINDOW_MS = 15 * 60 * 1000;

/**
 * 'ok': the credential is right. 'missing': none was sent (not counted).
 * 'invalid': wrong, and counted. 'limited': too many wrong guesses from this IP.
 */
export type CredentialCheck = 'ok' | 'missing' | 'invalid' | 'limited';

/**
 * Check a secret while limiting wrong guesses per client IP.
 *
 * The lockout is checked before the secret is compared, so a locked-out client
 * is refused even when its guess is right. Otherwise the lockout would answer
 * "wrong" for every guess but the correct one and guessing could carry on.
 * Only wrong guesses are counted, so normal use is never slowed down.
 * If Blobs is unavailable the check still runs, unlimited, rather than locking
 * everyone out.
 */
/** TEMPORARY diagnostics for the deploy-preview test; remove after. */
export const guardDebug: string[] = [];

export async function checkGuarded(
  event: HandlerEvent,
  bucket: string,
  isValid: () => boolean | Promise<boolean>
): Promise<Exclude<CredentialCheck, 'missing'>> {
  const now = Date.now();
  const key = `${bucket}/${getClientIp(event).replace(/[^\w.:-]/g, '_')}`;
  let store: ReturnType<typeof getStorage> | null = null;
  let record: RateLimitRecord | null = null;

  try {
    store = getStorage('rate-limits', event);
    const existing = (await store.get(key, { type: 'json', consistency: 'strong' })) as RateLimitRecord | null;
    if (existing && existing.resetAt > now) record = existing;
  } catch (error) {
    console.error('Rate limit read failed:', error);
    guardDebug.push(`read-error:${(error as Error)?.name}:${String((error as Error)?.message).slice(0, 80)}`);
    store = null;
  }
  guardDebug.push(`count:${record?.count ?? 0}`);

  if (record && record.count >= MAX_FAILED_GUESSES) return 'limited';
  if (await isValid()) return 'ok';

  if (store) {
    const next: RateLimitRecord = record
      ? { count: record.count + 1, resetAt: record.resetAt }
      : { count: 1, resetAt: now + FAILED_GUESS_WINDOW_MS };
    try {
      await store.setJSON(key, next);
      guardDebug.push(`wrote:${next.count}`);
    } catch (error) {
      console.error('Rate limit write failed:', error);
      guardDebug.push(`write-error:${(error as Error)?.name}`);
    }
  }
  return 'invalid';
}

/**
 * Check the X-Admin-Passcode header. Wrong passcodes on every admin endpoint,
 * and on the admin login, share one 'admin' guess budget per IP.
 */
export async function checkAdmin(event: HandlerEvent): Promise<CredentialCheck> {
  if (!event.headers['x-admin-passcode']) return 'missing';
  return checkGuarded(event, 'admin', () => isAdminValid(event));
}

/** null when the request has the right admin passcode, otherwise the 401 or 429 to return. */
export async function requireAdmin(event: HandlerEvent) {
  const result = await checkAdmin(event);
  if (result === 'ok') return null;
  return result === 'limited' ? RATE_LIMITED_RESPONSE : UNAUTHORIZED_RESPONSE;
}

/**
 * Check the X-View-Passcode header (a lookbook's 4-digit code or its private-link
 * token) against one lookbook. Shares the 'view' guess budget with the lookbook
 * code screen.
 */
export async function checkView(event: HandlerEvent, slug: string): Promise<CredentialCheck> {
  const credential = event.headers['x-view-passcode'];
  if (!credential) return 'missing';
  return checkGuarded(event, 'view', async () => {
    const store = getStorage('cms-editorial', event);
    const data = await store.get('lookbooks', { type: 'json' });
    const lookbooks: LookbookAccess[] = Array.isArray(data) ? data : [];
    const lookbook = lookbooks.find(l => l.slug === slug);
    return !!(lookbook && credentialMatches(lookbook, credential));
  });
}

/**
 * For endpoints open to both the admin and the lookbook's client. `denied` is
 * null when either credential is right, otherwise the 401 or 429 to return.
 */
export async function checkAdminOrViewer(event: HandlerEvent, slug: string) {
  const admin = await checkAdmin(event);
  if (admin === 'ok') return { isAdmin: true, denied: null };
  const view = await checkView(event, slug);
  if (view === 'ok') return { isAdmin: false, denied: null };
  const denied = admin === 'limited' || view === 'limited' ? RATE_LIMITED_RESPONSE : UNAUTHORIZED_RESPONSE;
  return { isAdmin: false, denied };
}

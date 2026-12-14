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
 * Validate admin passcode
 */
export function isAdminValid(event: HandlerEvent): boolean {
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

/**
 * Validate view credential for a specific lookbook.
 * The X-View-Passcode header may hold the lookbook's 4-digit code or its private-link token.
 */
export async function isViewValid(event: HandlerEvent, slug: string): Promise<boolean> {
  const viewPasscode = event.headers['x-view-passcode'];
  if (!viewPasscode) return false;

  const store = getStorage('cms-editorial', event);
  const data = await store.get('lookbooks', { type: 'json' });
  const lookbooks: LookbookAccess[] = Array.isArray(data) ? data : [];
  const lookbook = lookbooks.find(l => l.slug === slug);

  return !!(lookbook && credentialMatches(lookbook, viewPasscode));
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
    const existing = (await store.get(key, { type: 'json' })) as RateLimitRecord | null;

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

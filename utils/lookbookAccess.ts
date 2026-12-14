/**
 * Where a client's lookbook credential (4-digit code or private-link token) is kept in the browser.
 *
 * - sessionStorage: used by every lookbook API call during a visit.
 * - localStorage: keeps private-link tokens across visits, so a client who taps their
 *   link once (or adds the lookbook to their home screen) isn't asked for a code later.
 *   4-digit codes are never persisted.
 */
export const viewCredentialKey = (slug: string) => `view_passcode_${slug}`;
const persistedLinkKey = (slug: string) => `view_link_${slug}`;

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

export function saveSessionCredential(slug: string, credential: string): void {
  safe(() => sessionStorage.setItem(viewCredentialKey(slug), credential), undefined);
}

export function savePersistedLinkToken(slug: string, token: string): void {
  safe(() => localStorage.setItem(persistedLinkKey(slug), token), undefined);
}

/** The credential for this visit, falling back to a saved private-link token. */
export function getStoredCredential(slug: string): string | null {
  const session = safe(() => sessionStorage.getItem(viewCredentialKey(slug)), null);
  if (session) return session;
  return safe(() => localStorage.getItem(persistedLinkKey(slug)), null);
}

/** Forget everything stored for this lookbook (e.g. the link was replaced). */
export function clearStoredCredentials(slug: string): void {
  safe(() => sessionStorage.removeItem(viewCredentialKey(slug)), undefined);
  safe(() => localStorage.removeItem(persistedLinkKey(slug)), undefined);
}

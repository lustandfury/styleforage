import { useEffect, useState } from 'react';

/**
 * The Women / Men choice (the switch in the top bar). `/women` and `/men` are the home page with that side already
 * chosen, for links in ads, posts and texts. The address wins over the saved choice; the visit then remembers it
 * (App.tsx), so the other pages follow. `/` itself shows the saved choice, or Women.
 */
export type ImagePref = 'women' | 'men';

const KEY = 'sf-image-preference';
/** Set when the first-visit question (components/look/WelcomePrompt.tsx) was closed without a choice */
const ASKED_KEY = 'sf-image-preference-asked';
const EVENT = 'sf-image-preference-change';

/** The side an address asks for: `/men` → 'men'; null for every other address */
export const prefFromPath = (pathname: string): ImagePref | null =>
  (/^\/(women|men)\/?$/.exec(pathname)?.[1] as ImagePref | undefined) ?? null;

/** The home page, at any of its addresses: `/`, `/women`, `/men` */
export const isHomePath = (pathname: string): boolean => pathname === '/' || prefFromPath(pathname) !== null;

export function getImagePref(): ImagePref {
  const fromPath = prefFromPath(window.location.pathname);
  if (fromPath) return fromPath;
  try { return localStorage.getItem(KEY) === 'men' ? 'men' : 'women'; } catch { return 'women'; }
}

export function saveImagePref(pref: ImagePref): void {
  try { localStorage.setItem(KEY, pref); } catch { /* storage blocked: the choice lasts for this page */ }
}

/** Whether to ask "women or men?": on `/` only, until they have chosen or closed the question. Never when storage is
 *  blocked, since the answer would be forgotten and asked for on every visit. */
export function needsPrefPrompt(): boolean {
  if (window.location.pathname !== '/') return false;
  try { return localStorage.getItem(KEY) === null && localStorage.getItem(ASKED_KEY) === null; } catch { return false; }
}

/** Closed without choosing: the site stays on Women, and they are not asked again */
export function dismissPrefPrompt(): void {
  try { localStorage.setItem(ASKED_KEY, '1'); } catch { /* storage blocked */ }
}

/** A choice made by the visitor: saved, shown everywhere at once and, on the home page, put in the address, so the link
 *  they copy opens the same side. Replaces the address in place: no reload, no scroll, no extra step for the back button. */
export function chooseImagePref(pref: ImagePref): void {
  saveImagePref(pref);
  if (isHomePath(window.location.pathname)) {
    const url = new URL(window.location.href);
    url.pathname = `/${pref}`;
    url.searchParams.delete('welcome'); // the welcome has been answered; campaign tags stay
    window.history.replaceState(window.history.state, '', url);
  }
  window.dispatchEvent(new CustomEvent<ImagePref>(EVENT, { detail: pref }));
}

/** Calls back on every choice, wherever it is made; returns the function that stops it */
export function onImagePrefChange(callback: (pref: ImagePref) => void): () => void {
  const listener = (e: Event) => callback((e as CustomEvent<ImagePref>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}

/** The current choice, kept in step with the switch */
export function useImagePref(): ImagePref {
  const [pref, setPref] = useState<ImagePref>(getImagePref);
  useEffect(() => onImagePrefChange(setPref), []);
  return pref;
}

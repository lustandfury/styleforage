/**
 * The site has two themes: light and dark. By default it follows the device's light or dark setting; a visitor
 * can override it in the menu (saved in the browser). Applied as `data-theme` on <html>; index.css re-dresses the
 * site from it. The visit log records the theme as `look` (kept as the field name for existing records).
 */

export type ThemeId = 'light' | 'dark';

export interface ThemeChoice {
  theme: ThemeId;
}

export const THEMES: { id: ThemeId; name: string }[] = [
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
];

const KEY = 'sf-theme';
export const THEME_EVENT = 'sf-theme-change';

export function themeName(id: ThemeId): string {
  return THEMES.find((t) => t.id === id)?.name ?? 'Light';
}

/** The visitor's saved override, or null when they follow the device */
export function getSavedTheme(): ThemeChoice | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ThemeChoice>;
    if (parsed.theme === 'light' || parsed.theme === 'dark') return { theme: parsed.theme };
  } catch {
    /* storage blocked or bad data: treat as not chosen */
  }
  return null;
}

/** Dress the page. `choice` null means follow the device. Doesn't save. */
export function applyTheme(choice: ThemeChoice | null, dark: boolean, animate = true): void {
  const html = document.documentElement;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (animate && !reduced) {
    html.classList.add('theme-transition');
    window.setTimeout(() => html.classList.remove('theme-transition'), 700);
  }
  html.dataset.theme = choice ? choice.theme : dark ? 'dark' : 'light';
}

/** Save and apply an override, and tell the page. */
export function chooseTheme(theme: ThemeId): void {
  const choice: ThemeChoice = { theme };
  try {
    localStorage.setItem(KEY, JSON.stringify(choice));
  } catch {
    /* still applied for this visit */
  }
  applyTheme(choice, theme === 'dark', true);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: choice }));
}

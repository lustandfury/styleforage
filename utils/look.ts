/**
 * The site has one theme, light (dark mode was removed on Dec 19). The main site is marked data-theme='light' on
 * <html> (index.html before first paint, App.tsx after), which index.css uses for the site's light palette; admin,
 * lookbooks and checkout keep the house style without it. Old saved choices are cleared.
 */
export function applyLightTheme(): void {
  document.documentElement.dataset.theme = 'light';
  try {
    localStorage.removeItem('sf-theme');
  } catch {
    /* storage blocked: nothing to clear */
  }
}

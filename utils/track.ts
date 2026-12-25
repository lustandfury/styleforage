declare global {
  interface Window { gtag?: (...args: unknown[]) => void }
}

/**
 * The steps from a visit to a text, counted in Google Analytics (live site only, never previews or the dev server):
 *  - choose_side: picked Women or Men
 *  - text_open: opened the questions behind "Text Style Forage"
 *  - generate_lead: finished them, so Messages opened with their text ready (messages), we texted them (web_text), or
 *    they sent the contact form (contact_form). With messages we can't see whether they pressed send.
 * Never pass anything the visitor typed.
 */
type Events = {
  choose_side: { side: 'women' | 'men' };
  text_open: Record<string, never>;
  generate_lead: { method: 'messages' | 'web_text' | 'contact_form' };
};

export function track<E extends keyof Events>(name: E, details: Events[E]): void {
  if (import.meta.env.DEV || __PREVIEW__) return;
  window.gtag?.('event', name, details);
}

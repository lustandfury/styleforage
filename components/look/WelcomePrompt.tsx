import React, { useEffect, useState } from 'react';
import { needsPrefPrompt } from '../../utils/imagePref';

type Note = typeof import('./WelcomeNote').WelcomeNote;

/** How long the page must be left alone (no scroll, tap or key) before the question opens */
const PAUSE_MS = 900;

/**
 * Asks a first-time visitor to the home page "women or men?" once, without costing the page anything: nothing is
 * downloaded or drawn until the page has loaded AND the visitor has scrolled, tapped or pressed a key; then it waits for
 * a pause. Browsers stop measuring the largest paint at that first input, so the question can never become it,
 * and speed tests and search engines, which do neither, get the page alone. Don't swap this for a plain timer.
 */
export const WelcomePrompt: React.FC = () => {
  // In an object: a component handed to setState on its own would be called as an updater
  const [ready, setReady] = useState<{ Note: Note } | null>(null);

  useEffect(() => {
    if (!needsPrefPrompt()) return;
    let timer: number | undefined;
    let touched = false;
    let stopped = false;
    let loading: Promise<{ Note: Note }> | undefined;
    let loaded: { Note: Note } | undefined;

    // Over the page only: not over the full-screen welcome (/?welcome), the menu (always in the page, hidden when closed)
    // or the questions before a text
    const busy = () => document.hidden || document.documentElement.classList.contains('sf-welcoming')
      || document.querySelector('[aria-modal="true"]:not([aria-hidden="true"])') !== null;

    const attempt = () => {
      if (stopped || document.readyState !== 'complete') return;
      // Answered meanwhile, with the switch in the top bar
      if (!needsPrefPrompt()) { stop(); return; }
      if (busy()) return; // the next input tries again
      if (loaded) {
        stop();
        setReady(loaded);
        return;
      }
      loading ??= import('./WelcomeNote').then(async ({ WelcomeNote, loadNotePhotos }) => { await loadNotePhotos(); return { Note: WelcomeNote }; });
      // Could not be fetched: leave the page alone. Otherwise wait for a pause again, in case they have moved on
      loading.then((result) => { loaded = result; wait(); }, stop);
    };
    const wait = () => {
      window.clearTimeout(timer);
      if (!stopped) timer = window.setTimeout(attempt, loaded ? PAUSE_MS / 3 : PAUSE_MS);
    };
    const onInput = () => { touched = true; wait(); };
    // The browser scrolls by itself too (a restored position, a #section link): only after a real input does it count
    const onFollowUp = () => { if (touched) wait(); };
    // Writing to Roz: they are past this question
    const onFocus = (e: FocusEvent) => { if ((e.target as Element | null)?.matches?.('input, textarea')) stop(); };

    const inputs = ['pointerdown', 'wheel', 'keydown'] as const;
    const stop = () => {
      stopped = true;
      window.clearTimeout(timer);
      inputs.forEach((type) => window.removeEventListener(type, onInput));
      window.removeEventListener('scroll', onFollowUp);
      window.removeEventListener('load', onFollowUp);
      document.removeEventListener('focusin', onFocus);
    };
    inputs.forEach((type) => window.addEventListener(type, onInput, { passive: true }));
    window.addEventListener('scroll', onFollowUp, { passive: true });
    window.addEventListener('load', onFollowUp);
    document.addEventListener('focusin', onFocus);
    return stop;
  }, []);

  // Always there, so screen readers announce the note when it arrives: it doesn't take focus
  return <div aria-live="polite">{ready && <ready.Note onDone={() => setReady(null)} />}</div>;
};

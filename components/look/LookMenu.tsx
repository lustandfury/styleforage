import React, { useEffect, useRef, useState } from 'react';
import { Check, Monitor } from 'lucide-react';
import { chooseTheme, getSavedTheme, THEME_EVENT, THEMES, themeName, type ThemeId } from '../../utils/look';

/** The current theme: the visitor's override, or the device's setting when they haven't chosen one. */
function useThemeChoice(): { saved: ThemeId | null; current: ThemeId } {
  const read = () => {
    const saved = getSavedTheme()?.theme ?? null;
    const dark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    return { saved, current: saved ?? (dark ? 'dark' : 'light') };
  };
  const [state, setState] = useState(read);
  useEffect(() => {
    const onChange = () => setState(read());
    window.addEventListener(THEME_EVENT, onChange);
    return () => window.removeEventListener(THEME_EVENT, onChange);
  }, []);
  return state;
}

/** Women / Men imagery. `className` replaces the default spacing (the header menu's mb-3); `small` is the compact size for /d's top bar. */
export function ImagePreferenceToggle({ dark = false, className = 'mb-3', small = false }: { dark?: boolean; className?: string; small?: boolean }) {
  const [imagePreference, setImagePreference] = useState<'women' | 'men'>(() => {
    try { return localStorage.getItem('sf-image-preference') === 'men' ? 'men' : 'women'; } catch { return 'women'; }
  });
  useEffect(() => {
    const onPreferenceChange = (event: Event) => setImagePreference((event as CustomEvent<'women' | 'men'>).detail);
    window.addEventListener('sf-image-preference-change', onPreferenceChange);
    return () => window.removeEventListener('sf-image-preference-change', onPreferenceChange);
  }, []);
  const pickImagePreference = (next: 'women' | 'men') => {
    if (next === imagePreference) return;
    setImagePreference(next);
    try { localStorage.setItem('sf-image-preference', next); } catch { /* keep the choice for this visit */ }
    window.dispatchEvent(new CustomEvent('sf-image-preference-change', { detail: next }));
  };
  return (
    <div className={`${className} grid grid-cols-2 gap-1 rounded-full p-1 ${dark ? 'bg-white/10' : 'bg-stone-100'}`} role="group" aria-label="Choose which gender the site imagery features">
      {([{ id: 'women', label: 'Women' }, { id: 'men', label: 'Men' }] as const).map(option => {
        const active = imagePreference === option.id;
        return <button key={option.id} type="button" aria-pressed={active} onClick={() => pickImagePreference(option.id)}
          className={`rounded-full ${small ? 'px-3 py-1.5 text-[13px]' : 'px-3 py-2 text-sm'} font-medium cursor-pointer transition-colors ${active ? (dark ? 'bg-white text-stone-900' : 'bg-white text-stone-900 shadow-sm') : (dark ? 'text-white/70 hover:text-white' : 'text-stone-600 hover:text-stone-900')}`}>
          {option.label}
        </button>;
      })}
    </div>
  );
}

/** Light or dark. Following the device is the default until the visitor picks one. */
const ThemeOptions: React.FC<{ dark?: boolean; onChosen?: () => void }> = ({ dark = false, onChosen }) => {
  const { current } = useThemeChoice();
  const muted = dark ? 'text-sage-300' : 'text-stone-500';
  return (
    <div>
      <p className={`text-[11px] uppercase tracking-[0.2em] mb-2 ${muted}`}>Theme</p>
      <ul className="space-y-1.5">
        {THEMES.map((t) => {
          const active = t.id === current;
          return (
            <li key={t.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => { chooseTheme(t.id); onChosen?.(); }}
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left cursor-pointer transition-colors ${
                  dark ? 'hover:bg-white/10' : 'hover:bg-stone-100'
                } ${active ? (dark ? 'bg-white/10' : 'bg-stone-100') : ''}`}
              >
                <span className={`text-sm font-medium ${dark ? 'text-white' : 'text-stone-900'}`}>{t.name}</span>
                {active && <Check size={16} className={dark ? 'text-white' : 'text-stone-900'} aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/** Desktop: a theme button in the header that opens the options. */
export const LookMenuButton: React.FC<{ onDark?: boolean }> = ({ onDark = false }) => {
  const [open, setOpen] = useState(false);
  const { current } = useThemeChoice();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        aria-label="Theme"
        className={`inline-flex items-center gap-2 h-10 px-3 lg:px-3.5 rounded-full text-sm font-medium cursor-pointer transition-colors ${
          onDark ? 'text-white hover:bg-white/10' : 'text-stone-700 hover:bg-stone-200/70'
        }`}
        title={`Theme: ${themeName(current)}`}
      >
        <Monitor size={16} aria-hidden />
        <span className="hidden lg:inline whitespace-nowrap">Theme</span>
      </button>
      {open && (
        <div className="absolute right-0 top-12 w-64 rounded-2xl bg-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.3)] border border-stone-100 p-4 z-50">
          <ImagePreferenceToggle />
          <ThemeOptions />
        </div>
      )}
    </div>
  );
};

/** Mobile menu: the options inline, on the menu's dark background. */
export const LookMenuPanel: React.FC<{ onChosen?: () => void }> = ({ onChosen }) => <ThemeOptions dark onChosen={onChosen} />;

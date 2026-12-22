import React, { useEffect, useState } from 'react';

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

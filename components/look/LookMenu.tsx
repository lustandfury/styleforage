import React, { useEffect, useState } from 'react';
import { EDGES_EVENT, type Edges, readEdges, setEdges } from '../../utils/edges';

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

/** Photo edges: Soft (rounded, the default) or Sharp (square-cut). Same look as the Women / Men switch. */
export function EdgesToggle({ className = '', small = false }: { className?: string; small?: boolean }) {
  const [edges, setLocal] = useState<Edges>(readEdges);
  useEffect(() => {
    const update = (event: Event) => setLocal((event as CustomEvent<Edges>).detail);
    window.addEventListener(EDGES_EVENT, update);
    return () => window.removeEventListener(EDGES_EVENT, update);
  }, []);
  return (
    <div className={`${className} grid grid-cols-2 gap-1 rounded-full bg-stone-100 p-1`} role="group" aria-label="Photo edges">
      {([{ id: 'soft', label: 'Soft' }, { id: 'sharp', label: 'Sharp' }] as const).map((option) => {
        const active = edges === option.id;
        return (
          <button key={option.id} type="button" aria-pressed={active} onClick={() => active || setEdges(option.id)}
            className={`flex items-center justify-center gap-1.5 rounded-full ${small ? 'px-3 py-1.5 text-[13px]' : 'px-3 py-2 text-sm'} font-medium cursor-pointer transition-colors ${active ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'}`}>
            {/* A corner drawn the way the option cuts the photos */}
            <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
              <path d={option.id === 'soft' ? 'M1.5 11V6.5a5 5 0 0 1 5-5H11' : 'M1.5 11V1.5H11'} fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

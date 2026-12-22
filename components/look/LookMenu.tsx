import React from 'react';
import { chooseImagePref, useImagePref } from '../../utils/imagePref';

/** Women / Men imagery. `className` replaces the default spacing (the header menu's mb-3); `small` is the compact size for /d's top bar. */
export function ImagePreferenceToggle({ dark = false, className = 'mb-3', small = false }: { dark?: boolean; className?: string; small?: boolean }) {
  const imagePreference = useImagePref();
  return (
    <div className={`${className} grid grid-cols-2 gap-1 rounded-full p-1 ${dark ? 'bg-white/10' : 'bg-stone-100'}`} role="group" aria-label="Choose which gender the site imagery features">
      {([{ id: 'women', label: 'Women' }, { id: 'men', label: 'Men' }] as const).map(option => {
        const active = imagePreference === option.id;
        return <button key={option.id} type="button" aria-pressed={active} onClick={() => { if (!active) chooseImagePref(option.id); }}
          className={`rounded-full ${small ? 'px-3 py-1.5 text-[13px]' : 'px-3 py-2 text-sm'} font-medium cursor-pointer transition-colors ${active ? (dark ? 'bg-white text-stone-900' : 'bg-white text-stone-900 shadow-sm') : (dark ? 'text-white/70 hover:text-white' : 'text-stone-600 hover:text-stone-900')}`}>
          {option.label}
        </button>;
      })}
    </div>
  );
}

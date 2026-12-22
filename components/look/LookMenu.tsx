import React from 'react';
import { chooseImagePref, useImagePref } from '../../utils/imagePref';

/** The Women / Men switch, beside the wordmark (components/variants/BrandSwitch.tsx). `dark`: over a dark picture. */
export function ImagePreferenceToggle({ dark = false }: { dark?: boolean }) {
  const imagePreference = useImagePref();
  return (
    <div className={`flex shrink-0 rounded-full p-0.5 sm:p-1 ${dark ? 'bg-white/10' : 'bg-stone-100'}`} role="group" aria-label="Choose which gender the site imagery features">
      {([{ id: 'women', label: 'Women' }, { id: 'men', label: 'Men' }] as const).map(option => {
        const active = imagePreference === option.id;
        return <button key={option.id} type="button" aria-pressed={active} onClick={() => { if (!active) chooseImagePref(option.id); }}
          // ::before makes the touch area 44px tall without making the pill bigger
          className={`relative rounded-full px-2 max-[359px]:px-1.5 py-1.5 text-[12px] leading-4 before:absolute before:inset-x-0 before:-inset-y-2 before:content-[''] sm:px-3 sm:text-[13px] font-medium cursor-pointer transition-colors ${active ? (dark ? 'bg-white text-stone-900' : 'bg-white text-stone-900 shadow-sm') : (dark ? 'text-white/70 hover:text-white' : 'text-stone-600 hover:text-stone-900')}`}>
          {option.label}
        </button>;
      })}
    </div>
  );
}

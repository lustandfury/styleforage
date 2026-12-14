import React, { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { ACCENTS, chooseLook, getSavedLook, LOOK_EVENT, LOOKS, lookById, type LookChoice } from '../../utils/look';

/** The current choice, kept in step with changes made anywhere on the page. */
function useLookChoice(): LookChoice {
  const [choice, setChoice] = useState<LookChoice>(() => getSavedLook() || { look: 'classic', accent: 'cobalt' });
  useEffect(() => {
    const onChange = (e: Event) => setChoice((e as CustomEvent<LookChoice>).detail);
    window.addEventListener(LOOK_EVENT, onChange);
    return () => window.removeEventListener(LOOK_EVENT, onChange);
  }, []);
  return choice;
}

/** The three looks and four statement colours. `dark` for the mobile menu's dark background. */
const LookOptions: React.FC<{ dark?: boolean; onChosen?: () => void }> = ({ dark = false, onChosen }) => {
  const choice = useLookChoice();
  const pick = (next: LookChoice) => {
    if (next.look === choice.look && next.accent === choice.accent) return;
    chooseLook(next, 'menu');
    onChosen?.();
  };
  const muted = dark ? 'text-sage-300' : 'text-stone-500';
  return (
    <div>
      <p className={`text-[11px] uppercase tracking-[0.2em] mb-2 ${muted}`}>Your look</p>
      <ul className="space-y-1.5">
        {LOOKS.map((l) => {
          const active = l.id === choice.look;
          return (
            <li key={l.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => pick({ look: l.id, accent: active ? choice.accent : l.accent })}
                className={`w-full flex items-center gap-3 rounded-xl px-2.5 py-2 text-left cursor-pointer transition-colors ${
                  dark ? 'hover:bg-white/10' : 'hover:bg-stone-100'
                } ${active ? (dark ? 'bg-white/10' : 'bg-stone-100') : ''}`}
              >
                <span
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border border-black/10"
                  style={{ background: l.preview.bg, color: l.preview.ink, fontFamily: l.preview.font }}
                  aria-hidden
                >
                  Aa
                </span>
                <span className={`flex-1 text-sm font-medium ${dark ? 'text-white' : 'text-stone-900'}`}>{l.name}</span>
                {active && <Check size={16} className={dark ? 'text-white' : 'text-stone-900'} aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>
      <p className={`text-[11px] uppercase tracking-[0.2em] mt-4 mb-2 ${muted}`}>Statement colour</p>
      <div className="flex gap-2.5" role="group" aria-label="Statement colour">
        {ACCENTS.map((a) => {
          const active = a.id === choice.accent;
          return (
            <button
              key={a.id}
              type="button"
              aria-pressed={active}
              aria-label={a.piece}
              title={a.piece}
              onClick={() => pick({ look: choice.look, accent: a.id })}
              className={`w-9 h-9 rounded-full cursor-pointer ring-offset-2 transition-shadow ${
                active ? `ring-2 ${dark ? 'ring-white ring-offset-sage-900' : 'ring-stone-900'}` : ''
              }`}
              style={{ background: a.color }}
            />
          );
        })}
      </div>
    </div>
  );
};

/** Desktop: a "Your look" button in the header that opens the options. */
export const LookMenuButton: React.FC<{ onDark?: boolean }> = ({ onDark = false }) => {
  const [open, setOpen] = useState(false);
  const choice = useLookChoice();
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

  const accent = ACCENTS.find((a) => a.id === choice.accent)?.color;
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        aria-label="Your look"
        className={`inline-flex items-center gap-2 h-10 px-3 lg:px-3.5 rounded-full text-sm font-medium cursor-pointer transition-colors ${
          onDark ? 'text-white hover:bg-white/10' : 'text-stone-700 hover:bg-stone-200/70'
        }`}
        title={`Your look: ${lookById(choice.look).name}`}
      >
        <Palette size={16} aria-hidden />
        {/* The label only where there's room; tablets get the icon and the colour dot */}
        <span className="hidden lg:inline whitespace-nowrap">Your look</span>
        <span className="w-3 h-3 rounded-full" style={{ background: accent }} aria-hidden />
      </button>
      {open && (
        <div className="absolute right-0 top-12 w-72 rounded-2xl bg-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.3)] border border-stone-100 p-4 z-50">
          <LookOptions />
        </div>
      )}
    </div>
  );
};

/** Mobile menu: the options inline, on the menu's dark background. */
export const LookMenuPanel: React.FC<{ onChosen?: () => void }> = ({ onChosen }) => <LookOptions dark onChosen={onChosen} />;

import React from 'react';
import { RotateCcw } from 'lucide-react';
import { EditorialSectionLabel } from '../../EditorialSectionLabel';

export const YearHeading: React.FC<{ id: string; className?: string; children?: React.ReactNode }> = ({ id, className = '', children }) => (
  <div className={className}>
    <EditorialSectionLabel number="05" label="The membership, in practice" className="mb-6 md:mb-8" />
    <h2
      id={id}
      className="font-serif font-bold text-[2.25rem] leading-[1.1] md:text-5xl md:leading-tight text-stone-900 max-w-xl"
      style={{ fontWeight: 700 }}
    >
      Every appearance, planned ahead.
    </h2>
    <p className="mt-4 max-w-[46ch] text-stone-600 text-base md:text-lg leading-relaxed md:font-light">
      Roz keeps your calendar and starts each look weeks out, so nothing is bought in a hurry. A sample year:
    </p>
    {children}
  </div>
);

/** Small "play it again" control, shown once a sequence has finished. */
export const Replay: React.FC<{ onClick: () => void; show: boolean; className?: string }> = ({ onClick, show, className = '' }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 text-[13px] font-medium text-stone-500 hover:text-stone-900 transition-opacity duration-500 ${show ? 'opacity-100' : 'pointer-events-none opacity-0'} ${className}`}
    tabIndex={show ? 0 : -1}
  >
    <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Replay the year
  </button>
);

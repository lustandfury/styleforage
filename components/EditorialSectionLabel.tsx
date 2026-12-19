import React from 'react';

interface Props {
  number: string;
  label: string;
  /** Use dark (brand blue) palette when section background is dark */
  dark?: boolean;
  className?: string;
}

export const EditorialSectionLabel: React.FC<Props> = ({ number, label, dark = false, className = '' }) => {
  const numColor = dark ? 'text-brand-400' : 'text-stone-500';
  const lineColor = dark ? 'bg-brand-700' : 'bg-stone-300';
  const labelColor = dark ? 'text-brand-400' : 'text-stone-500';

  return (
    <div className={`section-label flex items-center gap-3 ${className}`}>
      <span className={`font-sans text-xs uppercase tracking-[0.2em] md:tracking-[0.3em] ${numColor}`}>{number}</span>
      <div className={`h-px w-8 shrink-0 ${lineColor}`} />
      <span className={`font-sans text-xs uppercase tracking-[0.2em] md:tracking-[0.3em] ${labelColor}`}>{label}</span>
    </div>
  );
};

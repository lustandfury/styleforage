import React, { useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { CLOSETS } from '../../data/closet';
import { SAMPLE_CLIENTS } from '../../data/sampleClients';
import { cn } from '../../utils/cn';
import { useImagePref } from '../../utils/imagePref';
import { useReducedMotion } from '../sections/year/yearData';
import { FlatLay } from '../ui/FlatLay';
import { RozAvatar } from '../ui/RozAvatar';
import { stepIn, useScrollDriven } from '../useScrollDriven';
import { SampleNote } from './SiteChrome';

/**
 * The client's virtual closet (the client profile until Dec 29; still that in /admin), which Roz works from, filling in as you
 * scroll (both ways): the closet as photos taken at home, each row turning into flat lays, then what she learned on the call.
 * On /evergreen; the home page shows a short version (OneDate.tsx). It is made and kept for the client, not an app they use (they can open it at a private link, Dec 29, but most won't):
 * no tabs, search, counts or buttons ("anything that feels like software" doesn't land: docs/positioning.md), and the line
 * under the heading says what it saves them.
 */
// Each line shows as its top comes this far up the screen, and a row of photos turns once it is up where the reader is
// looking: clear of the floating text button, which would hide it on a phone (shares of the screen's height)
const SHOWS = 0.9;
const TURNS = 0.62;

export const ClientProfile: React.FC = () => {
  const pref = useImagePref();
  const { notes } = SAMPLE_CLIENTS[pref];
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0); // lines on screen: the heading, the caption, the four rows, then the notes
  const [flat, setFlat] = useState(0); // rows laid flat
  useScrollDriven(
    reduced,
    () => {
      if (!ref.current) return;
      const above = (lines: string, share: number) =>
        Array.from(ref.current!.querySelectorAll(lines)).filter((el) => el.getBoundingClientRect().top < window.innerHeight * share).length;
      setShown(above('[data-line]', SHOWS));
      setFlat(above('[data-line="row"]', TURNS));
    },
    () => {
      setShown(Infinity);
      setFlat(Infinity);
    },
  );
  const show = (line: number) => stepIn(shown, line);
  const NOTES = 3 + CLOSETS[pref].length;
  const line = 'grid gap-x-3 gap-y-2 sm:grid-cols-[5.5rem_minmax(0,1fr)]';
  const label = 'text-[13px] font-semibold text-brand-700';

  return (
    <div>
      <div ref={ref} className="rounded-[20px] border border-stone-200 bg-white p-5 shadow-sm md:p-7" role="group" aria-label="A sample virtual closet">
        <div data-line className={`flex items-center gap-3 border-b border-stone-100 pb-4 ${show(1)}`}>
          <RozAvatar className="h-10 w-10" />
          <div>
            <h3 className="font-serif text-[1.4rem] font-semibold leading-tight text-stone-900">Your virtual closet</h3>
            <p className="mt-0.5 text-[14px] leading-snug text-stone-600">Photographed for you, so you only have to show Roz your closet once.</p>
          </div>
        </div>
        <p data-line className={`flex items-center gap-3 pb-3 pt-4 text-[14px] leading-snug text-stone-600 ${show(2)}`}>
          <span className="grid w-10 shrink-0 place-items-center text-brand-700" aria-hidden><Camera size={20} /></span>
          <span>
            Photographed at home
            <span className={cn('transition-opacity duration-500 motion-reduce:transition-none', flat ? 'opacity-100' : 'opacity-0')}>, laid flat by AI</span>
          </span>
        </p>
        <dl>
          {CLOSETS[pref].map(({ label: name, pieces }, row) => (
            <div key={name} data-line="row" className={`${line} items-center py-1.5 ${show(3 + row)}`}>
              <dt className={label}>{name}</dt>
              <dd className="grid grid-cols-6 gap-1 sm:gap-1.5">
                <span className="sr-only">{pieces.filter((p) => p !== 'new-knit').map((p) => p.replace('-', ' ')).join(', ')}</span>
                {pieces.map((piece, i) => piece === 'new-knit' ? (
                  // The gap: an empty place, marked as the note names it
                  <span key={piece} className={cn('rounded-lg border border-dashed transition-colors duration-500 motion-reduce:transition-none', shown >= NOTES + notes.length - 1 ? 'border-brand-600 bg-brand-50' : 'border-stone-300')} aria-hidden />
                ) : (
                  <span key={piece} className="relative block overflow-hidden rounded-lg bg-stone-100">
                    <FlatLay piece={piece} />
                    <FlatLay
                      piece={piece}
                      view="snap"
                      className={cn('absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none', flat > row && 'opacity-0')}
                    />
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <dl className="mt-3 divide-y divide-stone-100 border-t border-stone-100">
          {notes.map((n, i) => (
            <div key={n.label} data-line className={`grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-3 py-3 ${show(NOTES + i)}`}>
              <dt className={label}>{n.label}</dt>
              <dd className="text-pretty text-[15px] leading-snug text-stone-800">{n.note}</dd>
            </div>
          ))}
        </dl>
      </div>
      <SampleNote>Sample virtual closet, for illustration.</SampleNote>
    </div>
  );
};

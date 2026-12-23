import React, { useEffect, useState } from 'react';
import { cn } from '../../utils/cn';
import { srcSetFor } from '../../utils/srcSet';

type Props = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & { src: string };

/** Matches `occasion-photo-in` in index.css, the fade between the hero's situations */
const FADE_MS = 650;

/**
 * A photo that follows the Women / Men switch: when `src` changes, the new one fades in over the old. It waits until the
 * new one has loaded, so there is never a gap. Fills its parent, which sets the size and is `relative overflow-hidden`.
 */
export const SwapPhoto: React.FC<Props> = (props) => {
  // The photo at rest, as it was given: its crop and alt text go with it, not with the one arriving
  const [resting, setResting] = useState(props);
  const [loaded, setLoaded] = useState<string | null>(null);
  const arriving = props.src !== resting.src;

  useEffect(() => {
    if (!arriving) { setLoaded(null); return; }
    if (loaded !== props.src) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(() => setResting(props), still ? 0 : FADE_MS);
    return () => window.clearTimeout(id);
    // The other props only matter once the photo changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arriving, loaded, props.src]);

  // The same keys throughout, so the photo that arrived stays the same element once it rests
  const photo = ({ src, className, loading, ...rest }: Props, extra?: string, more?: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img key={src} loading={loading} {...rest} srcSet={srcSetFor(src)} src={src} className={cn('absolute inset-0 h-full w-full object-cover', className, extra)} {...more} />
  );
  return (
    <>
      {arriving ? photo(resting, undefined, { alt: '', 'aria-hidden': true }) : photo(props)}
      {arriving && photo(props, loaded === props.src ? 'occasion-photo-in' : 'opacity-0', { onLoad: () => setLoaded(props.src) })}
    </>
  );
};

import React from 'react';

/**
 * Small drawn garments for Roz's outfit cards. Drawn, not photographed, because the sample client's pieces have a brand
 * on them (data/sampleClients.ts) and our product photos are other makers'. Decorative: the piece's name sits next to it.
 */
export type GarmentKind = 'blazer' | 'suit-jacket' | 'tee' | 'polo' | 'wide-trousers' | 'trousers' | 'loafers';

const GREY = { fill: '#8d9096', shade: '#777a81', line: '#5f6269' };
const WHITE = { fill: '#ffffff', shade: '#f1efec', line: '#c9c4be' };
const NAVY = { fill: '#2b3852', shade: '#222d43', line: '#16203a' };
const BROWN = { fill: '#80502f', shade: '#663d22', line: '#4a2a15' };

/** The left half of a symmetrical garment, drawn once and mirrored */
const Mirrored: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>
    {children}
    <g transform="matrix(-1 0 0 1 64 0)">{children}</g>
  </>
);

const Jacket: React.FC<{ waisted: boolean }> = ({ waisted }) => (
  <g stroke={GREY.line} strokeWidth="0.9" strokeLinejoin="round">
    <Mirrored>
      <path d="M15.5 13C10.5 15 9 21 8 32L6.5 50.5 12.5 51.5 17 29Z" fill={GREY.shade} />
    </Mirrored>
    <path
      d={waisted
        ? 'M24 8 15.5 13C16 20 18 26 18 32 18 40 14.5 47 13.5 56.5L32 58 50.5 56.5C49.5 47 46 40 46 32 46 26 48 20 48.5 13L40 8Z'
        : 'M24 8 15.5 13C16 22 16.5 28 16.5 34L15 57 32 58 49 57 47.5 34C47.5 28 48 22 48.5 13L40 8Z'}
      fill={GREY.fill}
    />
    <path d="M25.5 7.5 32 36 38.5 7.5Q32 10.5 25.5 7.5Z" fill="#4c4f56" />
    <Mirrored>
      <path d="M25 7 19 18.5 23 20.5 20.5 23.5 32 38.5Z" fill={GREY.fill} />
      <path d="M19.5 45.5H26.5" fill="none" />
    </Mirrored>
    <path d="M32 38.5V58" fill="none" />
    <circle cx="33.8" cy="41.5" r="1.2" fill={GREY.line} stroke="none" />
    {!waisted && <circle cx="33.8" cy="48" r="1.2" fill={GREY.line} stroke="none" />}
  </g>
);

const Top: React.FC<{ collar: boolean }> = ({ collar }) => (
  <g stroke={WHITE.line} strokeWidth="1" strokeLinejoin="round">
    <path d="M24 10 13 14.5 6 27.5 14.5 32 18 27 17.5 55H46.5L46 27 49.5 32 58 27.5 51 14.5 40 10C38 14.5 26 14.5 24 10Z" fill={WHITE.fill} />
    {collar ? (
      <>
        <path d="M32 15V28" fill="none" />
        <path d="M26 9Q32 12.5 38 9L32 16Z" fill="#dedad5" />
        <Mirrored><path d="M25 8 21.5 13.5 28.5 19.5 32 15.5Z" fill={WHITE.shade} /></Mirrored>
        <circle cx="33.7" cy="21" r="0.8" fill={WHITE.line} stroke="none" />
        <circle cx="33.7" cy="25" r="0.8" fill={WHITE.line} stroke="none" />
      </>
    ) : (
      <path d="M22.5 10.7C25 17 39 17 41.5 10.7" fill="none" />
    )}
    <Mirrored><path d="M18 27V21" fill="none" /></Mirrored>
  </g>
);

const Trousers: React.FC<{ wide: boolean }> = ({ wide }) => (
  <g stroke={NAVY.line} strokeWidth="0.9" strokeLinejoin="round">
    <path d={wide ? 'M21 7H43L52 58H33.5L32 24 30.5 58H12Z' : 'M20.5 7H43.5L46.5 58H36L32 24 28 58H17.5Z'} fill={NAVY.fill} />
    <path d={wide ? 'M21 7H43L43.7 11.5H20.3Z' : 'M20.5 7H43.5L43.8 11.5H20.2Z'} fill={NAVY.shade} />
    <path d="M32 11.5V24" fill="none" />
    <Mirrored><path d={wide ? 'M26 12.5 21.5 57' : 'M26 12.5 22.8 57'} fill="none" stroke="#3f4e6d" /></Mirrored>
  </g>
);

const Loafer = (
  <g stroke={BROWN.line} strokeWidth="0.9" strokeLinejoin="round">
    <path d="M5 41C4 34 6 29.5 9 29.5 12 31.5 18 32 24 29 29 33 36 34.5 43 36 50 37.5 53 40 53 44H5Z" fill={BROWN.fill} />
    <path d="M9 29.5C12 31.5 18 32 24 29 21 34 13 35.5 8.5 32.5Z" fill={BROWN.line} />
    <path d="M23 29.5 29 32.7 25.5 41 19.5 38.5Z" fill={BROWN.shade} />
    <path d="M5 44H53V46.5H17V48.5H5Z" fill="#33200f" />
  </g>
);

const DRAWN: Record<GarmentKind, React.ReactNode> = {
  blazer: <Jacket waisted />,
  'suit-jacket': <Jacket waisted={false} />,
  tee: <Top collar={false} />,
  polo: <Top collar />,
  'wide-trousers': <Trousers wide />,
  trousers: <Trousers wide={false} />,
  loafers: <><g transform="translate(7 -9)">{Loafer}</g><g transform="translate(2 6)">{Loafer}</g></>,
};

export const Garment: React.FC<{ kind: GarmentKind; className?: string }> = ({ kind, className }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden>{DRAWN[kind]}</svg>
);

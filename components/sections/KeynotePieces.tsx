import React from 'react';

export const keynotePieces = [
  {
    name: 'Cream blazer', retailer: 'Reiss', image: '/images/keynote/reiss.webp',
    href: 'https://www.reiss.com/ca/en/style/su909881/y32429',
  },
  {
    name: 'Cowl-neck top', retailer: 'H&M', image: '/images/keynote/hm.webp',
    href: 'https://www2.hm.com/en_ca/productpage.1366694002.html',
  },
  {
    name: 'Pleated trousers', retailer: 'Mango', image: '/images/keynote/mango.webp',
    href: 'https://shop.mango.com/ca/en/p/women/trousers/balloon-trousers/balloon-pleated-trousers/37085992/32/00',
  },
];

export function KeynotePieces({ pieces = keynotePieces, square = false }: { pieces?: typeof keynotePieces; square?: boolean }) {
  return (
    <ul aria-label="Similar pieces from retailers" className="grid grid-cols-3 gap-2">
      {pieces.map(piece => (
        <li key={piece.href}>
          <a href={piece.href} target="_blank" rel="noreferrer" className="group block rounded-xl focus-visible:outline-offset-2">
            <img src={piece.image} alt="" width={150} height={square ? 150 : 200} className={`${square ? 'aspect-square' : 'aspect-[3/4]'} w-full rounded-xl bg-stone-100 object-cover`} />
            <span className="mt-1 block text-xs text-stone-600">{piece.retailer}</span>
            <span className="block text-sm font-semibold group-hover:underline">{piece.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

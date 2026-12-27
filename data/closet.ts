import type { ImagePref } from '../utils/imagePref';

/**
 * The sample clients' closets, as they appear in the client profile (components/variants/ClientProfile.tsx), in Roz's
 * answer (Why.tsx) and beside the monthly plan. The pieces are the ones the texts and plans name (data/sampleClients.ts),
 * so change them together. Every piece is drawn by scripts/closet-art.mjs, which reads this list: the order here is the
 * order in the two pictures it writes, so run it again after any change.
 */
export type PieceId =
  | 'navy-jacket' | 'grey-blazer' | 'cream-blazer' | 'camel-coat' | 'trench' | 'leather-jacket'
  | 'white-tee' | 'white-shirt' | 'striped-shirt' | 'blush-blouse' | 'navy-knit'
  | 'navy-trousers' | 'jeans' | 'black-trousers' | 'stone-trousers' | 'pencil-skirt' | 'pleated-skirt'
  | 'brown-loafers' | 'white-sneakers' | 'black-heels' | 'tan-heels' | 'ankle-boots' | 'tall-boots'
  | 'camel-blazer' | 'field-jacket' | 'overcoat' | 'suede-jacket'
  | 'white-polo' | 'blue-shirt' | 'checked-shirt'
  | 'grey-trousers' | 'dark-trousers' | 'chinos' | 'black-jeans'
  | 'brown-boots' | 'black-oxfords' | 'brogues' | 'grey-runners'
  // The piece the closet is missing, which Roz finds
  | 'new-knit';

export const CLOSET_COLUMNS = 6;

/** Four rows of six. `new-knit` is the gap: an empty place in the profile until the plan orders it */
export const CLOSETS: Record<ImagePref, { label: string; pieces: PieceId[] }[]> = {
  women: [
    { label: 'Jackets', pieces: ['navy-jacket', 'grey-blazer', 'cream-blazer', 'leather-jacket', 'camel-coat', 'trench'] },
    { label: 'Tops', pieces: ['white-tee', 'white-shirt', 'striped-shirt', 'blush-blouse', 'navy-knit', 'new-knit'] },
    { label: 'Bottoms', pieces: ['navy-trousers', 'jeans', 'black-trousers', 'stone-trousers', 'pencil-skirt', 'pleated-skirt'] },
    { label: 'Shoes', pieces: ['brown-loafers', 'white-sneakers', 'black-heels', 'tan-heels', 'ankle-boots', 'tall-boots'] },
  ],
  men: [
    { label: 'Jackets', pieces: ['navy-jacket', 'grey-blazer', 'camel-blazer', 'field-jacket', 'suede-jacket', 'overcoat'] },
    { label: 'Tops', pieces: ['white-tee', 'white-polo', 'white-shirt', 'blue-shirt', 'checked-shirt', 'new-knit'] },
    { label: 'Bottoms', pieces: ['navy-trousers', 'jeans', 'grey-trousers', 'dark-trousers', 'chinos', 'black-jeans'] },
    { label: 'Shoes', pieces: ['brown-loafers', 'brown-boots', 'black-oxfords', 'brogues', 'white-sneakers', 'grey-runners'] },
  ],
};

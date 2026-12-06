import { PIECES, photo } from './archive.js';

// The shop. The first four are the archive pieces: they have a shop detail page
// (/shop/:no) that shows the garment they came from. The rest are shop-only.
// Names are placeholders: fix them to the real ones.
// Prices: picked at random between ₩80,000 and ₩130,000.
// 12 in all (3 × 4). `file` = the photo's original number in public/img/shop/.
const SHOP_ONLY = [
  { no: '005', file: '005', name: 'Gathered Stripes Lamp', price: 83000 },
  { no: '006', file: '007', name: 'Eyelet Skirt Lamp', price: 114000 },
  { no: '007', file: '009', name: 'Hook & Eye Lamp', price: 103000 },
  { no: '008', file: '011', name: 'Swim 5 Lamp', price: 83000 },
  { no: '009', file: '012', name: 'Heart Lamp', price: 112000 },
  { no: '010', file: '013', name: 'Score Lamp', price: 93000 },
  { no: '011', file: '015', name: 'Green Polka Lamp', price: 85000 },
  { no: '012', file: '016', name: 'Snail Lamp', price: 107000 },
];
const ARCHIVE_PRICES = { '001': 100000, '002': 89000, '003': 105000, '004': 121000 };

export const LAMPS = [
  ...PIECES.map((p) => ({
    no: p.no,
    name: p.name,
    price: ARCHIVE_PRICES[p.no],
    img: photo(p.id, 2),
    piece: p,                 // archive piece: has a detail page
  })),
  ...SHOP_ONLY.map(({ file, ...l }) => ({ ...l, img: `/img/shop/${file}.webp` })),
];

export const won = (n) => `₩${n.toLocaleString('en-US')}`;

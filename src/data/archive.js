// The archive: each piece = the garment that was thrown away (_1) and the lamp it became (_2).
// Photos are polaroids in public/img/archive/{id}_1.webp and {id}_2.webp.
// `garment` and `reason` for 2–4 are placeholders: fix them to the real story.
export const PIECES = [
  { id: '1', no: '001', name: 'Buttons Lamp', garment: 'Denim shirt', reason: 'missing buttons' },
  { id: '2', no: '002', name: 'Stars Lamp', garment: 'Long-sleeve T-shirt', reason: 'a hole' },
  { id: '3', no: '003', name: 'Stripes Lamp', garment: 'Striped T-shirt with tulle', reason: 'out of trend' },
  { id: '4', no: '004', name: 'Horses Lamp', garment: "Child's T-shirt", reason: 'a stain' },
];

export const photo = (id, n) => `/img/archive/${id}_${n}.webp`;

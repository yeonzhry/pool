import { flushSync } from 'react-dom';

// Archive ⇄ archive detail: the piece's two photos (garment, lamp) fly from where they
// are on one page to where they are on the other, with the View Transitions API.
// Both pages mark those photos with data-vt="{id}-{n}"; they are named only for the
// duration of the transition, so names never clash. Browsers without the API, and
// reduced motion, just navigate.

const mark = (id) => {
  [1, 2].forEach((n) => {
    const el = document.querySelector(`[data-vt="${id}-${n}"]`);
    if (el) el.style.viewTransitionName = `piece-${n}`;
  });
};

const unmarkAll = () => {
  document.querySelectorAll('[data-vt]').forEach((el) => { el.style.viewTransitionName = ''; });
};

export function goToPiece(navigate, to, id) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || still) { navigate(to); return; }

  unmarkAll();
  mark(id); // old page
  const t = document.startViewTransition(() => {
    flushSync(() => navigate(to));
    window.scrollTo(0, 0);
    mark(id); // new page
  });
  t.finished.finally(unmarkAll);
}

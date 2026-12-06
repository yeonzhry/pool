// The first visit in a tab starts with the onboarding (/onboarding), which then goes on
// to the main page (/). After that, / is the main page directly (the logo links there).
const KEY = 'pool-seen-intro';

export const seenIntro = () => {
  try { return sessionStorage.getItem(KEY) === '1'; } catch { return true; }
};

export const markIntroSeen = () => {
  try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode: fine */ }
};

import { flushSync } from 'react-dom';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import Logo, { LetterL, LetterP, swapL, swapP } from '../components/Logo.jsx';
import { reducedMotion } from '../styles/GlobalStyle.js';
import { markIntroSeen } from '../lib/intro.js';

// Intro (/onboarding): the logo letters swap LOP → POL, then on to the main page (/):
// the big logo flies up into the header's logo spot while the dark room fades in
// (View Transitions; names: pool-logo here and on the header's logo link, CSS in GlobalStyle).
// One 1.8s timeline; the % stops are moments on it. When the P finishes, we navigate.

const Screen = styled.main`
  position: relative;
  height: 100vh;
  height: 100svh;
  min-height: 35rem;
  overflow: hidden;
  background: var(--bg);
`;

const IntroLogo = styled(Logo)`
  position: absolute;
  left: 50%; top: 50%;
  transform: translate(-50%, -50%);
  width: min(20.625rem, 70vw);
  margin: 0;
  view-transition-name: pool-logo;

  ${LetterL} { animation: ${swapL} 1.8s cubic-bezier(.6, 0, .2, 1) both; }
  ${LetterP} { animation: ${swapP} 1.8s cubic-bezier(.6, 0, .2, 1) both; }

  ${reducedMotion} {
    ${LetterL}, ${LetterP} { animation-duration: 1ms; animation-delay: .6s; }
  }
`;

export default function Onboarding() {
  const navigate = useNavigate();

  const go = () => {
    markIntroSeen();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || still) { navigate('/', { replace: true }); return; }
    const html = document.documentElement;
    html.classList.add('vt-intro');
    const t = document.startViewTransition(() => {
      flushSync(() => navigate('/', { replace: true }));
    });
    t.finished.finally(() => html.classList.remove('vt-intro'));
  };

  // A short beat on POL, then go
  const onAnimationEnd = (e) => {
    if (e.animationName === swapP.getName()) setTimeout(go, 350);
  };

  return (
    <Screen onAnimationEnd={onAnimationEnd}>
      <IntroLogo forwardedAs="h1" aria-label="pool" />
    </Screen>
  );
}

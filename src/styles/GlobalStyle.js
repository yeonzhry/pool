import { createGlobalStyle } from 'styled-components';

// pool — shared tokens and resets
export const GlobalStyle = createGlobalStyle`
  /* DX고딕: one family, the weight picks the file (DX고딕10 → 100 … DX고딕70 → 700).
     Body text is 400 (DX고딕40), the header is 600 (DX고딕60). */
  @font-face {
    font-family: "DX Gothic";
    src: url("/fonts/DX고딕10.ttf") format("truetype");
    font-weight: 100;
    font-display: swap;
  }
  @font-face {
    font-family: "DX Gothic";
    src: url("/fonts/DX고딕20.ttf") format("truetype");
    font-weight: 200;
    font-display: swap;
  }
  @font-face {
    font-family: "DX Gothic";
    src: url("/fonts/DX고딕30.ttf") format("truetype");
    font-weight: 300;
    font-display: swap;
  }
  @font-face {
    font-family: "DX Gothic";
    src: url("/fonts/DX고딕40.ttf") format("truetype");
    font-weight: 400;
    font-display: swap;
  }
  @font-face {
    font-family: "DX Gothic";
    src: url("/fonts/DX고딕60.ttf") format("truetype");
    font-weight: 600;
    font-display: swap;
  }
  @font-face {
    font-family: "DX Gothic";
    src: url("/fonts/DX고딕70.ttf") format("truetype");
    font-weight: 700;
    font-display: swap;
  }

  :root {
    --lime: #EAEA92;
    --bg: #F1F1B3;      /* page background (light pages, Main when lit) */
    --navy: #072647;
    --rust: #A53216;
    --font: "DX Gothic", system-ui, sans-serif;
    --ease-out: cubic-bezier(.2, .8, .2, 1);
  }

  *, *::before, *::after { box-sizing: border-box; }

  /* Form controls don't inherit the font by default: everything is DX Gothic */
  input, textarea, button, select, input::file-selector-button { font-family: inherit; }

  html, body { margin: 0; height: 100%; }

  body {
    font-family: var(--font);
    font-weight: 400;
    background: var(--bg);
    -webkit-font-smoothing: antialiased;
  }

  img { display: block; }

  button { font: inherit; }

  /* hover effects only where there is a mouse (not on touch screens) */
  @media (hover: hover) { a:hover { opacity: .7; } }

  /* Archive ⇄ detail (src/lib/pieceTransition.js): the two photos fly, the rest fades */
  /* Main's flashlight position, registered so it can glide (touch: tap to move the light) */
  @property --lx { syntax: '<length-percentage>'; inherits: true; initial-value: 50%; }
  @property --ly { syntax: '<length-percentage>'; inherits: true; initial-value: 48%; }

  /* A video in full screen shows the whole frame at its own shape (a 9:16 short stays
     9:16, with black either side), whatever size / crop the page gives it */
  /* (two rules: a browser that doesn't know one selector would drop a shared rule) */
  video:fullscreen {
    width: 100% !important;
    height: 100% !important;
    max-width: none !important;
    aspect-ratio: auto !important;
    object-fit: contain !important;
    background: #000 !important;
  }
  video:-webkit-full-screen {
    width: 100% !important;
    height: 100% !important;
    max-width: none !important;
    aspect-ratio: auto !important;
    object-fit: contain !important;
    background: #000 !important;
  }

  ::view-transition-group(piece-1),
  ::view-transition-group(piece-2) {
    animation-duration: .85s;
    animation-timing-function: cubic-bezier(.2, .8, .2, 1);
  }
  ::view-transition-group(piece-2) { animation-delay: 60ms; }
  ::view-transition-old(root) { animation: vt-fade-out .35s ease both; }
  ::view-transition-new(root) { animation: vt-fade-in .45s ease .4s both; }
  @keyframes vt-fade-out { to { opacity: 0; } }

  /* Onboarding → main: the logo flies up into the header, the dark room fades in over the lime */
  ::view-transition-group(pool-logo) {
    animation-duration: 1s;
    animation-timing-function: cubic-bezier(.65, 0, .25, 1);
  }
  html.vt-intro::view-transition-old(root) { animation: none; }
  html.vt-intro::view-transition-new(root) { animation: vt-fade-in 1s ease .15s both; }
  @keyframes vt-fade-in { from { opacity: 0; } }
`;

// Breakpoint, for media queries inside styled components
export const mobile = '@media (max-width: 40rem)';
export const reducedMotion = '@media (prefers-reduced-motion: reduce)';
// Hover effects: only on devices with a real hover (a mouse), never on touch screens
export const hoverable = '@media (hover: hover)';

// The running stitch under a reason: a dashed rust line drawn as ::after (iPhone Safari
// draws a dashed text-decoration faintly or not at all). Put it on a positioned element;
// $top = where the line goes from the element's top (DX Gothic: baseline at 0.8em of a
// 1em box, plus half the extra line-height on a block).
export const stitch = (top) => `
  position: relative;
  &::after {
    content: '';
    position: absolute;
    left: 0; right: 0;
    top: ${top};
    height: max(.09375rem, .05em);
    background: repeating-linear-gradient(90deg, var(--rust) 0 .16em, transparent .16em .28em);
    pointer-events: none;
  }
`;

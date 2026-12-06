import { useEffect, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import Header from '../components/Header.jsx';
import Logo, { LetterL, LetterP, swapL, swapP } from '../components/Logo.jsx';
import FilmControls, { useFilm } from '../components/FilmControls.jsx';
import { mobile } from '../styles/GlobalStyle.js';

// About, top to bottom:
//   1. The logo: the onboarding's LOP → POL swap (plays on arrival, again each time it
//      comes back into view).
//      Under it: pool read backwards is loop.
//   3. "Clothes are thrown away for" + a reason that keeps changing (rust, on a running
//      stitch); one of them is left blank, for all the other reasons.
//   4. What pool does, lit word by word as you scroll (--p, 0–1, set from JS).
//   5. The brand film (public/video/main.mp4, sound on, plays while on screen).

const BLANK = 'nnnnnnnnnnn';   // drawn invisible: only its stitch shows, for all the other reasons
const REASONS = ['a missing button.', 'a hole.', 'going out of trend.', 'a stain.', BLANK];

const STATEMENT =
  'The rest of the garment is still good. One small thing is enough to throw it away. ' +
  'pool gathers those clothes and sews them into mushroom lamps. ' +
  'The reason stays on the lamp, where you can see it. Then the light comes on.';

const Page = styled.main`
  background: var(--bg);
  color: var(--navy);
`;

/* ---------- 1. The logo ---------- */

const Hero = styled.section`
  min-height: 100vh;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.25rem;
  padding: 8rem 6vw 4rem;
  text-align: center;

  p { margin: 0; max-width: 26rem; font-size: 1.0625rem; line-height: 1.6; }
  ${mobile} { padding: 6rem 1.25rem 3rem; }

  h1 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
`;

const NameLogo = styled(Logo)`
  width: min(32rem, 72vw);

  ${LetterL}, ${LetterP} {
    animation: 1.25s cubic-bezier(.6, 0, .2, 1) .3s both;
    animation-play-state: ${(p) => (p.$play ? 'running' : 'paused')};
  }
  ${LetterL} { animation-name: ${swapL}; }
  ${LetterP} { animation-name: ${swapP}; }

  @media (prefers-reduced-motion: reduce) { ${LetterL}, ${LetterP} { animation: none; } }
`;

/* ---------- 3. The line ---------- */

/* Line and statement share the film's column (77rem, 2.5rem in), so their left edge
   lines up with the video's */
const Line = styled.section`
  max-width: 77rem;
  margin: 0 auto;
  padding: 8rem 2.5rem 4rem;
  ${mobile} { padding: 0 1rem 2rem; }
`;

const Big = styled.p`
  margin: 0;
  font-size: clamp(1.75rem, 3.8vw, 3.75rem);
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -.01em;
  min-height: 2.2em;   /* room for the blank's own line, so nothing below jumps */
  ${mobile} { font-size: 1.375rem; }   /* "Clothes are thrown away for" fits one line */
`;

const rise = keyframes`
  from { opacity: 0; transform: translateY(.35em); }
`;

/* The reason: rust, a running stitch (dashed underline) under it, replaced every few seconds */
const Reason = styled.span`
  display: block;   /* the reason always on its own line, under the sentence */
  width: fit-content;
  color: var(--rust);
  text-decoration: underline dashed var(--rust);
  text-decoration-thickness: .045em;
  text-underline-offset: .16em;
  white-space: pre;
  animation: ${rise} .35s var(--ease-out) both;

  /* the blank: the words are there but invisible, so the stitch sits exactly where it
     does under a real reason */
  ${(p) => p.$blank && 'color: transparent; user-select: none;'}

  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

/* ---------- 4. The statement ---------- */

const Statement = styled.section`
  max-width: 77rem;
  margin: 0 auto;
  padding: 10rem 2.5rem 12rem;
  --p: 0;

  p {
    max-width: 42rem;
    margin: 0;
    font-size: clamp(1.25rem, 1.9vw, 1.875rem);
    font-weight: 400;
    line-height: 1.35;
    ${mobile} { font-size: 1rem; line-height: 1.5; }
  }
  /* word i of n is lit once the section has scrolled far enough */
  span { opacity: clamp(.14, calc(var(--p) * var(--n) - var(--i)), 1); transition: opacity .2s linear; }
  .lamp { color: var(--rust); }

  @media (prefers-reduced-motion: reduce) { span { opacity: 1; } }
  ${mobile} { padding: 6rem 1rem 8rem; }
`;

/* ---------- 5. The film ---------- */

const Film = styled.figure`
  margin: 0 auto;
  padding: 0 2.5rem 10rem;
  max-width: 77rem;

  video {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
    background: var(--navy);
  }
  ${mobile} { padding: 0 1rem 6rem; }
`;

export default function About() {
  const film = useFilm();
  const statementRef = useRef(null);
  const [reason, setReason] = useState(0);
  const nameRef = useRef(null);
  const [playName, setPlayName] = useState(false);
  const [round, setRound] = useState(0);   // new key → the swap starts over (LOP) next time

  // 3. Next reason every 1.4 s
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setReason((r) => (r + 1) % REASONS.length), 1400);
    return () => clearInterval(id);
  }, []);

  // 4. Scroll → --p: 0 when the statement's top reaches 85% of the screen, 1 when its
  //    bottom passes 55%
  useEffect(() => {
    const el = statementRef.current;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.85 - r.top) / (r.height + vh * 0.3);
      el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // 1. The logo swaps when it comes into view, and resets when it leaves
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setPlayName(true);
      else { setPlayName(false); setRound((r) => r + 1); }
    }, { threshold: 0.6 });
    io.observe(nameRef.current);
    return () => io.disconnect();
  }, []);

  // 5. The film plays while on screen, pauses when scrolled away; stays paused once paused by hand
  useEffect(() => {
    const v = film.ref.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!still && !film.userPaused.current) film.start();
      } else {
        v.pause();
      }
    }, { threshold: 0.4 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const words = STATEMENT.split(' ');

  return (
    <>
      <Header />
      <Page>
        <Hero ref={nameRef}>
          <h1>About pool</h1>
          <NameLogo key={round} $play={playName} role="img" aria-label="pool: LOP turning into POL" />
          <p>Read pool backwards and it becomes loop.What was thrown away comes back around.</p>
        </Hero>

        <Line>
          <Big>
            Clothes are thrown away for{' '}
            <Reason key={reason} aria-live="off" $blank={REASONS[reason] === BLANK} aria-label={REASONS[reason] === BLANK ? 'any other reason' : undefined}>
              {REASONS[reason]}
            </Reason>
          </Big>
        </Line>

        <Statement ref={statementRef} style={{ '--n': words.length }}>
          <p>
            {words.map((w, i) => (
              <span key={i} style={{ '--i': i }} className={/lamps|light/.test(w) ? 'lamp' : undefined}>
                {w}{' '}
              </span>
            ))}
          </p>
        </Statement>

        <Film>
          <video
            ref={film.ref}
            src="/video/main.mp4"
            poster="/video/main.webp"
            loop
            playsInline
            preload="metadata"
            aria-label="pool brand film: four garments thrown away for one small reason each, and the lamps they became"
            {...film.events}
          />
          <FilmControls film={film} />
        </Film>

      </Page>
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import Header from '../components/Header.jsx';
import { mobile, hoverable } from '../styles/GlobalStyle.js';

// Loop: bring your own thrown-away garment. Upload a photo (and its story, if you like),
// and pool sews it into a lamp: the photo goes to /api/loop (AI image,
// api/loop.js), and the lamp comes back on. Then save it as a card.
//
// Steps: pick (photo) → tell (story) → making (dark, sewing) → done (lit) | error

const MAKING_WORDS = ['Gathering', 'Cutting the fabric', 'Sewing the shade', 'Sewing the stem', 'Switching it on'];
const MAX_SIDE = 512;  // px: the photo is shrunk to this before it's sent

// File → JPEG data URL, longest side ≤ MAX_SIDE
function shrink(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
    img.src = url;
  });
}

const loadImg = (src) => new Promise((res, rej) => {
  const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src;
});

// The finished card as a PNG: polaroid of the lamp, the tagline
async function cardPng(lampSrc) {
  await document.fonts.load('600 40px "DX Gothic"').catch(() => {});
  const lamp = await loadImg(lampSrc);
  const W = 1200; const H = 1560;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#F1F1B3'; x.fillRect(0, 0, W, H);
  // polaroid
  x.fillStyle = '#EAEA92'; x.fillRect(120, 150, W - 240, 1100);
  x.fillStyle = '#fbfbf6'; x.fillRect(W / 2 - 430, 230, 860, 1010);
  x.drawImage(lamp, W / 2 - 390, 270, 780, 780);
  x.fillStyle = '#072647';
  x.textAlign = 'center';
  x.font = '600 44px "DX Gothic", sans-serif';
  x.fillText('Your lamp', W / 2, 1330);
  x.font = '400 24px "DX Gothic", sans-serif';
  x.fillText('WHAT WAS THROWN AWAY COMES BACK ON  ·  pool', W / 2, 1490);
  return c.toDataURL('image/png');
}

/* ---------- Styles ---------- */

const Page = styled.main`
  h1:focus, h2:focus { outline: none; }   /* focused by code on each step, not by the user */
  position: relative;
  min-height: 100vh;
  padding: 8rem 2rem 4rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.5rem;
  background: ${(p) => (p.$dark ? 'var(--navy)' : 'var(--bg)')};
  color: ${(p) => (p.$dark ? 'var(--lime)' : 'var(--navy)')};
  transition: background-color 1.4s ease, color 1.4s ease;
  ${(p) => p.$dark && css`--header-ink: var(--lime); --logo-bg: transparent;`}

  isolation: isolate;   /* the lime box (z-index -1) sits on the page, under everything */

  ${mobile} { padding: 6rem 2rem 4rem; gap: 2rem; }
`;

const Lead = styled.div`
  h1:focus { outline: none; }
  text-align: center;
  max-width: 36rem;

  h1 { margin: 0 0 .75rem; font-size: clamp(1.25rem, 2.6vw, 2.125rem); font-weight: 600; line-height: 1.3; white-space: nowrap; }
  ${mobile} { h1 { font-size: 4.6vw; } }
  p { margin: 0 0.5rem; font-size: clamp(0.8rem, 2.6vw, 1rem); line-height: 1.6; opacity: .8; }
`;

/* The lime box behind everything (gone in the dark while it's being made) */
const Box = styled.div`
  position: absolute;
  left: 50%; top: calc(50% + 2rem);
  width: min(60rem, calc(100% - 4rem));
  height: min(42rem, calc(100% - 10rem));
  transform: translate(-50%, -50%);
  background: var(--lime);
  opacity: ${(p) => (p.$hide ? 0 : 1)};
  transition: opacity 1.4s ease;
  pointer-events: none;
  z-index: -1;

  /* Phones: from under the header to the bottom of the page, so it grows with whatever
     is on it (the finished card is taller than the screen) */
  ${mobile} {
    width: calc(100% - 2rem);
    top: 5rem; bottom: 1.5rem;
    height: auto;
    transform: translateX(-50%);
  }
`;

/* Drop zone: an empty polaroid waiting for a photo */
const Drop = styled.label`
  display: grid;
  place-items: center;
  width: min(20rem, 80vw);
  aspect-ratio: 1 / 1.05;
  padding: 1rem 1rem 3.5rem;
  background: #fbfbf6;
  cursor: pointer;
  outline: ${(p) => (p.$over ? '.125rem dashed var(--rust)' : 'none')};
  outline-offset: .5rem;
  transition: transform .4s var(--ease-out);

  ${hoverable} { &:hover { transform: scale(1.02); } }
  &:focus-within { outline: .125rem solid var(--navy); outline-offset: .5rem; }

  span {
    display: grid;
    place-items: center;
    width: 100%; height: 100%;
    border: .0625rem dashed rgba(7, 38, 71, .35);
    font-size: .875rem;
    text-align: center;
    line-height: 1.6;
    padding: 1rem;
  }
  input { position: absolute; opacity: 0; width: 1px; height: 1px; }
`;

const Polaroid = styled.figure`
  margin: 0;
  --w: ${(p) => p.$w || 'min(20rem, 80vw)'};
  width: var(--w);
  padding: calc(var(--w) * .05) calc(var(--w) * .05) calc(var(--w) * .18);
  background: #fbfbf6;

  img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; background: #111; }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
  width: min(30rem, 100%);

  fieldset { border: 0; margin: 0; padding: 0; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  legend, .label { display: block; margin-bottom: .25rem; font-size: .875rem; }

  textarea, input[type="text"] {
    width: 100%;
    padding: .375rem 0;
    border: 0;
    border-bottom: .0625rem solid rgba(7, 38, 71, .35);
    background: transparent;
    color: var(--navy);
    font: inherit;
    font-size: 1rem;
    line-height: 1.6;
    resize: none;
    field-sizing: content;   /* grows with the text */
    min-height: calc(1.6em + .75rem);
  }
  textarea:focus, input[type="text"]:focus { outline: none; border-bottom-color: var(--navy); }
`;

const Actions = styled.div`
  display: flex;
  justify-content: center;
  gap: 1.5rem;
  align-items: center;
`;

const Primary = styled.button`
  padding: .875rem 1.75rem;
  border: 0;
  background: var(--navy);
  color: var(--lime);
  font: inherit;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;

  &:disabled { opacity: .35; cursor: default; }
  &:focus-visible { outline: .125rem solid var(--rust); outline-offset: .25rem; }
`;

const Plain = styled.button`
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: .875rem;
  text-decoration: underline;
  text-underline-offset: .25rem;
  cursor: pointer;
`;

const stitch = keyframes`to { stroke-dashoffset: -40; }`;
const breathe = keyframes`
  0%, 100% { opacity: .45; }
  50%      { opacity: 1; }
`;

/* While it's being made: the garment in the dark, a running stitch round it */
const Sewing = styled.div`
  position: relative;
  display: grid;
  place-items: center;

  svg {
    position: absolute;
    inset: -1.75rem;
    width: calc(100% + 3.5rem); height: calc(100% + 3.5rem);
    overflow: visible;
  }
  rect {
    x: 1px; y: 1px;
    width: calc(100% - 2px); height: calc(100% - 2px);
    fill: none;
    stroke: var(--rust);
    stroke-width: 2;
    stroke-dasharray: 12 8;
    animation: ${stitch} 1.2s linear infinite;
  }
  @media (prefers-reduced-motion: reduce) { rect { animation: none; } }
`;

const Status = styled.p`
  margin: 2.5rem 0 0;   /* below the running stitch */
  font-size: .6875rem;
  letter-spacing: .12em;
  text-transform: uppercase;
  animation: ${breathe} 2.4s ease-in-out infinite;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const lightUp = keyframes`
  from { filter: brightness(.15) saturate(.4); }
  to   { filter: none; }
`;

const Result = styled.div`
  display: flex;
  align-items: center;
  gap: clamp(2rem, 5vw, 5rem);

  ${Polaroid}.lamp img { animation: ${lightUp} 2.2s ease both; }
  @media (prefers-reduced-motion: reduce) { ${Polaroid}.lamp img { animation: none; } }

  ${mobile} { flex-direction: column; gap: 2rem; }
`;

const Story = styled.div`
  max-width: 20rem;
  font-size: 1rem;
  line-height: 1.6;

  h2 { margin: 0 0 1.25rem; font-size: 1.5rem; font-weight: 500; }
  dl { margin: 0 0 1.5rem; }
  dt { font-size: .75rem; opacity: .7; }
  dd { margin: 0 0 .75rem; }
  blockquote { margin: 0 0 2rem; padding-left: 1rem; border-left: .125rem solid var(--rust); }
  .from { display: flex; align-items: center; gap: .75rem; }
`;

const ErrorText = styled.p`
  margin: 0;
  max-width: 28rem;
  text-align: center;
  color: var(--rust);
  font-size: .9375rem;
  line-height: 1.6;
`;

/* ---------- Page ---------- */

export default function Loop() {
  const [step, setStep] = useState('pick');
  const [garment, setGarment] = useState(null);   // data URL
  const [story, setStory] = useState('');
  const [lamp, setLamp] = useState(null);          // data URL
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);
  const [word, setWord] = useState(0);
  const headingRef = useRef(null);

  // Each step: move focus to its heading, for keyboard / screen reader users
  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); }, [step]);

  // Cycle the words while it's being made
  useEffect(() => {
    if (step !== 'making') return undefined;
    setWord(0);
    const id = setInterval(() => setWord((w) => Math.min(w + 1, MAKING_WORDS.length - 1)), 6000);
    return () => clearInterval(id);
  }, [step]);

  const takeFile = async (file) => {
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) { setError('That isn\'t a photo. Try a JPEG or PNG.'); return; }
    try {
      setGarment(await shrink(file));
      setStep('tell');
    } catch {
      setError('This photo couldn\'t be opened here (HEIC?). Try a JPEG or PNG.');
    }
  };

  const make = async (e) => {
    e?.preventDefault();
    setStep('making');
    setError('');
    try {
      const r = await fetch('/api/loop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: garment, story: story.trim() }),
      });
      const json = await r.json().catch(() => ({}));
      if (!r.ok || !json.image) throw new Error(json.error || 'Something went wrong.');
      setLamp(json.image);
      setStep('done');
    } catch (err) {
      setError(err.message);
      setStep('error');
    }
  };

  const save = async () => {
    const a = document.createElement('a');
    a.href = await cardPng(lamp);
    a.download = 'pool-loop-lamp.png';
    a.click();
  };

  const restart = () => {
    setGarment(null); setStory(''); setLamp(null); setError('');
    setStep('pick');
  };

  return (
    <>
      <Page $dark={step === 'making'}>
        <Box aria-hidden="true" $hide={step === 'making'} />
        <Header />

        {step === 'pick' && (
          <>
            <Lead>
              <h1 ref={headingRef} tabIndex={-1}>Bring something you threw away.</h1>
              <p>A photo of one garment, laid flat. Pool will sew it into a lamp.</p>
            </Lead>
            <Drop
              $over={over}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); takeFile(e.dataTransfer.files[0]); }}
            >
              <input type="file" accept="image/*" onChange={(e) => takeFile(e.target.files[0])} />
              <span>Drop a photo here<br />or choose one</span>
            </Drop>
            {error && <ErrorText role="alert">{error}</ErrorText>}
          </>
        )}

        {step === 'tell' && (
          <>
            <Polaroid $w="min(14rem, 60vw)">
              <img src={garment} alt="Your garment" />
            </Polaroid>
            <Form onSubmit={make}>
              <h1 ref={headingRef} tabIndex={-1} style={{ margin: 0, fontSize: '1.5rem', fontWeight: 500, textAlign: 'center' }}>
                Tell its story.
              </h1>
              <label>
                <span className="label">Where it came from, who wore it, why it was put away (optional)</span>
                <textarea
                  rows={1}
                  maxLength={300}
                  // placeholder="I wore it every summer until…"
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                />
              </label>
              <Actions>
                <Plain type="button" onClick={restart}>Another photo</Plain>
                <Primary type="submit">Sew it into a lamp</Primary>
              </Actions>
            </Form>
          </>
        )}

        {step === 'making' && (
          <>
            <Sewing>
              <svg aria-hidden="true"><rect /></svg>
              <Polaroid $w="min(14rem, 60vw)">
                <img src={garment} alt="" />
              </Polaroid>
            </Sewing>
            <h1 ref={headingRef} tabIndex={-1} style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
              Making your lamp
            </h1>
            <Status role="status">{MAKING_WORDS[word]}...</Status>
          </>
        )}

        {step === 'done' && (
          <Result>
            <Polaroid className="lamp" $w="min(24rem, 84vw)">
              <img src={lamp} alt="Your lamp, sewn from your garment, lit" />
            </Polaroid>
            <Story>
              <h2 ref={headingRef} tabIndex={-1}>It came back on.</h2>
              <dl>
                <dt>Made from</dt>
                <dd className="from">
                  <Polaroid $w="4.5rem"><img src={garment} alt="Your garment" /></Polaroid>
                  Your garment
                </dd>
              </dl>
              {story.trim() && <blockquote>{story.trim()}</blockquote>}
              <Actions style={{ justifyContent: 'flex-start' }}>
                <Primary type="button" onClick={save}>Save the card</Primary>
                <Plain type="button" onClick={restart}>Make another</Plain>
              </Actions>
            </Story>
          </Result>
        )}

        {step === 'error' && (
          <>
            <Polaroid $w="min(14rem, 60vw)">
              <img src={garment} alt="Your garment" />
            </Polaroid>
            <h1 ref={headingRef} tabIndex={-1} style={{ margin: 0, fontSize: '1.5rem', fontWeight: 500 }}>
              The light didn't come on.
            </h1>
            <ErrorText role="alert">{error}</ErrorText>
            <Actions>
              <Plain type="button" onClick={() => setStep('tell')}>Change the story</Plain>
              <Primary type="button" onClick={make}>Try again</Primary>
            </Actions>
          </>
        )}
      </Page>
    </>
  );
}

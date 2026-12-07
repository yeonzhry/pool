import { useEffect, useRef, useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import Header from '../components/Header.jsx';
import SrOnly from '../components/SrOnly.jsx';
import { playSew, playUnsew } from '../lib/sounds.js';
import { mobile, reducedMotion, hoverable } from '../styles/GlobalStyle.js';

const SNAP_DISTANCE = 3.75; // rem: how close a drop has to be to count as "sewn"
// size of the button while it is being dragged (smaller on phones, where the lamp is smaller)
const dragSize = () => (window.matchMedia('(max-width: 40rem)').matches ? '2.75rem' : '4rem');

// Touch screens (no hover): no flashlight following the finger and no dragging.
// Drag a finger across the dark (or tap) to move the light; tap the button and it flies back onto the lamp.
const isTouch = () => window.matchMedia('(hover: none)').matches;

// rem → px, for comparing with pointer positions
const rem = (n) => n * parseFloat(getComputedStyle(document.documentElement).fontSize);

const LABEL_OFF = 'Red button. Drag it back onto the lamp, or press to sew it on';
const LABEL_ON = 'The red button, sewn back on. Press to take it off and switch the lamp off';

/* ---------- Styles ----------
   States come in as transient props: $on (lamp on), $dragging. */

const Stage = styled.main`
  position: relative;
  height: 100vh;
  height: 100svh;   /* exactly one screen; the footer is below */
  min-height: 37.5rem;
  overflow: hidden;
  background: ${(p) => (p.$on ? 'var(--bg)' : 'var(--navy)')};
  transition: background-color 1.4s ease;
  @media (hover: none) {
    transition: background-color 1.4s ease, --lx .8s var(--ease-out), --ly .8s var(--ease-out);
  }
  --lamp-h: clamp(18.75rem, 45vh, 32.5rem);
  ${mobile} { --lamp-h: clamp(11rem, 30vh, 15rem); --light-r: 6.5rem; }   /* smaller lamp, smaller flashlight */
  /* dark: a finger drags the flashlight around (no scrolling); lit: a vertical swipe
     scrolls down to the footer */
  touch-action: ${(p) => (p.$on ? 'pan-y' : 'none')};
  /* while a finger drags the light it follows at once (no glide) */
  &[data-follow] { transition: background-color 1.4s ease; }
  user-select: none;
  -webkit-user-select: none;

  /* Header while the room is dark: lime text, no box behind the logo */
  ${(p) => !p.$on && css`
    --header-ink: var(--lime);
    --logo-bg: transparent;
  `}
`;

/* Darkness with a flashlight hole: --lx/--ly are set from the pointer */
const Dark = styled.div`
  position: absolute;
  z-index: 4;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(
    circle var(--light-r, 10.625rem) at var(--lx, 50%) var(--ly, 48%),
    rgba(2, 10, 22, 0) 0%,
    rgba(2, 10, 22, .15) 45%,
    rgba(2, 10, 22, .95) 100%
  );
  opacity: ${(p) => (p.$on ? 0 : 1)};
  transition: opacity 1.2s ease;
`;

/* Warm light behind the lamp when it is on */
const Glow = styled.div`
  position: absolute;
  left: 50%; top: 50%;
  width: 56.25rem; height: 56.25rem;
  margin: -28.125rem 0 0 -28.125rem;
  border-radius: 50%;
  background: radial-gradient(circle,
    rgba(255, 252, 225, .9) 0%,
    rgba(255, 250, 200, .45) 26%,
    rgba(241, 241, 179, 0) 58%);
  opacity: ${(p) => (p.$on ? 1 : 0)};
  transition: opacity 1.4s ease;
  pointer-events: none;
`;

/* Lamp: 1240 × 1418 image, about 45% of the screen height */
const Lamp = styled.div`
  position: absolute;
  left: 50%; top: 50%;
  height: var(--lamp-h);
  aspect-ratio: 1240 / 1418;
  transform: translate(-50%, -50%);
  pointer-events: none;
`;

const LampImg = styled.img`
  position: absolute;
  inset: 0;
  width: 100%; height: 100%;
  object-fit: contain;
`;

/* The lit photo fades in over the unlit one */
const LampOn = styled(LampImg)`
  opacity: ${(p) => (p.$on ? 1 : 0)};
  transition: opacity 1.4s ease;
`;

const ring = keyframes`
  from { outline-offset: .25rem; }
  to   { outline-offset: .625rem; }
`;

/* The empty spot on the shade, as % of the lamp image. Its size = the real button's size. */
const Target = styled.span`
  position: absolute;
  left: 44.8%; top: 21.9%;
  width: 6.4%;               /* of the lamp width */
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  border-radius: 50%;

  ${(p) => p.$dragging && css`
    outline: .09375rem dashed var(--lime);
    outline-offset: .375rem;
    animation: ${ring} 1.1s ease-in-out infinite alternate;
    ${reducedMotion} { animation: none; }
  `}
`;

const bob = keyframes`
  0%, 100% { transform: translateY(0) rotate(-8deg); }
  50%      { transform: translateY(-.3125rem) rotate(6deg); }
`;

/* The loose button. Home spot: on the floor just right of the lamp's base. */
const Loose = styled.button`
  position: absolute;
  z-index: 3;
  left: calc(50% + var(--lamp-h) * .43 + 2.5rem);
  top: calc(50% + var(--lamp-h) * .44);
  width: 3.75rem; height: 3.75rem;
  transform: translate(-50%, -50%);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: grab;
  touch-action: none;
  filter: drop-shadow(0 .5rem .625rem rgba(0, 0, 0, .35));
  transition:
    left .7s var(--ease-out),
    top .7s var(--ease-out),
    width .6s ease,
    height .6s ease,
    filter .6s ease;

  /* Narrow screens: smaller, and no room beside the lamp, so it lies just below it, to the right */
  ${mobile} {
    width: 2.25rem; height: 2.25rem;
    left: calc(50% + var(--lamp-h) * .28);
    top: calc(50% + var(--lamp-h) * .62);
  }

  ${(p) => p.$on && css`
    cursor: pointer;
    filter: drop-shadow(0 .0625rem .125rem rgba(0, 0, 0, .35));
  `}
  ${(p) => p.$dragging && css`
    transition: none;
    cursor: grabbing;
    filter: drop-shadow(0 .875rem .75rem rgba(0, 0, 0, .35));
  `}
`;

/* Gently bobs while it waits on the floor */
const LooseInner = styled.span`
  position: absolute;
  inset: 0;
  animation: ${(p) => (p.$still ? 'none' : css`${bob} 2.6s ease-in-out infinite`)};
  ${reducedMotion} { animation: none; }
`;

const BtnImg = styled.img`
  position: absolute;
  inset: 0;
  width: 100%; height: 100%;
  pointer-events: none;
`;

/* Lit version (with thread) fades in once sewn */
const BtnOn = styled(BtnImg)`
  opacity: ${(p) => (p.$on ? 1 : 0)};
  transition: opacity 1s ease .3s;
`;

const Hint = styled.p`
  position: absolute;
  z-index: 5;
  left: 0; right: 0; bottom: 2.5rem;
  margin: 0;
  text-align: center;
  font-size: .875rem;
  color: var(--lime);
  opacity: ${(p) => (p.$on ? 0 : 0.6)};
  pointer-events: none;
  transition: opacity .6s ease;

  .touch { display: none; }
  @media (hover: none) {
    .mouse { display: none; }
    .touch { display: inline; }
  }
  ${mobile} { bottom: 2.5rem; padding: 0 1.5rem; font-size: .8125rem; line-height: 1.7; }
`;

/* Tiny corner text once the light is on */
const Corner = styled.div`
  position: absolute;
  z-index: 5;
  bottom: 1.75rem;
  ${(p) => (p.$right ? 'right: 2rem; text-align: right;' : 'left: 2rem;')}
  font-size: .6875rem;
  font-weight: 500;
  letter-spacing: .12em;
  text-transform: uppercase;
  line-height: 1.7;
  color: var(--navy);
  opacity: ${(p) => (p.$on ? 1 : 0)};
  visibility: ${(p) => (p.$on ? 'visible' : 'hidden')};
  transition: opacity .8s ease ${(p) => (p.$on ? '1.6s' : '0s')}, visibility .8s;

  p { margin: 0; }
  ${mobile} {
    bottom: 1rem;
    max-width: 48%;
    ${(p) => (p.$right ? 'right: 1rem;' : 'left: 1rem;')}
  }
`;

const Switch = styled.button`
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  color: inherit;
  cursor: pointer;

  ${hoverable} { &:hover { opacity: .6; } }
  &:focus-visible { outline: .125rem solid var(--navy); outline-offset: .25rem; }
`;

/* ---------- Once it's on: two lines either side of the lamp, one after the other ---------- */

const Say = styled.p`
  position: absolute;
  z-index: 2;
  top: 50%;
  ${(p) => (p.$right ? 'left: 80%;' : 'left: 20%;')}
  margin: 0;
  white-space: nowrap;
  text-align: center;
  font-size: clamp(1.5rem, 2.9vw, 3rem);
  font-weight: 600;
  line-height: 1.4;
  color: var(--rust);
  pointer-events: none;
  transform: translate(-50%, -50%) translateY(${(p) => (p.$on ? 0 : '1rem')});
  opacity: ${(p) => (p.$on ? 1 : 0)};
  transition:
    opacity .9s ease ${(p) => (p.$on ? (p.$right ? '2.8s' : '1.2s') : '0s')},
    transform .9s var(--ease-out) ${(p) => (p.$on ? (p.$right ? '2.8s' : '1.2s') : '0s')};

  /* Narrow screens: one above the lamp, one below */
  ${mobile} {
    left: 50%;
    top: ${(p) => (p.$right ? '84%' : '18%')};
    width: 80vw;
    white-space: normal;
    font-size: 1.375rem;
    br { display: none; }
  }
`;

function useClock() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Seoul',
  }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return t;
}

// Main: the room is dark, the pointer is a flashlight.
// Find the button that fell off and put it back where it was → the lamp turns on.
export default function Main() {
  const [isOn, setIsOn] = useState(false);
  const [dragging, setDragging] = useState(false);
  // Inline position of the loose button. null = its home spot from CSS.
  const [pos, setPos] = useState(null); // { x, y, size? }
  const clock = useClock();

  const stageRef = useRef(null);
  const targetRef = useRef(null);
  const looseRef = useRef(null);
  const drag = useRef({ moved: false, startX: 0, startY: 0, justSewn: false });

  // Pointer position relative to the stage
  const local = (e) => {
    const r = stageRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  // Centre and size of the empty spot on the lamp, relative to the stage
  const targetBox = () => {
    const s = stageRef.current.getBoundingClientRect();
    const t = targetRef.current.getBoundingClientRect();
    return { x: t.left - s.left + t.width / 2, y: t.top - s.top + t.height / 2, size: t.width };
  };

  const sew = () => {
    playSew();
    setPos(targetBox());
    setIsOn(true);
  };

  const unsew = () => {
    playUnsew();
    setIsOn(false);
    setPos(null);
  };

  // Flashlight: written straight to CSS variables so it doesn't re-render on every move
  const setFlashlight = (x, y) => {
    stageRef.current.style.setProperty('--lx', `${x}px`);
    stageRef.current.style.setProperty('--ly', `${y}px`);
  };

  // Touch: a finger on the dark (not on the button) drags the light along with it
  const follow = useRef(false);
  const onStageDown = (e) => {
    if (isOn || !isTouch() || e.target.closest('button, a')) return;
    follow.current = true;
  };
  const onStageUp = () => {
    follow.current = false;
    stageRef.current?.removeAttribute('data-follow');
  };

  const onStageMove = (e) => {
    if (e.pointerType !== 'mouse' && isTouch()) {
      if (!follow.current || isOn) return;
      stageRef.current.setAttribute('data-follow', '');
      const p = local(e);
      setFlashlight(p.x, p.y);
      return;
    }
    const p = local(e);
    if (!isOn) setFlashlight(p.x, p.y);
    if (!dragging) return;
    const d = drag.current;
    if (Math.abs(e.clientX - d.startX) + Math.abs(e.clientY - d.startY) > 6) d.moved = true;
    setPos({ x: p.x, y: p.y, size: dragSize() });
  };

  // Touch: a tap in the dark moves the light there
  const onStageTap = (e) => {
    if (isOn || !isTouch()) return;
    const p = local(e);
    setFlashlight(p.x, p.y);
  };

  const onButtonDown = (e) => {
    // A new press: forget flags left over from the last drag (its click may never have fired)
    drag.current.justSewn = false;
    drag.current.moved = false;
    if (isOn) return; // when sewn, a press takes it off (onClick)
    if (isTouch()) return; // touch: no dragging, a tap sews it on (onClick)
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = local(e);
    drag.current = { moved: false, startX: e.clientX, startY: e.clientY, justSewn: false };
    setDragging(true);
    setPos({ x: p.x, y: p.y, size: dragSize() });
  };

  const onButtonUp = (e) => {
    if (!dragging) return;
    setDragging(false);
    const d = drag.current;
    if (!d.moved) { setPos(null); return; } // a plain press is handled by onClick
    const p = local(e);
    const t = targetBox();
    if (Math.hypot(p.x - t.x, p.y - t.y) < rem(SNAP_DISTANCE)) {
      d.justSewn = true;
      sew();
    } else {
      setPos(null);
    }
  };

  // Click / Enter / Space
  const onButtonClick = () => {
    const d = drag.current;
    if (d.justSewn) { d.justSewn = false; return; }
    if (d.moved) { d.moved = false; return; }
    if (isOn) unsew();
    else sew();
  };

  // Keep the sewn button on its spot when the window changes size
  useEffect(() => {
    if (!isOn) return undefined;
    const onResize = () => setPos(targetBox());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [isOn]);

  const looseStyle = pos
    ? { left: pos.x, top: pos.y, ...(pos.size ? { width: pos.size, height: pos.size } : {}) }
    : undefined;

  return (
    <Stage ref={stageRef} $on={isOn} onPointerDown={onStageDown} onPointerMove={onStageMove} onPointerUp={onStageUp} onPointerCancel={onStageUp} onClick={onStageTap}>
      <Dark $on={isOn} aria-hidden="true" />

      <Header />

      <SrOnly as="h1">
        pool — 001 Buttons Lamp, made from a denim shirt thrown away for missing buttons
      </SrOnly>

      <Glow $on={isOn} aria-hidden="true" />

      <Lamp>
        <LampImg
          src="/img/lamp-001-off.webp"
          alt="Buttons Lamp, made from a denim shirt. One red button is missing from the shade."
          draggable="false"
        />
        <LampOn $on={isOn} src="/img/lamp-001-on.webp" alt="" draggable="false" />
        <Target ref={targetRef} $dragging={dragging} aria-hidden="true" />
      </Lamp>

      <Loose
        type="button"
        ref={looseRef}
        $on={isOn}
        $dragging={dragging}
        style={looseStyle}
        aria-label={isOn ? LABEL_ON : LABEL_OFF}
        onPointerDown={onButtonDown}
        onPointerUp={onButtonUp}
        onPointerCancel={onButtonUp}
        onClick={onButtonClick}
      >
        <LooseInner $still={isOn || dragging}>
          <BtnImg src="/img/button-off.webp" alt="" draggable="false" />
          <BtnOn $on={isOn} src="/img/button-on.webp" alt="" draggable="false" />
        </LooseInner>
      </Loose>

      <Hint $on={isOn}>
        <span className="mouse">Something fell off this lamp. Look around.</span>
        <span className="touch">Something fell off this lamp.
          <br/>Drag across the dark to look around.</span>
      </Hint>

      <Say $on={isOn} aria-hidden={!isOn}>Who decided <br />it's useless?</Say>
      <Say $on={isOn} $right aria-hidden={!isOn}>What was thrown <br />away comes back on</Say>

      {/* <Corner $on={isOn} aria-hidden={!isOn}>
        <p>What was thrown away comes back on</p>
        <p>Seoul (KR) {clock}</p>
      </Corner>
      <Corner $on={isOn} $right aria-hidden={!isOn}>
        <p>
          <Switch type="button" tabIndex={isOn ? undefined : -1} onClick={unsew}>
            Lights off
          </Switch>
        </p>
      </Corner> */}
    </Stage>
  );
}

import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { mobile } from '../styles/GlobalStyle.js';

// The way the button came back, left behind as dots.
// `path` is the route the visitor dragged the button along (points as fractions
// of the stage, so it survives a resize). Once the lamp is on, the route is
// re-traced from where the button lay to the lamp, one dot per frame, like stop motion.

// Sampled from the reference poster (the colours that read on lime)
const BLUE = ['#1AA398'];
const BLACK = ['#1C1C1C', '#1D2143'];
const GREY = '#9A9A9A';
const TAUPE = '#A9DA3E';
const SALMON = '#B91E5C';
const COLORS = [
  BLUE[0], BLACK[0], SALMON, GREY, BLACK[1], TAUPE, BLACK[0],
  BLUE[0], SALMON, BLACK[1], GREY,, BLACK[0], TAUPE, BLACK[1],
];

const STEP_SECONDS = 0.125; // one frame at 8 fps
const START_SECONDS = 1;    // wait for the light to come up first
const MAX_DOTS = 40;

// Sits under the lamp: dots that pass behind it are hidden
const Layer = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
`;

// No easing: a dot is either down or not, like a stop-motion frame
const Dot = styled.span`
  position: absolute;
  width: 1.2rem; height: 1.2rem;
  margin: -.5rem 0 0 -.5rem;
  border-radius: 50%;
  opacity: ${(p) => (p.$down ? 1 : 0)};

  ${mobile} { scale: .7; }
`;

const remPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize);

// Evenly spaced points along a polyline (px), first point included
function resample(points, spacing) {
  const out = [points[0]];
  let carry = 0;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    let d = spacing - carry;
    while (d <= len) {
      out.push({ x: a.x + ((b.x - a.x) * d) / len, y: a.y + ((b.y - a.y) * d) / len });
      d += spacing;
    }
    carry = (carry + len) % spacing;
  }
  return out;
}

const pathLength = (pts) =>
  pts.reduce((sum, p, i) => (i ? sum + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0);

export default function TrailDots({ on, path }) {
  const boxRef = useRef(null);
  const [dots, setDots] = useState([]);   // [{ x, y }] in px
  const [shown, setShown] = useState(0);  // how many are down so far

  // Turn the route into dot positions; again on resize
  useEffect(() => {
    if (!path || path.length < 2) { setDots([]); return undefined; }
    const layout = () => {
      const w = boxRef.current.clientWidth;
      const h = boxRef.current.clientHeight;
      const pts = path.map((p) => ({ x: p.x * w, y: p.y * h }));
      const len = pathLength(pts);
      const r = remPx();
      // About 3.5rem apart, closer on a short route so there are still a few dots
      const spacing = Math.max(len / MAX_DOTS, Math.min(r * 3.5, len / 6), r * 1.25);
      const end = pts[pts.length - 1];
      // Leave the last stretch clear: that's where the button now sits on the lamp
      setDots(resample(pts, spacing).filter((p) => Math.hypot(p.x - end.x, p.y - end.y) > r * 2.5));
    };
    layout();
    window.addEventListener('resize', layout);
    return () => window.removeEventListener('resize', layout);
  }, [path]);

  // Lamp on → dot them one by one. Lamp off → clear them.
  useEffect(() => {
    if (!on || !dots.length) { setShown(0); return undefined; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(dots.length); return undefined; }
    let n = 0;
    let tick;
    const start = setTimeout(() => {
      tick = setInterval(() => {
        n += 1;
        setShown(n);
        if (n >= dots.length) clearInterval(tick);
      }, STEP_SECONDS * 1000);
    }, START_SECONDS * 1000);
    return () => { clearTimeout(start); clearInterval(tick); };
  }, [on, dots.length]);

  return (
    <Layer ref={boxRef} aria-hidden="true">
      {dots.map((p, i) => (
        <Dot
          key={i}
          $down={i < shown}
          style={{ left: p.x, top: p.y, background: COLORS[i % COLORS.length] }}
        />
      ))}
    </Layer>
  );
}

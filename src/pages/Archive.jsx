import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import Header from '../components/Header.jsx';
import { PIECES, photo } from '../data/archive.js';
import { goToPiece } from '../lib/pieceTransition.js';
import { mobile, hoverable } from '../styles/GlobalStyle.js';

// Archive: small polaroids of the 8 photos (each piece's garment and lamp) scattered
// round a navy "Archive" label in the middle of an empty page. They hold still; the
// pointer shifts them a little by depth. Click one: the piece's two photos grow into their
// places on /archive/:id (src/lib/pieceTransition.js).

// Hand-placed, all the same size. x / y: where the photo's centre sits, % of the page
// (m: on mobile) · d: depth 0–1, how much it follows the pointer.
const PLACES = {
  '1-1': { x: 13, y: 24, d: 0.5, m: { x: 22, y: 20 } },
  '1-2': { x: 30, y: 66, d: 1, m: { x: 74, y: 27 } },
  '2-1': { x: 44, y: 27, d: 0.35, m: { x: 36, y: 37 } },
  '2-2': { x: 16, y: 84, d: 0.7, m: { x: 78, y: 63 } },
  '3-1': { x: 67, y: 40, d: 0.6, m: { x: 20, y: 63 } },
  '3-2': { x: 58, y: 74, d: 0.85, m: { x: 58, y: 80 } },
  '4-1': { x: 87, y: 58, d: 0.45, m: { x: 26, y: 86 } },
  '4-2': { x: 79, y: 19, d: 0.75, m: { x: 82, y: 42 } },
};

// The photos come in only on the first visit; coming back, they are already there
// (and two of them are flying home from the detail page)
let firstVisit = true;

const PHOTOS = PIECES.flatMap((piece) => [1, 2].map((n) => ({ piece, n })));

const Room = styled.main`
  position: relative;
  height: 100vh;
  height: 100svh;
  min-height: 34rem;
  overflow: hidden;
  background: var(--bg);
  color: var(--navy);
  --mx: 0;   /* pointer, -1…1 from the middle; set from JS */
  --my: 0;
`;

/* The label in the middle */
const Title = styled.h1`
  position: absolute;
  left: 50%; top: 50%;
  transform: translate(-50%, -50%);
  margin: 0;
  padding: .375rem 1rem .5rem;
  background: var(--navy);
  color: var(--lime);
  font-size: clamp(1.5rem, 2.4vw, 2.25rem);
  font-weight: 600;
  line-height: 1.1;
`;

const appear = keyframes`
  from { opacity: 0; transform: scale(.8); }
`;

/* Its place (centred on x / y), shifted by the pointer according to depth */
const Spot = styled.div`
  position: absolute;
  left: ${(p) => p.$p.x}%;
  top: ${(p) => p.$p.y}%;
  width: clamp(5rem, 7vw, 7.5rem);
  margin: calc(clamp(5rem, 7vw, 7.5rem) * -.52) 0 0 calc(clamp(5rem, 7vw, 7.5rem) / -2);
  transform: translate(
    calc(var(--mx) * ${(p) => p.$p.d * -1.25}rem),
    calc(var(--my) * ${(p) => p.$p.d * -.75}rem)
  );
  transition: transform .9s var(--ease-out);

  ${mobile} {
    left: ${(p) => p.$p.m.x}%;
    top: ${(p) => p.$p.m.y}%;
    width: 5.5rem;
    margin: -2.86rem 0 0 -2.75rem;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) { transform: none; }
`;

/* Pops in on the first visit */
const Enter = styled.div`
  animation: ${(p) => (p.$enter ? appear : 'none')} .6s var(--ease-out) ${(p) => 200 + p.$i * 70}ms both;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const PhotoLink = styled(Link)`
  position: relative;
  display: block;
  color: var(--navy);
  text-decoration: none;
  transition: transform .45s var(--ease-out);

  img { display: block; width: 100%; height: auto; }

  &:focus-visible { transform: scale(1.1); opacity: 1; }
  ${hoverable} { &:hover { transform: scale(1.1); opacity: 1; } }
  &:focus-visible { outline: .125rem solid var(--navy); outline-offset: .375rem; }
`;

/* Name under the photo on hover / focus */
const Caption = styled.span`
  position: absolute;
  left: 0; right: 0; top: 100%;
  padding-top: .625rem;
  text-align: center;
  font-size: .75rem;
  white-space: nowrap;
  opacity: 0;
  transform: translateY(-.25rem);
  transition: opacity .3s ease, transform .3s ease;

  ${PhotoLink}:focus-visible & { opacity: 1; transform: none; }
  ${hoverable} { ${PhotoLink}:hover & { opacity: 1; transform: none; } }
  ${mobile} { display: none; }
`;

export default function Archive() {
  const navigate = useNavigate();
  const roomRef = useRef(null);
  const enter = useRef(firstVisit).current;
  useEffect(() => { firstVisit = false; }, []);

  // Pointer → --mx / --my (written to CSS, no re-render)
  const onMove = (e) => {
    const r = roomRef.current.getBoundingClientRect();
    roomRef.current.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 2 - 1);
    roomRef.current.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 2 - 1);
  };

  // Click → fly into the detail page (cmd / ctrl / shift-click: a plain link)
  const open = (e, piece) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    goToPiece(navigate, `/archive/${piece.id}`, piece.id);
  };

  return (
    <Room ref={roomRef} onPointerMove={onMove}>
      <Header />
      <Title>Archive</Title>

      {PHOTOS.map(({ piece, n }, i) => {
        const place = PLACES[`${piece.id}-${n}`];
        const what = n === 1 ? piece.garment : piece.name;
        return (
          <Spot key={`${piece.id}-${n}`} $p={place}>
            <Enter $i={i} $enter={enter}>
              <PhotoLink
                to={`/archive/${piece.id}`}
                aria-label={`${piece.no} ${piece.name}: ${n === 1 ? `the ${piece.garment.toLowerCase()} it was made from` : 'the lamp'}`}
                onClick={(e) => open(e, piece)}
              >
                <img src={photo(piece.id, n)} alt="" draggable="false" data-vt={`${piece.id}-${n}`} />
                <Caption aria-hidden="true">{piece.no} / {what}</Caption>
              </PhotoLink>
            </Enter>
          </Spot>
        );
      })}
    </Room>
  );
}

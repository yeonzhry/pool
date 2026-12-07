import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import Header from '../components/Header.jsx';
import FilmControls, { useFilm } from '../components/FilmControls.jsx';
import { PIECES, photo } from '../data/archive.js';
import { goToPiece } from '../lib/pieceTransition.js';
import { mobile, stitch } from '../styles/GlobalStyle.js';

// One piece. First screen: the garment that was thrown away → the lamp it became.
// Scroll down: its short film rises in and plays while it's on screen.
// Films: public/video/{id}.mp4 (H.264, 720 × 1280) with a poster {id}.webp.

const video = (id) => `/video/${id}.mp4`;
const poster = (id) => `/video/${id}.webp`;

const Page = styled.main`
  background: var(--bg);
  color: var(--navy);
`;

/* First screen: the pair, name, and a nudge to scroll */
const Hero = styled.section`
  position: relative;
  min-height: 100vh;
  padding: 8rem 2.5rem 6rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.5rem;

  ${mobile} { padding: 8rem 1rem 5rem; gap: 2rem; }
`;

const Pair = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;

  figure { margin: 0; width: clamp(14rem, 26vw, 24rem); }
  figure:first-child { transform: rotate(-3deg); }
  figure:last-child { transform: rotate(2deg); }
  img { width: 100%; height: auto; }

  ${mobile} {
    flex-direction: column;
    gap: 1rem;
    figure { width: min(16rem, 80vw); }
  }
`;

const Arrow = styled.span`
  font-size: 1.0625rem;
  ${mobile} { transform: rotate(90deg); }
`;

const ScrollCue = styled.p`
  position: absolute;
  left: 0; right: 0; bottom: 2rem;
  margin: 0;
  text-align: center;
  font-size: .6875rem;
  letter-spacing: .12em;
  text-transform: uppercase;
  opacity: .6;
`;

/* Second screen: the film, rising in when it scrolls into view */
const FilmSection = styled.section`
  min-height: 100vh;
  padding: 4rem 1rem 3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3rem;
`;

const Film = styled.figure`
  margin: 0;
  width: min(22rem, 80vw, calc((100vh - 10rem) * 9 / 16));
  opacity: ${(p) => (p.$shown ? 1 : 0)};
  transform: ${(p) => (p.$shown ? 'none' : 'translateY(4rem) scale(.96)')};
  transition: opacity 1s ease, transform 1.2s var(--ease-out);

  video {
    display: block;
    width: 100%;
    aspect-ratio: 9 / 16;
    object-fit: cover;
    background: var(--navy);
  }

  @media (prefers-reduced-motion: reduce) { transition: none; transform: none; opacity: 1; }
`;

const Info = styled.div`
  text-align: center;
  font-size: 1.0625rem;
  line-height: 1.4;

  h1 { margin: 0; font-size: inherit; font-weight: 400; }
  p { margin: 0; }

  /* Why it was thrown away: the reason in rust, on a running stitch (as on About) */
  .reason { margin-top: .75rem; font-size: .9375rem; }
  .reason span {
    color: var(--rust);
    ${stitch('1em')}   /* inline: its box is the font's 1em, baseline at .8em */
  }
`;

const Nav = styled.nav`
  display: flex;
  gap: 2rem;
  font-size: .875rem;

  a { color: var(--navy); text-decoration: none; }
`;

// Rises in when scrolled to; plays (sound on, see FilmControls) and loops while on screen, pauses when it leaves.
// Pause / play and sound under it. Once paused by hand it stays paused when scrolled back to.
// With reduced motion it doesn't start by itself.
function Short({ piece }) {
  const film = useFilm();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const v = film.ref.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShown(true);
        if (!still && !film.userPaused.current) film.start();
      } else {
        v.pause();
      }
    }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <Film $shown={shown}>
      <video
        ref={film.ref}
        src={video(piece.id)}
        poster={poster(piece.id)}
        loop
        playsInline
        preload="metadata"
        aria-label={`Short film: the ${piece.garment.toLowerCase()} becoming the ${piece.name}`}
        {...film.events}
      />
      <FilmControls film={film} />
    </Film>
  );
}

export default function ArchiveDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  // prev / next are pressed at the bottom: start the next piece at its top
  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  const i = PIECES.findIndex((p) => p.id === id);
  if (i < 0) return <Navigate to="/archive" replace />;

  const piece = PIECES[i];
  // Back to the archive: the two photos fly back to their spots in the room
  const backToArchive = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    goToPiece(navigate, '/archive', piece.id);
  };
  const prev = PIECES[(i - 1 + PIECES.length) % PIECES.length];
  const next = PIECES[(i + 1) % PIECES.length];

  return (
    <>
      <Header />
      <Page>
        <Hero>
          <Pair>
            <figure>
              <img src={photo(piece.id, 1)} alt={piece.garment} data-vt={`${piece.id}-1`} />
            </figure>
            <Arrow aria-hidden="true">→</Arrow>
            <figure>
              <img src={photo(piece.id, 2)} alt={`${piece.name}, lit, made from the ${piece.garment.toLowerCase()}`} data-vt={`${piece.id}-2`} />
            </figure>
          </Pair>

          <Info>
            <h1>{piece.no} / {piece.name}</h1>
            <p>{piece.garment}</p>
            <p className="reason">Thrown away for <span>{piece.reason}</span></p>
          </Info>

          {/* <ScrollCue aria-hidden="true">Scroll ↓ film</ScrollCue> */}
        </Hero>

        <FilmSection>
          {/* key: a new film per piece, so it starts hidden and from the top */}
          <Short key={piece.id} piece={piece} />

          <Nav aria-label="Archive">
            <Link to={`/archive/${prev.id}`}>← {prev.no}</Link>
            <Link to="/archive" onClick={backToArchive}>Archive</Link>
            <Link to={`/archive/${next.id}`}>{next.no} →</Link>
          </Nav>
        </FilmSection>
      </Page>
    </>
  );
}

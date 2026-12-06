import { Link, Navigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import Header from '../components/Header.jsx';
import { LAMPS, won } from '../data/shop.js';
import { photo } from '../data/archive.js';
import { mobile } from '../styles/GlobalStyle.js';

// Shop detail, for the lamps that are in the archive (001–004):
// the lamp large, its name and price, and the garment it was made from.

const Page = styled.main`
  min-height: 100vh;
  padding: 9rem 6vw 5rem;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: 5vw;
  align-items: center;
  max-width: 80rem;
  margin: 0 auto;
  background: var(--bg);
  color: var(--navy);

  ${mobile} {
    grid-template-columns: 1fr;
    padding: 8rem 2rem 3rem;
    gap: 2rem;
  }
`;

const Lamp = styled.img`
  width: 100%;
  max-width: 34rem;
  height: auto;
  justify-self: end;

  ${mobile} { justify-self: center; }
`;

const Info = styled.div`
  font-size: 1.0625rem;
  line-height: 1.5;

  h1 { margin: 0; font-size: inherit; font-weight: 400; }
  p { margin: 0; }
  .price { margin-top: .25rem; opacity: .6; }
`;

/* Looks like a real buy button, but does nothing (no checkout: it's a class project) */
const Buy = styled.button`
  display: block;
  margin-top: 1.75rem;
  padding: .875rem 2.5rem;
  border: 0;
  background: var(--navy);
  color: var(--lime);
  font: inherit;
  font-weight: 600;
  font-size: 1rem;
  cursor: default;

  &:disabled { opacity: 1; color: var(--lime); }
`;

const From = styled.figure`
  margin: 3rem 0 0;
  width: min(13rem, 50%);

  img { width: 100%; height: auto; }
  figcaption { margin-top: .75rem; font-size: .875rem; white-space: nowrap; }
`;

const Nav = styled.nav`
  display: flex;
  gap: 2rem;
  margin-top: 3rem;
  font-size: .875rem;

  a { color: var(--navy); text-decoration: none; }
`;

export default function ShopDetail() {
  const { no } = useParams();
  const lamp = LAMPS.find((l) => l.no === no && l.piece);
  if (!lamp) return <Navigate to="/shop" replace />;
  const { piece } = lamp;

  return (
    <>
      <Header />
      <Page>
        <Lamp src={lamp.img} alt={`${lamp.no} ${lamp.name}, lit`} />

        <Info>
          <h1>{lamp.no} / {lamp.name}</h1>
          <p className="price">{won(lamp.price)}</p>
          <Buy type="button" disabled>Buy</Buy>

          <From>
            <img src={photo(piece.id, 1)} alt={piece.garment} />
            <figcaption>Made from a {piece.garment[0].toLowerCase() + piece.garment.slice(1)}</figcaption>
          </From>

          <Nav aria-label="Shop">
            <Link to="/shop">← Shop</Link>
          </Nav>
        </Info>
      </Page>
    </>
  );
}

import { Link } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import Header from '../components/Header.jsx';
import SrOnly from '../components/SrOnly.jsx';
import { LAMPS, won } from '../data/shop.js';
import { mobile, reducedMotion, hoverable } from '../styles/GlobalStyle.js';

// Shop: the lamps as polaroids in a grid, name and price under each.
// Hover: the polaroid floats up and turns a little (same as the archive).
// The archive lamps (001–004) open their shop detail page.

const Page = styled.main`
  min-height: 100vh;
  padding: 12rem 6vw 8rem;
  background: var(--bg);
  color: var(--navy);

  ${mobile} { padding: 8rem 1rem 3rem; }
`;

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 5rem 4vw;
  max-width: 64rem;
  margin: 0 auto;
  padding: 0;
  list-style: none;

  ${mobile} { grid-template-columns: repeat(2, 1fr); gap: 2.5rem 1rem; }
`;

const float = keyframes`
  0%, 100% { transform: translateY(-.75rem) rotate(-1.5deg); }
  50%      { transform: translateY(-1.125rem) rotate(1.5deg); }
`;

const Photo = styled.div`
  transition: transform .4s var(--ease-out);

  img { width: 100%; height: auto; }

  li:focus-within & { animation: ${float} 2.4s ease-in-out infinite; }
  ${hoverable} { li:hover & { animation: ${float} 2.4s ease-in-out infinite; } }
  ${reducedMotion} {
    li:focus-within & { animation: none; transform: translateY(-.75rem); }
    ${hoverable} { li:hover & { animation: none; transform: translateY(-.75rem); } }
  }
`;

const Label = styled.div`
  margin-top: 1rem;
  font-size: .875rem;
  line-height: 1.5;

  p { margin: 0; }
  .meta { opacity: .6; }
`;

/* Archive lamps: the whole card opens the detail page */
const CardLink = styled(Link)`
  display: block;
  color: inherit;
  text-decoration: none;
  &:hover { opacity: 1; }
  &:focus-visible { outline: .125rem solid var(--navy); outline-offset: .5rem; }
`;

export default function Shop() {
  return (
    <>
      <Header />
      <Page>
        <SrOnly as="h1">Shop</SrOnly>
        <Grid>
          {LAMPS.map((lamp) => {
            const card = (
              <>
                <Photo>
                  <img src={lamp.img} alt={`${lamp.no} ${lamp.name}, lit`} loading="lazy" draggable="false" />
                </Photo>
                <Label>
                  <p>{lamp.no} / {lamp.name}</p>
                  <p className="meta">{won(lamp.price)}</p>
                </Label>
              </>
            );
            return (
              <li key={lamp.no}>
                {lamp.piece ? <CardLink to={`/shop/${lamp.no}`}>{card}</CardLink> : card}
              </li>
            );
          })}
        </Grid>
      </Page>
    </>
  );
}

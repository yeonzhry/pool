import { Link } from 'react-router-dom';
import styled from 'styled-components';
import Logo from './Logo.jsx';
import { mobile, hoverable } from '../styles/GlobalStyle.js';

// A thin navy line at the bottom of every page (mounted in App.jsx): the pool mark and © on the left,
// Instagram and e-mail on the right. One-screen pages fill the screen exactly, so it
// only shows when you scroll down.

const INSTAGRAM_URL = 'https://www.instagram.com/poolhousekr/';   // TODO: the pool Instagram link
const EMAIL = 'yeonzhry@gmail.com';

const Band = styled.footer`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem 2.5rem;
  background: var(--navy);
  color: var(--lime);
  font-size: .8125rem;

  a { color: inherit; text-decoration: none; }
  a:focus-visible { text-decoration: underline; text-underline-offset: .25rem; }
  ${hoverable} { a:hover { text-decoration: underline; text-underline-offset: .25rem; } }
  a[aria-label="pool home"]:hover { opacity: 1; }   /* no hover effect on the logo */

  ${mobile} { padding: 1rem 1.25rem; font-size: .75rem; }
`;

const Left = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

/* The mark, on the navy band itself (no box of its own) */
const FooterLogo = styled(Logo)`
  --logo-bg: transparent;
  width: 4.5rem;
  ${mobile} { width: 3.75rem; }
`;

const Right = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
`;

const Insta = styled.a`
  display: block;
  width: 1.125rem; height: 1.125rem;
  svg { display: block; width: 100%; height: 100%; }
  &:focus-visible { opacity: .7; }
  ${hoverable} { &:hover { opacity: .7; } }
`;

export default function Footer() {
  return (
    <Band>
      <Left>
        <Link to="/" aria-label="pool home"><FooterLogo /></Link>
        <span>© 2026</span>
      </Left>
      <Right>
        <Insta href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="pool on Instagram">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.3" cy="6.7" r=".6" fill="currentColor" stroke="none" />
          </svg>
        </Insta>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </Right>
    </Band>
  );
}

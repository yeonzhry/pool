import { useEffect, useState } from 'react';
import styled, { css } from 'styled-components';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import { mobile, hoverable } from '../styles/GlobalStyle.js';

// Desktop: one centred row, About · Archive · [logo] · Shop · Loop.
// Mobile: logo on the left, a hamburger on the right that opens a full-screen menu.
// Navy text on the page background. A page on a dark background sets --header-ink
// (text / hamburger colour) and --logo-bg (box behind the logo) on an ancestor.

const LINKS = [
  { to: '/about', label: 'About' },
  { to: '/archive', label: 'Archive' },
  { to: '/shop', label: 'Shop' },
  { to: '/loop', label: 'Loop' },
];

const Bar = styled.header`
  position: absolute;
  z-index: 20;   /* above everything on the page, so the open menu covers it all */
  view-transition-name: site-header;   /* stays put while pages change underneath */
  top: 2.75rem; left: 0; right: 0;
  display: flex;
  justify-content: center;

  ${mobile} {
    top: 1.75rem; left: 1rem; right: 1rem;
    justify-content: space-between;
    align-items: center;
  }
`;

/* Three columns: the logo sits in the exact middle, two links either side of it */
const Nav = styled.nav`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  width: 100%;
  font-weight: 600;   /* DX고딕60 */
  font-size: 1.0625rem;

  a {
    color: var(--header-ink, var(--navy));
    text-decoration: none;
    transition: color 1.4s ease;
  }
  a[aria-current="page"] { text-decoration: underline; text-underline-offset: .375rem; }
  /* menu words turn rust on hover (quickly; the slow transition is for the lights on Main) */
  .side a:focus-visible { color: var(--rust); opacity: 1; transition-duration: .2s; }
  ${hoverable} { .side a:hover { color: var(--rust); opacity: 1; transition-duration: .2s; } }

  .side { display: flex; gap: 3.25rem; }
  .left { justify-content: flex-end; }
  .right { justify-content: flex-start; }

  /* On mobile only the logo stays in the row; the rest moves into the menu */
  ${mobile} {
    display: block;
    width: auto;
    .side { display: none; }
  }
`;

const LogoLink = styled(Link)`
  display: block;
  &:hover { opacity: 1; }   /* no hover effect on the logo */
  view-transition-name: pool-logo;   /* the onboarding's big logo flies into this spot */
  margin: 0 4.5rem;

  ${mobile} { margin: 0; }
`;

const HeaderLogo = styled(Logo)`
  width: 8.5rem;

  ${mobile} { width: 6rem; }
`;

/* Three lines → an X when open */
const Burger = styled.button`
  display: none;
  position: relative;
  z-index: 11;   /* stays above the open menu, as its close button */
  width: 2.75rem; height: 2.75rem;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  color: ${(p) => (p.$open ? 'var(--navy)' : 'var(--header-ink, var(--navy))')};

  ${mobile} { display: block; }

  span {
    position: absolute;
    left: .625rem; right: .625rem;
    height: .125rem;
    background: currentColor;
    transition: transform .3s var(--ease-out), opacity .2s ease;
  }
  span:nth-child(1) { top: .875rem; }
  span:nth-child(2) { top: 1.3125rem; }
  span:nth-child(3) { top: 1.75rem; }

  ${(p) => p.$open && css`
    span:nth-child(1) { transform: translateY(.4375rem) rotate(45deg); }
    span:nth-child(2) { opacity: 0; }
    span:nth-child(3) { transform: translateY(-.4375rem) rotate(-45deg); }
  `}

  @media (prefers-reduced-motion: reduce) { span { transition: none; } }
`;

const Menu = styled.div`
  position: fixed;
  z-index: 10;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 2rem;
  background: var(--bg);
  font-weight: 600;
  font-size: 1.0625rem;
  opacity: ${(p) => (p.$open ? 1 : 0)};
  visibility: ${(p) => (p.$open ? 'visible' : 'hidden')};
  transition: opacity .25s ease, visibility .25s;

  nav { display: flex; flex-direction: column; gap: 1.5rem; }
  a { color: var(--navy); text-decoration: none; }
  a[aria-current="page"] { text-decoration: underline; text-underline-offset: .375rem; }
  a:focus-visible { color: var(--rust); opacity: 1; }
  ${hoverable} { a:hover { color: var(--rust); opacity: 1; } }

  /* Only on mobile, even if left open while the window grows */
  @media (min-width: 40.0625rem) { display: none; }
`;

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Close on navigation (links also close it themselves, for the page you're already on)
  useEffect(() => { setOpen(false); }, [pathname]);

  // While open: Esc closes, the page behind doesn't scroll
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const [left, right] = [LINKS.slice(0, 2), LINKS.slice(2)];

  return (
    <Bar>
      <Nav aria-label="Main">
        <div className="side left">{left.map((l) => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)}</div>
        <LogoLink to="/" aria-label="pool home">
          <HeaderLogo />
        </LogoLink>
        <div className="side right">{right.map((l) => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)}</div>
      </Nav>

      <Burger
        type="button"
        $open={open}
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((o) => !o)}
      >
        <span /><span /><span />
      </Burger>

      <Menu id="site-menu" $open={open} aria-hidden={!open}>
        <nav aria-label="Menu">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} tabIndex={open ? undefined : -1} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </Menu>
    </Bar>
  );
}

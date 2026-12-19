import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { GithubIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';

export const REPO_URL = 'https://github.com/Mukulninjas/AlgoNinja';

export function Layout() {
  const { pathname } = useLocation();

  // Start each page at the top, as a normal site would.
  useEffect(() => {
    window.scrollTo?.(0, 0);
  }, [pathname]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="top">
        <div className="top-inner wrap">
          <Link to="/" className="logo" aria-label="AlgoNinja home">
            <LogoMark />
            <span>AlgoNinja</span>
          </Link>
          <nav aria-label="Main">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/algorithms">Algorithms</NavLink>
          </nav>
          <div className="top-actions">
            <a className="icon-btn on-brand" href={REPO_URL} target="_blank" rel="noreferrer" aria-label="AlgoNinja on GitHub" title="GitHub">
              <GithubIcon />
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="foot band">
        <div className="wrap foot-inner">
          <span className="logo-text">AlgoNinja</span>
          <span className="muted">Step-by-step algorithm visualizations for DSA practice.</span>
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            Source on GitHub
          </a>
        </div>
      </footer>
    </>
  );
}

/** Four bars in ascending order: the sorted array is the brand. */
export function LogoMark() {
  return (
    <svg className="logo-mark" viewBox="0 0 28 28" aria-hidden="true">
      <rect x="2" y="16" width="5" height="10" rx="1.5" fill="currentColor" opacity="0.55" />
      <rect x="9" y="11" width="5" height="15" rx="1.5" fill="currentColor" opacity="0.7" />
      <rect x="16" y="6" width="5" height="20" rx="1.5" fill="currentColor" opacity="0.85" />
      <rect x="23" y="2" width="3.5" height="24" rx="1.5" fill="var(--s-compare)" />
    </svg>
  );
}

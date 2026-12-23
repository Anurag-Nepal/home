'use client';

import { useEffect, useState } from 'react';
import Icon from './Icon';

const LINKS = [['Services', '#services'], ['Work', '#work'], ['Stack', '#stack'], ['Process', '#process'], ['About', '#about'], ['Blog', '#blog'], ['Contact', '#contact']];

/** The अ of the favicon, in the colors of the section behind it. */
const MARK = 'M51 22.15 50.62 16.86H35.6L35.99 22.15ZM39.57 47.56H46.71V20.24H39.57ZM13 39.46 13.36 45.5Q15.26 46.42 17.65 46.89Q20.04 47.35 22.74 47.35Q28.34 47.35 30.98 45.44Q33.61 43.52 33.61 40.12V39.89Q33.61 38.29 32.98 37.05Q32.34 35.81 30.73 34.87Q29.13 33.93 26.22 33.22L26.12 30.63Q28.73 30.51 30.29 29.73Q31.85 28.94 32.54 27.63Q33.22 26.31 33.22 24.54V24.19Q33.22 21.78 32.14 20.05Q31.06 18.32 28.75 17.38Q26.45 16.44 22.78 16.44Q20.24 16.44 18.13 16.84Q16.02 17.24 14.35 17.95L13.94 23.87Q15.71 23.08 17.62 22.63Q19.54 22.19 21.59 22.19Q24.15 22.19 25.19 22.98Q26.22 23.78 26.22 25.4V25.61Q26.22 26.68 25.72 27.36Q25.22 28.05 23.98 28.41Q22.75 28.78 20.52 28.88L16.98 29.01V34.45L20.86 34.59Q22.95 34.68 24.2 35.05Q25.46 35.42 26.02 36.14Q26.58 36.86 26.58 37.94V38.2Q26.58 39.37 26.07 40.12Q25.56 40.86 24.42 41.22Q23.28 41.58 21.4 41.58Q19.09 41.58 16.96 41.01Q14.83 40.43 13 39.46ZM25.83 30.13V33.76L29.32 34.52L29.5 33.97Q30.5 34.37 31.42 34.65Q32.33 34.94 33.4 35.09Q34.46 35.25 35.89 35.25H42.05V29.61H35.81Q34.5 29.61 33.46 29.69Q32.42 29.77 31.5 29.91Q30.59 30.05 29.63 30.23L29.57 29.86Z';

const idOf = (s: HTMLElement) => s.dataset.id ?? s.id;

/** Takes the color of whichever section is behind it. */
export default function Header({ page }: { page?: 'blog' | 'hire' }) {
  const [flag, setFlag] = useState(page === 'blog' ? 'paper' : page ? 'sand' : 'sky');
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('');

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main[data-flag], main [data-flag]'));
    const update = () => {
      const here = sections.findLast((s) => s.getBoundingClientRect().top <= 36);
      setFlag(here?.dataset.flag ?? 'sky');
      // The section across the middle of the screen. Single services count as Services.
      const middle = sections.findLast((s) => s.getBoundingClientRect().top <= window.innerHeight / 2);
      const known = sections.slice(0, sections.indexOf(middle!) + 1).findLast((s) => LINKS.some(([, href]) => href === `#${idOf(s)}`) || ['microservices-project', 'dishgenie', 'faq'].includes(idOf(s)));
      const id = known ? idOf(known) : '';
      setCurrent(page ? `#${page}` : ['microservices-project', 'dishgenie'].includes(id) ? '#work' : `#${id}`);
    };
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('keydown', close);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('keydown', close);
    };
  }, [page]);

  // Other pages link back to the sections on the homepage.
  const to = (href: string) => (!page ? href : href === '#blog' ? '/blog/' : `/${href}`);

  return (
    <header className="site-header" data-flag={flag} data-open={open || undefined}>
      <nav className="wrap" aria-label="Primary">
        <a className="brand" href={page ? '/' : '#top'}><svg viewBox="0 0 64 64" width={36} height={36} aria-hidden="true"><rect width="64" height="64" rx="14" fill="currentColor" /><path fill="var(--bg)" d={MARK} /></svg>Anurag Nepal</a>
        <button className="menu-button" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
        <ul className="nav-links" id="menu">
          {LINKS.map(([label, href]) => (
            <li key={href}><a href={to(href)} aria-current={href === current ? 'true' : undefined} onClick={() => setOpen(false)}>{label}</a></li>
          ))}
          <li className="menu-only"><a href="/hire-spring-boot-developer/">How hiring works</a></li>
          <li className="menu-only"><a href="mailto:anuragnepal2062@gmail.com">anuragnepal2062@gmail.com</a></li>
        </ul>
        <a className="btn btn-primary hire-button" href={page === 'blog' ? '/#contact' : '#contact'}>Hire me</a>
      </nav>
    </header>
  );
}

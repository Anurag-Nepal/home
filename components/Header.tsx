'use client';

import { useEffect, useState } from 'react';
import Icon from './Icon';

const LINKS = [['Services', '#services'], ['Work', '#work'], ['Stack', '#stack'], ['Process', '#process'], ['About', '#about'], ['Blog', '#blog'], ['Contact', '#contact']];

const idOf = (s: HTMLElement) => s.dataset.id ?? s.id;

/** Takes the color of whichever section is behind it. */
export default function Header({ page }: { page?: 'blog' | 'hire' }) {
  const [flag, setFlag] = useState(page === 'blog' ? 'paper' : page ? 'stone' : 'sky');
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
        <a className="brand" href={page ? '/' : '#top'}><img src="/favicon.svg?v=2" width={36} height={36} alt="" />Anurag Nepal</a>
        <button className="menu-button" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
        <ul className="nav-links" id="menu">
          {LINKS.map(([label, href]) => (
            <li key={href}><a href={to(href)} aria-current={href === current ? 'true' : undefined} onClick={() => setOpen(false)}>{label}</a></li>
          ))}
        </ul>
        <a className="btn btn-primary hire-button" href={page === 'hire' ? '#contact' : '/hire-spring-boot-developer/'}>Hire me</a>
      </nav>
    </header>
  );
}

'use client';

import { useEffect, useState } from 'react';

/** Table of contents that follows the reader. Folds away on small screens. */
export default function Toc({ items }: { items: string[][] }) {
  const [current, setCurrent] = useState(items[0][0]);
  useEffect(() => {
    const heads = items.map(([id]) => document.getElementById(id)).filter((h) => h !== null);
    const update = () => {
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setCurrent((end ? heads.at(-1) : heads.findLast((h) => h.getBoundingClientRect().top < 160))?.id ?? items[0][0]);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [items]);
  const list = <ol>{items.map(([id, text]) => <li key={id}><a href={`#${id}`} aria-current={id === current ? 'true' : undefined}>{text}</a></li>)}</ol>;
  return (
    <>
      <nav className="toc" aria-label="On this page">{list}</nav>
      <details className="toc-fold"><summary>On this page</summary>{list}</details>
    </>
  );
}

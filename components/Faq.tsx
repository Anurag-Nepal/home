'use client';

import { useState, type KeyboardEvent } from 'react';
import type { IconName } from '@/lib/icons';
import Icon from './Icon';

const TOPICS: Record<string, IconName> = { Pricing: 'card', Process: 'path', 'Working together': 'users', Tech: 'code', 'Before you hire': 'talk' };

type Group = { title: string; items: { q: string; a: string }[] };

/** One topic at a time. Every answer stays in the page source for search engines. */
export default function Faq({ groups: faq }: { groups: Group[] }) {
  const [active, setActive] = useState(0);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: faq.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + faq.length) % faq.length;
    setActive(i);
    document.getElementById(`faq-tab-${i}`)?.focus();
  }

  return (
    <div className="faq">
      <div className="tabs" role="tablist" aria-label="Question topics" onKeyDown={onKeyDown}>
        {faq.map((g, i) => (
          <button
            key={g.title} id={`faq-tab-${i}`} type="button" role="tab" aria-selected={i === active} aria-controls={`faq-panel-${i}`}
            tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)}
          >
            <Icon name={TOPICS[g.title]} />{g.title}
          </button>
        ))}
      </div>
      {faq.map((g, i) => (
        <div key={g.title} id={`faq-panel-${i}`} role="tabpanel" aria-labelledby={`faq-tab-${i}`} hidden={i !== active}>
          {g.items.map((it) => <details key={it.q} name="faq"><summary>{it.q}</summary><p>{it.a}</p></details>)}
        </div>
      ))}
    </div>
  );
}

import Icon from './Icon';
import type { projects } from '@/lib/projects';

/** A rendered keycap in public/keys, and its name. */
export type Key = [string, string];

/** Every section opens the same way: what it has to say, then one line of support. */
export function Head({ id, title, children }: { id: string; title: string; children?: React.ReactNode }) {
  return <header className="head"><h2 id={`${id}-title`}>{title}</h2>{children && <p className="lead">{children}</p>}</header>;
}

export function Keys({ items, color }: { items: Key[]; color: 'stone' | 'slate' | 'clay' }) {
  return (
    <ul className="keys">
      {items.map(([file, name]) => <li key={name}><img src={`/keys/${file}-${color}.webp`} width={320} height={320} alt="" loading="lazy" decoding="async" />{name}</li>)}
    </ul>
  );
}

/** Names on the left, facts on the right. */
export function Facts({ rows }: { rows: [string, string][] }) {
  return <dl className="facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

/** Numbered keys, pressed in order. */
export function Steps({ rows }: { rows: [string, string][] }) {
  return <ol className="process">{rows.map(([t, d], i) => <li key={t}><i className="cap" aria-hidden="true">{i + 1}</i><h3>{t}</h3><p>{d}</p></li>)}</ol>;
}

/** One page. The anchor stays put while the page itself holds and gets covered. */
export function Sheet({ id, flag, label, children }: { id: string; flag: 'paper' | 'sand' | 'night'; label?: string; children: React.ReactNode }) {
  return (
    <>
      <span className="anchor" id={id} />
      <section className="sheet" data-id={id} data-flag={flag} aria-label={label} aria-labelledby={label ? undefined : `${id}-title`}>
        <div className="wrap">{children}</div>
        <i className="shade" aria-hidden="true" />
      </section>
    </>
  );
}

export function Project({ p, flip, dark }: { p: (typeof projects)[number]; flip?: boolean; dark?: boolean }) {
  return (
    <article className={flip ? 'project flip' : 'project'}>
      <div>
        <h3>{p.name}</h3>
        <p className="kind">{p.kind}</p>
        <p className="story">{p.story}</p>
        <Facts rows={p.facts} />
        <Keys items={p.tools} color={dark ? 'stone' : 'slate'} />
        <p className="links">
          <a className="link" href={p.href} target="_blank" rel="noopener" aria-label={`Read the code of ${p.name} on GitHub`}><Icon name="github" /> Read the code <Icon name="out" /></a>
          {p.more && <a className="link" href={p.more[1]}>{p.more[0]} <Icon name="right" /></a>}
        </p>
      </div>
      <img className="art" src={`/art/${p.art}.webp`} width={1600} height={1143} alt={p.alt} loading="lazy" decoding="async" />
    </article>
  );
}

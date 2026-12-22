import Icon from './Icon';
import type { IconName } from '@/lib/icons';
import type { projects } from '@/lib/projects';

export type Item = [IconName, string];
/** A rendered keycap in public/keys, and its name. */
export type Key = [string, string];

/** Every section opens the same way: its name, then one line. */
export function Head({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return <header className="head"><h2 id={`${id}-title`}>{title}</h2><p>{children}</p></header>;
}

export function Keys({ items, color }: { items: Key[]; color: 'stone' | 'slate' | 'clay' }) {
  return (
    <ul className="keys">
      {items.map(([file, name]) => <li key={name}><img src={`/keys/${file}-${color}.webp`} width={320} height={320} alt="" loading="lazy" decoding="async" />{name}</li>)}
    </ul>
  );
}

export function Points({ items }: { items: Item[] }) {
  return <ul className="points">{items.map(([icon, text]) => <li key={text}><Icon name={icon} />{text}</li>)}</ul>;
}

/** One full screen page. The anchor stays put while the page itself holds and gets covered. */
export function Sheet({ id, flag, label, children }: { id: string; flag: 'paper' | 'stone' | 'night'; label?: string; children: React.ReactNode }) {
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

export function Project({ p, flip }: { p: (typeof projects)[number]; flip?: boolean }) {
  return (
    <article className={flip ? 'project flip' : 'project'}>
      <div>
        <h3>{p.name}</h3>
        <p className="kind">{p.kind}</p>
        <Points items={p.highlights} />
        <Keys items={p.tools} color="slate" />
        <a className="link" href={p.href} target="_blank" rel="noopener" aria-label={`${p.name} on GitHub`}><Icon name="github" /> View code <Icon name="out" /></a>
      </div>
      <img className="art" src={`/art/${p.art}.webp`} width={1600} height={1143} alt={p.alt} loading="lazy" decoding="async" />
    </article>
  );
}

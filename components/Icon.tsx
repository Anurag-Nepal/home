import { ICONS, type IconName } from '@/lib/icons';

/** Decorative unless given a label. */
export default function Icon({ name, label }: { name: IconName; label?: string }) {
  const { size, d } = ICONS[name];
  return (
    <svg className="icon" viewBox={`0 0 ${size} ${size}`} fill="currentColor" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {label && <title>{label}</title>}
      <path d={d} />
    </svg>
  );
}

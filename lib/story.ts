/**
 * Scroll position as one number: `p` is 2 when the third [data-scene]
 * section is centred on screen, 2.5 halfway to the next one, and so on.
 * Nothing is pinned and everything is derived from `p`, so the page
 * scrolls normally and plays backwards on the way up.
 */
export const HERO = 0, OPEN = 1, API = 2, AUTH = 3, EVENTS = 4, AI = 5, CONTACT = 6;

export const story = { p: 0 };

let sections: HTMLElement[] = [];
let copies: HTMLElement[] = [];
let stops: number[] = [];

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const span = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function measure() {
  const vh = window.innerHeight;
  const max = document.documentElement.scrollHeight - vh;
  sections = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'));
  copies = sections.map((el) => el.querySelector<HTMLElement>('.copy')!);
  stops = sections.map((el, i) => {
    const r = el.getBoundingClientRect(), extra = r.height - vh;
    // The contact form can be taller than the screen. It has arrived when its top has.
    const at = i === sections.length - 1 && extra > 0 ? 0 : extra / 2;
    return Math.min(max, Math.max(0, r.top + window.scrollY + at));
  });
}

export function scrollToP(y: number) {
  for (let i = 0; i < stops.length - 1; i++) {
    if (y < stops[i + 1]) return i + span(y, stops[i], stops[i + 1]);
  }
  return Math.max(0, stops.length - 1);
}

/** Blend between two hours of the day: holds around each section, moves in between. */
export function toneAt(p: number): [number, number, number] {
  const i = Math.min(CONTACT - 1, Math.max(HERO, Math.floor(p)));
  return [i, i + 1, ease(span(p - i, 0.32, 0.68))];
}

/** Wide screens: text sits beside the laptop and is gone before the laptop changes sides. */
export function fadeText() {
  const vh = window.innerHeight;
  sections.forEach((el, i) => {
    const r = el.getBoundingClientRect();
    const away = Math.max(0, Math.abs(r.top + r.height / 2 - vh / 2) - Math.max(0, r.height - vh) / 2) / vh;
    copies[i].style.setProperty('--show', (1 - span(away, 0.24, 0.42)).toFixed(3));
  });
}

/** Phones: text scrolls under the laptop. It is cut along the line where the laptop ends, so the two never overlap. */
export function cutText(line: number) {
  copies.forEach((el, i) => {
    if (i < CONTACT) el.style.setProperty('--cut', `${Math.max(0, line + 28 - el.getBoundingClientRect().top).toFixed(0)}px`);
  });
}

export function clearText() {
  copies.forEach((el) => { el.style.removeProperty('--show'); el.style.removeProperty('--cut'); });
}

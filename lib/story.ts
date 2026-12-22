/**
 * Scroll position as one number: `p` is 2 when the third [data-scene]
 * section is centred on screen, 2.5 halfway to the next one, and so on.
 * Nothing is pinned and everything is derived from `p`, so the page
 * scrolls normally and plays backwards on the way up.
 */
export const HERO = 0, OPEN = 1, API = 2, AUTH = 3, EVENTS = 4, AI = 5, CONTACT = 6;

export const story = { p: 0 };

let sections: HTMLElement[] = [];
let stops: number[] = [];

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const span = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function measure() {
  const vh = window.innerHeight;
  const max = document.documentElement.scrollHeight - vh;
  sections = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'));
  stops = sections.map((el) => {
    const r = el.getBoundingClientRect();
    return Math.min(max, Math.max(0, r.top + window.scrollY + r.height / 2 - vh / 2));
  });
}

export function scrollToP(y: number) {
  for (let i = 0; i < stops.length - 1; i++) {
    if (y < stops[i + 1]) return i + span(y, stops[i], stops[i + 1]);
  }
  return Math.max(0, stops.length - 1);
}

/** Text is solid while its section is centred and gone before it meets the laptop. */
export function fadeText(p: number) {
  sections.forEach((el, i) => {
    const o = 1 - span(Math.abs(p - i), 0.28, 0.5);
    el.style.setProperty('--show', o.toFixed(3));
  });
}

export function clearText() {
  sections.forEach((el) => el.style.removeProperty('--show'));
}

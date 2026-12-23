/**
 * One day in Kathmandu. Ink, paper and night carry the reading, clay means "act",
 * marigold marks focus on dark. The CSS variables in app/globals.css use the same values.
 */
export const INK = '#14202b';
export const PAPER = '#f4eee3';
export const NIGHT = '#182836';
export const CLAY = '#b24a22';
export const CLAY_SIDE = '#7d3216';
export const CLAY_LIGHT = '#f0a27f';

/** One hour of the day: the sky behind the page, from top to horizon, and the wallpaper on the laptop. */
export type Tone = { top: string; low: string; dark: boolean; sky: string; far: string; near: string; light: string };

const NIGHTFALL: Tone = { top: '#13212e', low: '#213849', dark: true, sky: '#2f485c', far: '#2a4052', near: '#1c2d3b', light: '#bccddb' };
const DAWN: Tone = { top: '#ecd3cd', low: '#f4cfab', dark: false, sky: '#8c87a3', far: '#7c7089', near: '#4d4860', light: '#fbcba6' };
const MORNING: Tone = { top: '#dce3da', low: '#f5e6c8', dark: false, sky: '#86a9b5', far: '#698995', near: '#43616d', light: '#fcebcb' };
const NOON: Tone = { top: '#bcd8e1', low: '#e4eee8', dark: false, sky: '#62a0be', far: '#54829a', near: '#305a6d', light: '#f6faf7' };
const GOLDEN: Tone = { top: '#f3dda9', low: '#eab672', dark: false, sky: '#d49a57', far: '#9f6b4b', near: '#633f35', light: '#ffe3a8' };
const DUSK: Tone = { top: '#2c1f38', low: '#70373b', dark: true, sky: '#5d3650', far: '#4a2c43', near: '#2b1c2d', light: '#ee9566' };

/** One per laptop section, top to bottom. */
export const TONES: Tone[] = [NIGHTFALL, DAWN, MORNING, NOON, GOLDEN, DUSK, NIGHTFALL];

/**
 * Colors the sky passes through on its way to the next hour, never grey or green.
 * Sunrise and sunset sit at the brightness where black and white text read equally well,
 * so the text can switch there and stay above 4.5:1 all the way.
 */
const SUNRISE = ['#92697b', '#b0614d'], HAZE = ['#eee9dc', '#f5e3bf'], SUNSET = ['#a0656c', '#b45d42'];
export const viaFor = (i: number) => [SUNRISE, null, null, HAZE, SUNSET][i] ?? null;

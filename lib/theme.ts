/**
 * Three colors and their tints, nothing else:
 * slate (primary), stone (secondary), clay (complementary, used sparingly).
 */
export const SLATE = '#25313c';
export const STONE = '#ddd8ce';
export const CLAY = '#a9603f';

/** Page color and laptop wallpaper for one section. */
export type Tone = { page: string; dark: boolean; sky: string; far: string; near: string; light: string };

const DARK: Tone = { page: SLATE, dark: true, sky: '#465662', far: '#374550', near: '#2a3641', light: '#c3ced6' };
const LIGHT: Tone = { page: STONE, dark: false, sky: '#7f8e98', far: '#63727d', near: '#475660', light: '#f4efe6' };

/** One per laptop section, top to bottom. */
export const TONES: Tone[] = [DARK, LIGHT, LIGHT, LIGHT, LIGHT, DARK, DARK];

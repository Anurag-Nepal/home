import { AI, API, AUTH, CONTACT, EVENTS, HERO, OPEN, ease, mix, span } from '@/lib/story';
import { CLAY, SLATE, TONES, type Tone } from '@/lib/theme';
import { ICONS, type IconName } from '@/lib/icons';
import { draft } from '@/lib/draft';

/**
 * The laptop display, drawn to a 2D canvas: a desktop with a dock and one app
 * window per section, all from one booking product. Colors are tints of the theme.
 */
export const W = 1440;
export const H = 900;
/** Texture pixels per drawing unit. Kept low so repainting stays cheap. */
export const SCALE = 0.85;

type Ctx = CanvasRenderingContext2D;
export type Fonts = { ui: string; mono: string; nepali: string };

const INK = SLATE, MUTED = '#66737d', LINE = '#d6d1c7', PAPER = '#ece8e0', CARD = '#f5f2ec', FAINT = '#9a9d9c';
const ACCENT = CLAY, CLAY_TINT = '#d3a18a', SLATE_TINT = '#94a7b5', STONE_TINT = '#dfdad0';

/* ---------- Drawing helpers ---------- */

function box(c: Ctx, x: number, y: number, w: number, h: number, r: number | number[], fill?: string, stroke?: string, width = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
function text(c: Ctx, s: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = 'left') {
  c.font = font;
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(s, x, y);
  c.textAlign = 'left';
}
const shapes = new Map<IconName, Path2D>();
function icon(c: Ctx, name: IconName, x: number, y: number, size: number, color: string) {
  if (!shapes.has(name)) shapes.set(name, new Path2D(ICONS[name].d));
  c.save();
  c.translate(x, y);
  c.scale(size / ICONS[name].size, size / ICONS[name].size);
  c.fillStyle = color;
  c.fill(shapes.get(name)!);
  c.restore();
}
function tick(c: Ctx, x: number, y: number, r: number, color: string, t = 1) {
  if (t <= 0) return;
  c.fillStyle = color;
  c.beginPath(); c.arc(x, y, r * t, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = r * 0.2; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - r * 0.4 * t, y); c.lineTo(x - r * 0.08 * t, y + r * 0.32 * t); c.lineTo(x + r * 0.44 * t, y - r * 0.32 * t); c.stroke();
}
function wrap(c: Ctx, s: string, max: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of s.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && c.measureText(next).width > max) { lines.push(line); line = word; } else line = next;
  }
  return [...lines, line];
}

/** App window with a title bar. Content is drawn from its top left corner. */
function frame(c: Ctx, f: Fonts, x: number, y: number, w: number, h: number, title: string, dark = false) {
  c.save();
  c.shadowColor = 'rgba(12,16,28,0.38)';
  c.shadowBlur = 60;
  c.shadowOffsetY = 26;
  box(c, x, y, w, h, 20, dark ? '#1d2731' : PAPER);
  c.restore();
  for (let i = 0; i < 3; i++) { c.fillStyle = dark ? '#42515d' : '#cbc5ba'; c.beginPath(); c.arc(x + 34 + i * 28, y + 33, 8.5, 0, 7); c.fill(); }
  text(c, title, x + w / 2, y + 43, `500 28px ${f.ui}`, dark ? '#8c9aa5' : MUTED, 'center');
  c.fillStyle = dark ? '#2e3b46' : LINE;
  c.fillRect(x, y + 66, w, 2);
}

/* ---------- Wallpaper ---------- */

const rgb = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const blend = (a: string, b: string, t: number) => `#${rgb(a).map((v, i) => Math.round(mix(v, rgb(b)[i], t)).toString(16).padStart(2, '0')).join('')}`;
function shape(c: Ctx, fill: string, pts: number[][]) {
  c.fillStyle = fill;
  c.beginPath();
  for (const [x, y] of pts) c.lineTo(x, y);
  c.fill();
}
/** A peak with a sunny side, a shaded side and snow that follows the ridge. */
function peak(c: Ctx, tone: Tone, x: number, y: number, half: number, far: number) {
  const h = 760 - y, at = (dx: number, dy: number) => [x + dx * half, y + dy * h];
  const rock = blend(tone.far, tone.sky, far), ridge = [at(0, 0), at(0.05, 0.16), at(-0.03, 0.3), at(0.08, 0.5), at(0.02, 1)];
  shape(c, blend(rock, tone.light, 0.13), [at(-1, 1), ...ridge]);
  shape(c, rock, [at(1, 1), ...ridge]);
  shape(c, blend(rock, tone.light, 0.82), [at(0, 0), at(-0.36, 0.36), at(-0.25, 0.33), at(-0.2, 0.43), at(-0.11, 0.33), at(-0.03, 0.3), at(0.05, 0.16)]);
  shape(c, blend(rock, tone.light, 0.42), [at(0, 0), at(0.33, 0.33), at(0.22, 0.31), at(0.17, 0.41), at(0.09, 0.29), at(-0.03, 0.3), at(0.05, 0.16)]);
}
function hill(c: Ctx, fill: string, y: number, a: number, b: number) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(0, H);
  for (let x = 0; x <= W; x += 24) c.lineTo(x, y + Math.sin(x / 210 + a) * 34 + Math.sin(x / 90 + b) * 12);
  c.lineTo(W, H);
  c.fill();
}
/** Painted once per tone, then reused. */
const walls = new Map<Tone, HTMLCanvasElement>();
function wall(tone: Tone) {
  const ready = walls.get(tone);
  if (ready) return ready;
  const canvas = document.createElement('canvas');
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const c = canvas.getContext('2d')!;
  c.scale(SCALE, SCALE);
  const sky = c.createLinearGradient(0, 0, 0, 640);
  sky.addColorStop(0, tone.sky);
  sky.addColorStop(1, blend(tone.sky, tone.light, tone.dark ? 0.24 : 0.5));
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  c.fillStyle = blend(tone.sky, tone.light, tone.dark ? 0.75 : 0.6);
  c.beginPath(); c.arc(1130, 190, tone.dark ? 44 : 62, 0, 7); c.fill();
  for (const [x, y, half, far] of [[70, 370, 330, 0.5], [1010, 320, 380, 0.5], [1400, 360, 300, 0.45], [330, 280, 400, 0.15], [1240, 300, 360, 0.1], [700, 150, 520, 0]]) peak(c, tone, x, y, half, far);
  const mist = c.createLinearGradient(0, 470, 0, 760);
  mist.addColorStop(0, `${tone.light}00`);
  mist.addColorStop(1, `${tone.light}${tone.dark ? '2e' : '70'}`);
  c.fillStyle = mist;
  c.fillRect(0, 470, W, 290);
  hill(c, blend(tone.near, tone.far, 0.35), 690, 0.4, 1);
  hill(c, tone.near, 750, 2.6, 0.2);
  hill(c, blend(tone.near, SLATE, 0.4), 820, 4.4, 2);
  walls.set(tone, canvas);
  return canvas;
}
/** Blend between two tones: holds around each section, moves in between. */
export function toneAt(p: number): [number, number, number] {
  const i = Math.min(CONTACT - 1, Math.max(HERO, Math.floor(p)));
  return [i, i + 1, ease(span(p - i, 0.38, 0.62))];
}
function wallpaper(c: Ctx, f: Fonts, p: number, app: number) {
  const [i, j, t] = toneAt(p);
  c.drawImage(wall(TONES[i]), 0, 0, W, H);
  if (t > 0 && TONES[i] !== TONES[j]) { c.globalAlpha = t; c.drawImage(wall(TONES[j]), 0, 0, W, H); c.globalAlpha = 1; }
  c.fillStyle = 'rgba(24,33,41,0.34)';
  c.fillRect(0, 0, W, 48);
  box(c, 24, 8, 32, 32, 8, ACCENT);
  text(c, 'अ', 40, 32, `600 22px ${f.nepali}`, '#fff', 'center');
  text(c, APPS[app].name, 74, 34, `600 26px ${f.ui}`, CARD);
  text(c, '9:41', W - 30, 34, `500 26px ${f.ui}`, CARD, 'right');
  icon(c, 'battery', W - 142, 5, 40, CARD);
  icon(c, 'wifi', W - 196, 8, 34, CARD);
  icon(c, 'search', W - 246, 9, 31, CARD);
}

/** Dock with every app, the open one lit. It sits above the windows. */
function dock(c: Ctx, app: number) {
  const size = 72, gap = 16, pad = 14, w = APPS.length * size + (APPS.length - 1) * gap + pad * 2;
  const x = (W - w) / 2, y = H - 112;
  box(c, x, y, w, size + pad * 2, 26, 'rgba(236,232,224,0.5)');
  APPS.forEach((a, i) => {
    const ix = x + pad + i * (size + gap), on = i === app;
    // Keycaps, like the ones on the page: a side and a slightly smaller top. The open app is pressed.
    const down = on ? 5 : 0;
    box(c, ix, y + pad + down, size, size - down, 16, on ? '#7f452b' : '#18212a');
    box(c, ix + 4, y + pad + down, size - 8, size - 10, 14, on ? ACCENT : '#374653');
    icon(c, a.icon, ix + 17, y + pad + down + 12, 38, on ? '#fff' : STONE_TINT);
  });
}

/* ---------- Apps ---------- */

const RUN = './mvnw spring-boot:run';
const runTyped = (p: number) => Math.floor(RUN.length * span(p, OPEN - 0.38, OPEN - 0.16));
const BANNER = [
  "  .   ____          _            __ _ _",
  " /\\\\ / ___'_ __ _ _(_)_ __  __ _ \\ \\ \\ \\",
  "( ( )\\___ | '_ | '_| | '_ \\/ _` | \\ \\ \\ \\",
  " \\\\/  ___)| |_)| | | | | || (_| |  ) ) ) )",
  "  '  |____| .__|_| |_|_| |_\\__, | / / / /",
  " =========|_|==============|___/=/_/_/_/",
];
const LOG = ['Connected to PostgreSQL', 'Tomcat started on port 8080', 'Started BookingApplication'];
function terminal(c: Ctx, f: Fonts, p: number) {
  const x = 170, y = 74, font = `500 34px ${f.mono}`;
  frame(c, f, x, y, 1100, 690, 'booking-api', true);
  text(c, '$', x + 56, y + 128, font, ACCENT);
  const typed = RUN.slice(0, runTyped(p));
  text(c, typed, x + 96, y + 128, font, CARD);
  const shown = span(p, OPEN - 0.15, OPEN - 0.02) * (LOG.length + 2);
  if (shown <= 0) { c.fillStyle = CARD; c.fillRect(x + 100 + typed.length * 20.4, y + 98, 16, 38); return; }
  c.globalAlpha = Math.min(1, shown);
  c.letterSpacing = '0.1px'; // any spacing turns off code ligatures, which would break the drawing
  BANNER.forEach((line, i) => text(c, line, x + 56, y + 200 + i * 38, `500 32px ${f.mono}`, CLAY_TINT));
  text(c, ':: Spring Boot ::', x + 75, y + 442, `500 30px ${f.mono}`, STONE_TINT);
  c.letterSpacing = '0px';
  LOG.forEach((line, i) => {
    c.globalAlpha = Math.max(0, Math.min(1, shown - 1.5 - i));
    tick(c, x + 72, y + 512 + i * 54, 15, i === 2 ? ACCENT : '#4b5c69');
    text(c, line, x + 108, y + 524 + i * 54, font, i === 2 ? CARD : '#a3b0b9');
  });
  c.globalAlpha = 1;
}

const CODE = [
  '@RestController',
  '@RequestMapping("/api/bookings")',
  'class BookingController {',
  '',
  '  @PostMapping',
  '  @ResponseStatus(CREATED)',
  '  Booking create(@Valid @RequestBody',
  '                 BookingRequest request) {',
  '    return service.create(request);',
  '  }',
  '}',
];
const SOURCE = CODE.join('\n');
const codeTyped = (p: number) => Math.floor(SOURCE.length * span(p, API - 0.4, API - 0.1));

/** The character being typed right now, so the matching key can press down. */
export function keyAt(p: number): string | null {
  if (p > OPEN - 0.38 && p < OPEN - 0.16) return RUN[runTyped(p)] ?? null;
  if (p > API - 0.4 && p < API - 0.1) return SOURCE[codeTyped(p)] ?? null;
  return null;
}

const TOKEN = /(@\w+)|("[^"]*")|\b(class|return)\b|\b([A-Z]\w+)\b/g;
function codeLine(c: Ctx, line: string, x: number, y: number) {
  const cw = c.measureText('m').width;
  let last = 0;
  const put = (s: string, at: number, color: string) => { c.fillStyle = color; c.fillText(s, x + at * cw, y); };
  for (const m of line.matchAll(TOKEN)) {
    put(line.slice(last, m.index), last, STONE_TINT);
    put(m[0], m.index, m[1] || m[3] ? CLAY_TINT : m[2] ? '#b9c5cd' : SLATE_TINT);
    last = m.index + m[0].length;
  }
  put(line.slice(last), last, STONE_TINT);
  return x + line.length * cw;
}
function editor(c: Ctx, f: Fonts, p: number) {
  const x = 70, y = 66, w = 1300, h = 704, side = 330;
  frame(c, f, x, y, w, h, 'BookingController.java', true);
  c.save();
  c.beginPath(); c.roundRect(x, y + 68, side, h - 68, [0, 0, 0, 20]); c.fillStyle = '#18212a'; c.fill();
  ['Controller', 'Request', 'Service', 'Repository'].forEach((name, i) => {
    const ty = y + 130 + i * 58, tone = i === 0 ? CARD : '#8494a0';
    if (i === 0) box(c, x + 14, ty - 38, side - 28, 54, 10, '#2e3b46');
    icon(c, 'file', x + 26, ty - 27, 32, i === 0 ? CLAY_TINT : tone);
    text(c, `Booking${name}`, x + 68, ty, `500 28px ${f.ui}`, tone);
  });
  c.restore();
  box(c, x + side, y + 80 + Math.min(CODE.length - 1, SOURCE.slice(0, codeTyped(p)).split('\n').length - 1) * 42, w - side, 48, 0, '#24303b');
  const left0 = x + side + 78;
  let left = codeTyped(p), cx = left0, cy = y + 116;
  CODE.forEach((line, i) => {
    const ly = y + 116 + i * 42;
    text(c, String(i + 1), x + side + 50, ly, `500 27px ${f.mono}`, '#566571', 'right');
    if (left < 0) return;
    c.font = `500 32px ${f.mono}`;
    cx = codeLine(c, line.slice(0, left), left0, ly);
    cy = ly;
    left -= line.length + 1;
  });
  if (p < API - 0.09) { c.fillStyle = '#fff'; c.fillRect(cx + 2, cy - 29, 4, 38); }

  const up = ease(span(p, API - 0.09, API - 0.02));
  if (up <= 0) return;
  c.globalAlpha = up;
  const py = y + h - 128 + (1 - up) * 24;
  c.fillStyle = '#2e3b46';
  c.fillRect(x + side, py, w - side, 2);
  text(c, 'POST /api/bookings', x + side + 40, py + 50, `500 30px ${f.mono}`, '#a3b0b9');
  text(c, '201 Created', x + w - 40, py + 50, `500 30px ${f.mono}`, CLAY_TINT, 'right');
  text(c, '{ "id": 42, "status": "confirmed" }', x + side + 40, py + 98, `500 30px ${f.mono}`, CARD);
  c.globalAlpha = 1;
}

/** Two halves of one window: the code from the email, and the booking it lets Maya pay for. */
function signIn(c: Ctx, f: Fonts, p: number) {
  const x = 90, y = 74, w = 1260, h = 690, split = 730;
  frame(c, f, x, y, w, h, 'Sign in');
  const ok = ease(span(p, AUTH - 0.16, AUTH - 0.1)), paid = ease(span(p, AUTH - 0.07, AUTH - 0.01));
  const cx = x + split / 2;
  icon(c, ok > 0.5 ? 'available' : 'mail', cx - 40, y + 104, 80, ACCENT);
  text(c, ok > 0.5 ? 'Welcome back, Maya' : 'Check your email', cx, y + 246, `600 56px ${f.ui}`, INK, 'center');
  const n = 6 * span(p, AUTH - 0.38, AUTH - 0.18);
  const bw = 88, gap = 14, x0 = cx - (bw * 6 + gap * 5) / 2;
  for (let i = 0; i < 6; i++) {
    const bx = x0 + i * (bw + gap), active = n > i && n < i + 1;
    box(c, bx, y + 306, bw, 112, 14, CARD, ok > 0.5 ? ACCENT : active ? INK : '#c9c3b8', active || ok > 0.5 ? 4 : 2);
    if (n - i > 0.35) text(c, '482913'[i], bx + bw / 2, y + 382, `600 56px ${f.ui}`, INK, 'center');
  }
  box(c, x0, y + 474, bw * 6 + gap * 5, 88, 14, ok > 0.5 || n >= 6 ? INK : '#d9d4ca');
  text(c, ok > 0.5 ? 'Signed in' : 'Verify', cx, y + 530, `600 36px ${f.ui}`, n >= 6 ? '#fff' : '#858a8b', 'center');

  // Booking on the right, slate, with the total and its payment
  const px = x + split, pw = w - split;
  c.beginPath(); c.roundRect(px, y + 68, pw, h - 68, [0, 0, 20, 0]); c.fillStyle = INK; c.fill();
  c.save();
  c.beginPath(); c.roundRect(px + 48, y + 116, pw - 96, 210, 14); c.clip();
  c.drawImage(wall(TONES[AUTH]), 60 * SCALE, 90 * SCALE, 1150 * SCALE, 560 * SCALE, px + 48, y + 116, pw - 96, 210);
  c.restore();
  ([['calendar', '3 nights'], ['person', '2 guests']] as [IconName, string][]).forEach(([glyph, v], i) => {
    icon(c, glyph, px + 48 + i * 226, y + 358, 38, CLAY_TINT);
    text(c, v, px + 98 + i * 226, y + 388, `500 32px ${f.ui}`, STONE_TINT);
  });
  text(c, '$240', px + 48, y + 508, `600 84px ${f.ui}`, CARD);
  box(c, px + 48, y + 560, pw - 96, 84, 14, paid > 0 ? blend('#42525f', ACCENT, paid) : '#42525f');
  if (paid > 0.5) tick(c, px + pw / 2 - 62, y + 602, 21, '#7f452b', 1);
  else icon(c, 'card', px + pw / 2 - 66, y + 580, 44, CARD);
  text(c, paid > 0.5 ? 'Paid' : 'Pay', px + pw / 2 + (paid > 0.5 ? 14 : 24), y + 614, `600 36px ${f.ui}`, '#fff', 'center');
}

function events(c: Ctx, f: Fonts, p: number) {
  const x = 80, y = 74, w = 1280, h = 690;
  frame(c, f, x, y, w, h, 'Events');
  const ex = x + 44, ey = y + 230, ew = 350, eh = 292;
  box(c, ex, ey, ew, eh, 16, CARD, LINE);
  text(c, 'booking.created', ex + 32, ey + 62, `600 36px ${f.ui}`, INK);
  ([['person', 'Maya Rai'], ['moon', '3 nights'], ['card', '$240']] as [IconName, string][]).forEach(([name, v], i) => {
    icon(c, name, ex + 30, ey + 100 + i * 58, 40, ACCENT);
    text(c, v, ex + 88, ey + 131 + i * 58, `500 33px ${f.ui}`, INK);
  });

  const go = span(p, EVENTS - 0.3, EVENTS - 0.03);
  // The broker in the middle
  const kx = x + 480, ks = 136, ky = ey + eh / 2 - ks / 2, sent = span(p, EVENTS - 0.38, EVENTS - 0.28);
  c.lineCap = 'round';
  for (const [end, color, width] of [[1, '#c9c3b8', 3], [sent, ACCENT, 5]] as const) {
    if (end <= 0) continue;
    c.strokeStyle = color; c.lineWidth = width;
    c.beginPath(); c.moveTo(ex + ew, ey + eh / 2); c.lineTo(mix(ex + ew, kx, end), ey + eh / 2); c.stroke();
  }
  box(c, kx, ky + 8, ks, ks, 28, sent >= 1 ? '#7f452b' : '#18212a');
  box(c, kx + 5, ky, ks - 10, ks - 6, 25, sent >= 1 ? ACCENT : INK);
  icon(c, 'kafka', kx + 34, ky + 31, 68, '#fff');
  ([['mail', 'Email', 'Receipt sent'], ['calendar', 'Calendar', 'Dates blocked'], ['receipt', 'Billing', 'Invoice created']] as [IconName, string, string][]).forEach(([glyph, name, result], i) => {
    const ry = y + 106 + i * 188, rx = x + 776, rw = w - 820, rh = 146, my = ry + rh / 2;
    const t = ease(span(go, i * 0.16, 0.5 + i * 0.16)), done = ease(span(go, 0.5 + i * 0.16, 0.62 + i * 0.16));
    const sx = kx + ks, sy = ey + eh / 2, mid = (sx + rx) / 2;
    const at = (k: number) => {
      const u = 1 - k, a = 3 * u * u * k, b = 3 * u * k * k, e = k * k * k;
      return [u * u * u * sx + (a + b) * mid + e * rx, (u * u * u + a) * sy + (b + e) * my] as const;
    };
    for (const [end, color, width] of [[1, '#c9c3b8', 3], [t, ACCENT, 5]] as const) {
      if (end <= 0) continue;
      c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round';
      c.beginPath();
      for (let k = 0; k <= 32; k++) c.lineTo(...at((k / 32) * end));
      c.stroke();
    }
    if (t > 0 && t < 1) { const [dx, dy] = at(t); c.fillStyle = ACCENT; c.beginPath(); c.arc(dx, dy, 12, 0, 7); c.fill(); }
    box(c, rx, ry, rw, rh, 16, CARD, LINE);
    box(c, rx + 24, ry + 35, 76, 76, 16, done > 0.5 ? INK : '#d9d4ca');
    icon(c, glyph, rx + 40, ry + 51, 44, done > 0.5 ? CARD : MUTED);
    text(c, name, rx + 124, ry + 64, `600 36px ${f.ui}`, INK);
    text(c, done > 0.5 ? result : 'Waiting', rx + 124, ry + 108, `400 31px ${f.ui}`, MUTED);
    tick(c, rx + rw - 56, my, 24, ACCENT, done);
  });
}

const ANSWER = '14 bookings this week, most on Friday and Saturday';
const WEEK: [string, number][] = [['M', 1], ['T', 1], ['W', 1], ['T', 2], ['F', 4], ['S', 4], ['S', 1]];
function assistant(c: Ctx, f: Fonts, p: number) {
  const x = 150, y = 74, w = 1140, h = 690;
  frame(c, f, x, y, w, h, 'Assistant');
  c.font = `500 34px ${f.ui}`;
  const q = 'How does this week look?', qw = c.measureText(q).width + 60;
  box(c, x + w - 48 - qw, y + 98, qw, 74, 22, INK);
  text(c, q, x + w - 18 - qw, y + 146, `500 34px ${f.ui}`, '#fff');

  const t = span(p, AI - 0.36, AI - 0.2), grow = span(p, AI - 0.22, AI - 0.06), chip = ease(span(p, AI - 0.07, AI - 0.02));
  if (t > 0) {
    box(c, x + 48, y + 204, 60, 60, 14, ACCENT);
    text(c, 'अ', x + 78, y + 247, `600 36px ${f.nepali}`, '#fff', 'center');
    text(c, ANSWER.slice(0, Math.ceil(ANSWER.length * t)), x + 134, y + 247, `500 38px ${f.ui}`, INK);
  }
  if (grow > 0) {
    const gx = x + 134, gy = y + 480, step = 86;
    WEEK.forEach(([day, n], i) => {
      const bar = n * 42 * ease(span(grow, i * 0.08, 0.5 + i * 0.08)), busy = n === 4;
      box(c, gx + i * step, gy - bar, 58, bar, [8, 8, 0, 0], busy ? ACCENT : '#a9b3ba');
      text(c, day, gx + i * step + 29, gy + 40, `500 28px ${f.ui}`, busy ? INK : MUTED, 'center');
    });
    c.fillStyle = '#c9c3b8';
    c.fillRect(gx - 8, gy, step * 7 - 12, 2);
  }
  if (chip > 0) {
    c.globalAlpha = chip;
    const bx = x + 780, by = y + 336;
    box(c, bx, by, 304, 146, 16, CARD, LINE);
    icon(c, 'mail', bx + 26, by + 26, 44, ACCENT);
    text(c, '2', bx + 86, by + 66, `600 50px ${f.ui}`, INK);
    text(c, 'reminders ready', bx + 28, by + 116, `500 31px ${f.ui}`, INK);
    c.globalAlpha = 1;
  }
  box(c, x + 48, y + h - 124, w - 96, 84, 20, CARD, '#c9c3b8');
  text(c, 'Ask about your bookings', x + 80, y + h - 71, `400 34px ${f.ui}`, FAINT);
  box(c, x + w - 118, y + h - 112, 60, 60, 14, INK);
  icon(c, 'up', x + w - 108, y + h - 102, 40, CARD);
}

/** Mirrors the contact form next to it. */
function brief(c: Ctx, f: Fonts) {
  const x = 190, y = 78, w = 1060, h = 686;
  frame(c, f, x, y, w, h, 'New project');
  const fit = (s: string, max: number) => {
    if (c.measureText(s).width <= max) return s;
    while (s && c.measureText(`${s}…`).width > max) s = s.slice(0, -1);
    return `${s}…`;
  };
  const name = draft.name.trim(), email = draft.email.trim(), body = draft.message.trim();
  box(c, x + 56, y + 112, 116, 116, 24, name ? ACCENT : '#d9d4ca');
  if (name) text(c, name[0].toUpperCase(), x + 114, y + 193, `600 68px ${f.ui}`, '#fff', 'center');
  else icon(c, 'person', x + 82, y + 138, 64, MUTED);
  c.font = `600 60px ${f.ui}`;
  text(c, fit(name || 'Your name', w - 268), x + 204, y + 166, `600 60px ${f.ui}`, name ? INK : FAINT);
  c.font = `400 34px ${f.ui}`;
  text(c, fit(email || 'you@company.com', w - 268), x + 204, y + 218, `400 34px ${f.ui}`, email ? MUTED : FAINT);

  c.font = `400 40px ${f.ui}`;
  const lines = wrap(c, body || 'Your idea shows up here as you type', w - 192);
  box(c, x + 56, y + 266, w - 112, 224, 16, CARD, LINE);
  lines.slice(-3).forEach((line, i) => text(c, fit(line, w - 192), x + 94, y + 334 + i * 56, `400 40px ${f.ui}`, body ? INK : FAINT));

  // The three steps from the Process page. The first one lights up once there is something to talk about.
  const steps: [IconName, string][] = [['talk', 'Discovery'], ['build', 'Milestones'], ['launch', 'Launch']];
  c.fillStyle = '#c9c3b8';
  c.fillRect(x + 100, y + 568, 700, 4);
  steps.forEach(([glyph, label], i) => {
    const sx = x + 56 + i * 340, on = i === 0 && !!body;
    box(c, sx, y + 530, 84, 84, 18, on ? ACCENT : '#d9d4ca');
    icon(c, glyph, sx + 20, y + 550, 44, on ? '#fff' : MUTED);
    box(c, sx + 84, y + 550, 200, 44, 0, PAPER);
    text(c, label, sx + 102, y + 584, `500 32px ${f.ui}`, on ? INK : MUTED);
  });
}

const APPS: { name: string; icon: IconName; draw: (c: Ctx, f: Fonts, p: number) => void }[] = [
  { name: 'Terminal', icon: 'terminal', draw: terminal },
  { name: 'Editor', icon: 'file', draw: editor },
  { name: 'Sign in', icon: 'lock', draw: signIn },
  { name: 'Events', icon: 'network', draw: events },
  { name: 'Assistant', icon: 'chat', draw: assistant },
  { name: 'Projects', icon: 'folder', draw: brief },
];

/** One window leaves upwards, then the next one rises into place. */
export function drawScreen(c: Ctx, p: number, f: Fonts) {
  const s = Math.min(CONTACT, Math.max(OPEN, p)) - OPEN;
  const i = Math.min(APPS.length - 1, Math.floor(s + 0.5));
  const near = s - i; // -0.5 entering, +0.5 leaving
  const enter = i === 0 ? 1 : 1 - Math.pow(1 - span(near, -0.5, -0.38), 3);
  const leave = i === APPS.length - 1 ? 0 : Math.pow(span(near, 0.38, 0.5), 2);
  c.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  wallpaper(c, f, p, i);
  c.save();
  c.globalAlpha = 1;
  const y = (1 - enter) * 900 - leave * 900;
  const k = 1 - (1 - enter) * 0.06 - leave * 0.06;
  c.translate(W / 2, H / 2 + y);
  c.scale(k, k);
  c.translate(-W / 2, -H / 2);
  APPS[i].draw(c, f, p);
  c.restore();
  dock(c, i);
}

/** Nothing on screen moves in this stretch, so there is nothing to repaint. */
export function settled(p: number) {
  if (p <= OPEN - 0.7) return p < 0.3 ? 0 : p;
  const i = Math.floor(p + 0.5);
  return p > i && p < i + 0.3 ? i : p;
}

'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { AI, OPEN, ease, mix, span, story, toneAt } from '@/lib/story';
import { CLAY, PAPER, TONES } from '@/lib/theme';
import { draft } from '@/lib/draft';
import { H, SCALE, W, drawScreen, keyAt, settled } from './screen';

const WIDTH = 3.3, DEPTH = 2.28, BASE = 0.1, LID = 0.05;
const RAD = Math.PI / 180;

function rounded(w: number, h: number, r: number, cx = 0, cy = 0) {
  const s = new THREE.Shape();
  const x = cx - w / 2, y = cy - h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Flat plate with softly rounded edges, lying on the floor from y = 0 to h. */
function plate(w: number, d: number, h: number, r: number, bevel: number, hole?: THREE.Shape) {
  const shape = rounded(w - bevel * 2, d - bevel * 2, r - bevel);
  if (hole) shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: h - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 20,
  });
  g.translate(0, 0, bevel);
  g.rotateX(-Math.PI / 2);
  return g;
}

/* ---------- Keyboard ---------- */

type Key = { x: number; z: number; w: number; d: number; label: string };
const KB = { w: 2.72, d: 1.06, z: -0.36 };
const ROWS: [string, number][][] = [
  [['esc', 1.5], ...Array.from({ length: 12 }, (_, i): [string, number] => [`F${i + 1}`, 1]), ['', 1]],
  [...'`1234567890-='].map((k): [string, number] => [k, 1]).concat([['delete', 1.5]]),
  [['tab', 1.5] as [string, number]].concat([...'QWERTYUIOP[]\\'].map((k): [string, number] => [k, 1])),
  [['caps', 1.75] as [string, number]].concat([...'ASDFGHJKL;\''].map((k): [string, number] => [k, 1]), [['return', 1.75]]),
  [['shift', 2.25] as [string, number]].concat([...'ZXCVBNM,./'].map((k): [string, number] => [k, 1]), [['shift', 2.25]]),
  [['fn', 1], ['ctrl', 1], ['alt', 1], ['cmd', 1.25], [' ', 5.25], ['cmd', 1.25], ['alt', 1], ['', 0.92], ['', 0.92], ['', 0.92]],
];
const KEYS: Key[] = ROWS.flatMap((row, r) => {
  const units = row.reduce((n, [, w]) => n + w, 0);
  const unit = (KB.w - 0.04) / units;
  const top = r === 0 ? 0.115 : 0.176;
  const z = KB.z - KB.d / 2 + 0.02 + (r === 0 ? top / 2 : 0.115 + 0.176 * (r - 0.5) + 0.004 * r);
  let x = -KB.w / 2 + 0.02;
  return row.map(([label, w]) => {
    const key = { x: x + (w * unit) / 2, z, w: w * unit - 0.028, d: top - 0.026, label };
    x += w * unit;
    return key;
  });
});
const SHIFTED: Record<string, string> = { '(': '9', ')': '0', '{': '[', '}': ']', '"': "'", '@': '2', ':': ';', '\n': 'return' };
const keyIndex = (ch: string | null) => {
  if (ch === null) return -1;
  const want = (SHIFTED[ch] ?? ch).toUpperCase();
  return KEYS.findIndex((k) => k.label.toUpperCase() === want);
};

function legends() {
  const px = 620;
  const canvas = document.createElement('canvas');
  canvas.width = KB.w * px;
  canvas.height = KB.d * px;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (const k of KEYS) {
    if (!k.label.trim()) continue;
    c.font = `500 ${k.label.length > 1 ? 27 : 46}px system-ui, sans-serif`;
    c.fillText(k.label, (k.x + KB.w / 2) * px, (k.z - KB.z + KB.d / 2) * px);
  }
  const t = new THREE.CanvasTexture(canvas);
  t.anisotropy = 8;
  return t;
}

function Keyboard({ metal }: { metal: THREE.Material }) {
  const keys = useRef<(THREE.Mesh | null)[]>([]);
  const held = useRef({ ch: '', p: 0, idle: 1 });
  const { geos, mat, texture, speakers } = useMemo(() => {
    const cache = new Map<string, THREE.BufferGeometry>();
    const geos = KEYS.map((k) => {
      const id = `${k.w.toFixed(3)}x${k.d.toFixed(3)}`;
      if (!cache.has(id)) cache.set(id, new RoundedBoxGeometry(k.w, 0.034, k.d, 3, 0.015));
      return cache.get(id)!;
    });
    const speakers = new THREE.BufferGeometry();
    const pts: number[] = [];
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) for (let j = 0; j < 44; j++) {
      pts.push(side * (1.42 + i * 0.026), BASE + 0.001, KB.z - KB.d / 2 + 0.02 + j * 0.0237);
    }
    speakers.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return {
      geos, speakers, texture: legends(),
      mat: new THREE.MeshStandardMaterial({ color: '#111318', roughness: 0.7, metalness: 0 }),
    };
  }, []);

  useFrame((_, dt) => {
    const h = held.current;
    const moved = Math.abs(story.p - h.p) > 0.0002;
    h.p = story.p;
    h.idle = moved ? 0 : h.idle + dt;
    const down = h.idle < 0.12 ? keyIndex(keyAt(story.p)) : -1;
    keys.current.forEach((m, i) => {
      if (m) m.position.y = THREE.MathUtils.damp(m.position.y, i === down ? BASE - 0.022 : BASE - 0.009, 28, dt);
    });
  });

  return (
    <>
      {KEYS.map((k, i) => (
        <mesh key={i} ref={(m) => { keys.current[i] = m; }} geometry={geos[i]} material={mat} position={[k.x, BASE - 0.009, k.z]} />
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, BASE + 0.0095, KB.z]}>
        <planeGeometry args={[KB.w, KB.d]} />
        <meshBasicMaterial map={texture} transparent opacity={0.72} depthWrite={false} />
      </mesh>
      <points geometry={speakers}>
        <pointsMaterial size={0.012} color="#14161c" transparent opacity={0.38} />
      </points>
      <mesh position={[0, BASE - 0.0005, 0.66]} geometry={useMemo(() => plate(1.32, 0.8, 0.003, 0.05, 0.001), [])} material={metal} />
      <mesh position={[0, BASE + 0.0004, 0.66]} rotation-x={-Math.PI / 2} geometry={useMemo(() => {
        const s = rounded(1.332, 0.812, 0.056);
        s.holes.push(rounded(1.316, 0.796, 0.048));
        return new THREE.ShapeGeometry(s, 16);
      }, [])}>
        <meshBasicMaterial color="#1b1e26" transparent opacity={0.32} />
      </mesh>
    </>
  );
}

/* ---------- Whole machine ---------- */

function softShadow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const c = canvas.getContext('2d')!;
  c.filter = 'blur(26px)';
  c.fillStyle = '#000';
  c.beginPath();
  c.roundRect(118, 158, 276, 196, 18);
  c.fill();
  return new THREE.CanvasTexture(canvas);
}

function hingeLight() {
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 128;
  const c = canvas.getContext('2d')!;
  const down = c.createLinearGradient(0, 0, 0, 128);
  for (let i = 0; i <= 10; i++) down.addColorStop(i / 10, `rgba(255,255,255,${Math.pow(1 - i / 10, 1.7)})`);
  c.fillStyle = down;
  c.fillRect(0, 0, 128, 128);
  c.globalCompositeOperation = 'destination-in';
  const across = c.createLinearGradient(0, 0, 128, 0);
  for (const [k, a] of [[0, 0], [0.2, 0.8], [0.5, 1], [0.8, 0.8], [1, 0]]) across.addColorStop(k, `rgba(0,0,0,${a})`);
  c.fillStyle = across;
  c.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

/** Lid angle in degrees: ajar in the hero, fully open one section later. */
const lidAngle = (p: number) => mix(26, 109, ease(span(p, 0.04, OPEN - 0.3)));

export function Laptop({ still }: { still: boolean }) {
  const lid = useRef<THREE.Group>(null);
  const spill = useRef<THREE.MeshBasicMaterial>(null);
  const intro = useRef(still ? 1 : 0);
  const drawn = useRef(-1);
  const skip = useRef(false);
  const typed = useRef(0);
  const sun = useRef<THREE.DirectionalLight>(null);
  const invalidate = useThree((s) => s.invalidate);

  const g = useMemo(() => {
    const metal = new THREE.MeshPhysicalMaterial({ color: '#a4a7ad', metalness: 1, roughness: 0.42 });
    const well = rounded(KB.w, KB.d, 0.05, 0, -KB.z);
    const slot = rounded(0.17, 0.05, 0.024);
    const canvas = document.createElement('canvas');
    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 8;
    // Mipmaps would be rebuilt on every repaint, which made scrolling stutter.
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    const sw = WIDTH - 0.11, sh = (sw * H) / W;
    const screen = new THREE.ShapeGeometry(rounded(sw, sh, 0.045), 12);
    const uv = screen.attributes.uv, pos = screen.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / sw + 0.5, pos.getY(i) / sh + 0.5);
    return {
      metal, canvas, texture, screen, sh,
      body: plate(WIDTH, DEPTH, BASE - 0.036, 0.16, 0.016),
      deck: plate(WIDTH, DEPTH, 0.05, 0.16, 0.006, well),
      lid: plate(WIDTH, DEPTH - 0.03, LID, 0.16, 0.014),
      glass: new THREE.ShapeGeometry(rounded(WIDTH - 0.035, DEPTH - 0.065, 0.143), 16),
      port: new THREE.ShapeGeometry(slot, 8),
      shadow: softShadow(),
      // Shows the canvas as it is. A color managed texture would be converted on the CPU at every repaint.
      display: new THREE.ShaderMaterial({
        uniforms: { map: { value: texture } },
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(map, vUv).rgb, 1.0); }',
      }), spill: hingeLight(),
      a: new THREE.Color(), b: new THREE.Color(),
    };
  }, []);

  const mark = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 320;
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 8;
    texture.colorSpace = THREE.SRGBColorSpace;
    return { canvas, texture };
  }, []);

  const fonts = useRef({ ui: 'system-ui', mono: 'monospace', nepali: 'sans-serif' });
  const paint = useRef(() => {});
  useLayoutEffect(() => {
    paint.current = () => {
      drawScreen(g.canvas.getContext('2d')!, story.p, fonts.current);
      g.texture.needsUpdate = true;
    };
  }, [g]);

  useEffect(() => {
    let live = true;
    const css = getComputedStyle(document.documentElement);
    fonts.current = {
      ui: css.getPropertyValue('--font-display').trim() || 'system-ui',
      mono: css.getPropertyValue('--font-mono').trim() || 'monospace',
      nepali: css.getPropertyValue('--font-nepali').trim() || 'sans-serif',
    };
    const { ui, mono, nepali } = fonts.current;
    const refresh = () => {
      if (!live) return;
      const c = mark.canvas.getContext('2d')!;
      c.clearRect(0, 0, 320, 320);
      c.fillStyle = CLAY;
      c.beginPath();
      c.roundRect(8, 8, 304, 304, 48);
      c.fill();
      c.fillStyle = PAPER;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `600 200px ${nepali}`;
      c.fillText('अ', 160, 182);
      mark.texture.needsUpdate = true;
      paint.current();
      invalidate();
    };
    refresh();
    // Only the real families: the generated fallbacks fail to load where the system font is missing.
    const load = (style: string, family: string, sample?: string) => document.fonts.load(`${style} 40px ${family.split(',')[0]}`, sample);
    Promise.allSettled([load('500', mono), load('400', ui), load('500', ui), load('600', ui), load('600', nepali, 'अ')]).then(refresh);
    return () => { live = false; };
  }, [mark, invalidate]);

  useFrame((_, dt) => {
    const p = story.p;
    if (intro.current < 1) intro.current = Math.min(1, intro.current + Math.min(dt, 0.05) / 1.6);
    const open = lidAngle(p) * (1 - Math.pow(1 - intro.current, 3));
    if (lid.current) lid.current.rotation.x = -open * RAD;

    const shown = settled(p);
    skip.current = !skip.current;
    const edited = typed.current !== draft.version;
    if (edited || (Math.abs(shown - drawn.current) > 0.001 && (still || !skip.current))) {
      typed.current = draft.version;
      drawn.current = shown;
      paint.current();
    }

    // The metal and the sun take on the color of the sky.
    const [i, j, t] = toneAt(p);
    g.metal.color.set('#a4a7ad').lerp(g.a.set(TONES[i].low).lerp(g.b.set(TONES[j].low), t), 0.2);

    g.a.set(TONES[i].light).lerp(g.b.set(TONES[j].light), t);
    if (sun.current) {
      // It rises on the left and sets on the right.
      sun.current.color.copy(g.a);
      sun.current.position.x = mix(-5, 5, span(p, OPEN, AI));
      sun.current.intensity = mix(TONES[i].dark ? 0.5 : 0.95, TONES[j].dark ? 0.5 : 0.95, t);
    }
    const wide = span(open, 26, 90);
    if (spill.current) {
      spill.current.color.copy(g.a);
      spill.current.opacity = mix(0.55, 0.1, wide) * Math.min(1, open / 8);
    }
  });

  const hingeZ = -DEPTH / 2 + 0.03;
  return (
    <group>
      <directionalLight ref={sun} position={[-3, 6, 3]} intensity={0.6} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.012, 0.05]}>
        <planeGeometry args={[6.4, 6.0]} />
        <meshBasicMaterial map={g.shadow} transparent opacity={0.5} depthWrite={false} />
      </mesh>

      <mesh geometry={g.body} material={g.metal} />
      <mesh geometry={g.deck} material={g.metal} position-y={BASE - 0.05} />
      <mesh rotation-x={-Math.PI / 2} position={[0, BASE - 0.032, KB.z]}>
        <planeGeometry args={[KB.w, KB.d]} />
        <meshStandardMaterial color="#08090a" roughness={0.9} />
      </mesh>
      <Keyboard metal={g.metal} />
      {[-0.72, -0.46, 0.2].map((z) => (
        <mesh key={z} geometry={g.port} position={[-WIDTH / 2 - 0.0008, 0.034, z]} rotation-y={-Math.PI / 2} scale={[1, 0.62, 1]}>
          <meshBasicMaterial color="#050506" />
        </mesh>
      ))}
      <mesh rotation-z={Math.PI / 2} position={[0, BASE - 0.004, hingeZ]}>
        <cylinderGeometry args={[0.03, 0.03, 2.5, 20]} />
        <meshStandardMaterial color="#17181b" metalness={0.6} roughness={0.5} />
      </mesh>
      {/* Screen light falling on the keyboard, strongest at the hinge */}
      <mesh rotation-x={-Math.PI / 2} position={[0, BASE + 0.0125, 0]}>
        <planeGeometry args={[WIDTH - 0.06, DEPTH - 0.06]} />
        <meshBasicMaterial ref={spill} map={g.spill} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <group ref={lid} position={[0, BASE + 0.012, hingeZ]}>
        <group position={[0, 0, (DEPTH - 0.03) / 2]}>
          <mesh geometry={g.lid} material={g.metal} />
          <mesh geometry={g.glass} rotation-x={Math.PI / 2} position-y={-0.0012}>
            <meshPhysicalMaterial color="#050506" roughness={0.22} metalness={0} clearcoat={0.4} />
          </mesh>
          <mesh geometry={g.screen} material={g.display} rotation-x={Math.PI / 2} position={[0, -0.0028, 0.03]} />
          <mesh rotation-x={-Math.PI / 2} rotation-z={0.09} position={[0.95, LID + 0.001, 0.52]}>
            <planeGeometry args={[0.52, 0.52]} />
            <meshBasicMaterial map={mark.texture} transparent toneMapped={false} depthWrite={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CONTACT, clearText, cutText, ease, fadeText, measure, mix, scrollToP, span, story } from '@/lib/story';
import { Laptop } from './Laptop';

const RAD = Math.PI / 180;

/**
 * One camera position per section: target height and depth, azimuth, elevation,
 * distance, and how far the laptop sits right of centre (share of the width).
 * Below 900px the laptop sits above the text instead, see `Frame`.
 */
type Shot = { y: number; z: number; az: number; el: number; d: number; x: number };
const SHOTS: Shot[] = [
  { y: 0.72, z: 0, az: -32, el: 28, d: 9, x: 0.08 },
  { y: 0.8, z: -0.2, az: -18, el: 15, d: 9.4, x: 0.215 },
  { y: 0.86, z: -0.4, az: -24, el: 11, d: 9, x: 0.22 },
  { y: 0.86, z: -0.4, az: 20, el: 9, d: 9, x: -0.22 },
  { y: 0.84, z: -0.4, az: -14, el: 21, d: 9.3, x: 0.215 },
  { y: 0.86, z: -0.4, az: 25, el: 13, d: 9.1, x: -0.22 },
  { y: 0.8, z: -0.2, az: -20, el: 14, d: 9.4, x: 0.225 },
];

/** Phones and tablets: centre of the laptop and the line where it ends, in pixels, and pixels per scene unit. */
type Frame = { y: number; end: number; unit: number };
/** What the camera sees at distance 1, top to bottom. */
const FOV = 28, VIEW = 2 * Math.tan((FOV / 2) * RAD);

/** The first frame fills the gap between the name and the text, the second is the band the styles keep free. */
function frames(canvas: HTMLElement, w: number): [Frame, Frame] {
  const at = (sel: string) => { const r = document.querySelector(sel)!.getBoundingClientRect(); return [r.top + window.scrollY, r.bottom + window.scrollY]; };
  const end = parseFloat(getComputedStyle(canvas.closest('.stage')!).paddingTop);
  const top = document.querySelector<HTMLElement>('.site-header')!.offsetHeight;
  const name = at('.hero h1')[1], text = at('.hero .copy')[0];
  return [
    { y: (name + text) / 2 - 12, end: text - 28, unit: Math.min(w / 4.2, (text - name) / 2.6) },
    { y: (top + end) / 2 + 14, end, unit: Math.min(w / 4.3, (end - top) / 3.4) },
  ];
}

/** Studio: a few soft light panels, seen only as reflections in the metal. */
function useStudio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const room = new THREE.Scene();
    room.background = new THREE.Color('#4a4d55');
    const panel = (pos: [number, number, number], size: [number, number], power: number, color = '#ffffff') => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(...size),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
      );
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    panel([0, 7, -5], [10, 3], 4.2);
    panel([-7, 3, 2], [2.4, 7], 3.6, '#eef2ff');
    panel([7, 2.5, -1], [1.8, 7], 3.8, '#fff3e6');
    panel([-2, 3.2, -8], [11, 3], 2, '#eef1fa');
    // Low and wide, so the edges of the body catch light instead of going black.
    panel([0, 0.4, 8], [16, 2.4], 1.5);
    panel([-8, 0.4, 0], [16, 2], 1.3);
    panel([8, 0.4, 0], [16, 2], 1.3);
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(room, 0.03);
    scene.environment = target.texture;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
}

function Rig({ still }: { still: boolean }) {
  const { camera, gl, size, invalidate } = useThree();
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const target = useMemo(() => new THREE.Vector3(), []);
  const narrow = useRef<[Frame, Frame] | null>(null);
  const contact = useRef<HTMLElement | null>(null);
  /** Wide screens: where the name stands, so the lid can cover descenders but never a letter. */
  const baseline = useRef(0);
  const wide = size.width >= 900;
  useStudio();

  useEffect(() => {
    const sync = () => {
      measure();
      const at = scrollToP(window.scrollY);
      story.p = still ? Math.round(at) : at;
      clearText();
      narrow.current = wide ? null : frames(gl.domElement, size.width);
      const name = document.querySelector<HTMLElement>('.hero h1')!;
      baseline.current = name.getBoundingClientRect().bottom + window.scrollY - parseFloat(getComputedStyle(name).fontSize) * 0.07;
      contact.current = document.getElementById('contact');
      invalidate();
    };
    sync();
    // Late font swaps can change section heights.
    document.fonts.ready.then(sync);
    // Reduced motion: no movement, just the matching view for each section.
    if (still) window.addEventListener('scroll', sync, { passive: true });
    return () => {
      window.removeEventListener('scroll', sync);
      clearText();
    };
  }, [gl, size, wide, still, invalidate]);

  useEffect(() => {
    if (still || !window.matchMedia('(pointer: fine)').matches) return;
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [still]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!still) {
      const goal = scrollToP(window.scrollY);
      const gap = Math.abs(goal - story.p);
      // Jump when far away, for example after a nav link or coming back from the reading sections.
      story.p = gap < 0.0004 || gap > 1.2 ? goal : THREE.MathUtils.damp(story.p, goal, 18, dt);
    }
    const i = Math.min(SHOTS.length - 2, Math.floor(story.p));
    const t = story.p - i;
    const f = mix(t, ease(t), 0.7);
    const a = SHOTS[i], b = SHOTS[i + 1], q = pointer.current;
    q.sx = THREE.MathUtils.damp(q.sx, q.x, 4, dt);
    q.sy = THREE.MathUtils.damp(q.sy, q.y, 4, dt);

    const { width: w, height: h } = size;
    // Pull back and rise a little halfway, so the move is an arc and not a slide.
    const arc = Math.sin(Math.PI * f);
    const lean = i === 0 ? (1 - f) * Math.min(0.05, Math.max(0, 1.5 - w / h) * 0.3) : 0;
    let fit = Math.max(1, 1.6 / (w / h)), left = -w * (mix(a.x, b.x, f) + lean);
    let up = i === 0 ? -(1 - f) * Math.max(0, baseline.current + 8 - h * (0.5 - 0.105 / fit)) : 0;
    if (narrow.current) {
      const [hero, rest] = narrow.current, k = ease(span(story.p, 0, 0.7));
      fit = h / (9 * VIEW * mix(hero.unit, rest.unit, k));
      left = 0;
      // Above the form the laptop belongs to the page and scrolls away with it.
      const gone = story.p > CONTACT - 0.5 ? Math.max(0, -contact.current!.getBoundingClientRect().top) : 0;
      up = h / 2 - mix(hero.y, rest.y, k) + gone;
      cutText(mix(hero.end, rest.end, k));
    } else fadeText();
    const d = (mix(a.d, b.d, f) + arc * (narrow.current ? 0.5 : 1.1)) * fit;
    const az = (mix(a.az, b.az, f) + q.sx * 4) * RAD;
    const el = (mix(a.el, b.el, f) + arc * 5 + q.sy * 2) * RAD;
    target.set(0, mix(a.y, b.y, f), mix(a.z, b.z, f));
    camera.position.set(
      d * Math.sin(az) * Math.cos(el),
      target.y + d * Math.sin(el),
      target.z + d * Math.cos(az) * Math.cos(el),
    );
    camera.lookAt(target);
    (camera as THREE.PerspectiveCamera).setViewOffset(w, h, left, up, w, h);
  }, -1);
  return null;
}

export default function Scene({ still, paused, onReady }: { still: boolean; paused: boolean; onReady: () => void }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={paused ? 'never' : still ? 'demand' : 'always'}
      camera={{ fov: FOV, near: 0.1, far: 60, position: [-4, 4, 7] }}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ gl }) => {
        gl.setClearColor('#000', 0);
        onReady();
      }}
    >
      <Rig still={still} />
      <Laptop still={still} />
    </Canvas>
  );
}

'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { TONES, viaFor } from '@/lib/theme';
import { measure, scrollToP, toneAt } from '@/lib/story';

const Scene = dynamic(() => import('./laptop/Scene'), { ssr: false });

function hasWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/** Fixed 3D backdrop. Loads after the page is readable; decorative only. */
export default function Stage() {
  const [mode, setMode] = useState<'off' | 'live' | 'still'>('off');
  const [ready, setReady] = useState(false);
  const [covered, setCovered] = useState(false);

  // The sky blends between sections, with or without the laptop.
  useEffect(() => {
    const root = document.documentElement;
    const paint = () => {
      const [i, j, t] = toneAt(scrollToP(window.scrollY));
      const a = TONES[i], b = TONES[j], via = viaFor(i);
      const blend = (from: string, to: string, k: number) => `color-mix(in oklab, ${to} ${(k * 100).toFixed(1)}%, ${from})`;
      const at = (from: string, to: string, mid?: string) => (!mid ? blend(from, to, t) : t < 0.5 ? blend(from, mid, t * 2) : blend(mid, to, t * 2 - 1));
      root.style.setProperty('--sky', at(a.top, b.top, via?.[0]));
      root.style.setProperty('--horizon', at(a.low, b.low, via?.[1]));
      // Text moves to pure black or white around the switch, where the sky is neither dark nor light.
      root.style.setProperty('--edge', a.dark !== b.dark ? `${((1 - Math.abs(t * 2 - 1)) * 100).toFixed(0)}%` : '0%');
      root.toggleAttribute('data-dark', (t < 0.5 ? a : b).dark);
    };
    const refresh = () => { measure(); paint(); };
    root.setAttribute('data-live', '');
    refresh();
    document.fonts.ready.then(refresh);
    window.addEventListener('scroll', paint, { passive: true });
    window.addEventListener('resize', refresh);

    return () => {
      window.removeEventListener('scroll', paint);
      window.removeEventListener('resize', refresh);
    };
  }, []);

  // No need to draw while the reading sections cover the whole screen.
  useEffect(() => {
    const sheets = document.querySelector('.sheets');
    if (!sheets) return;
    const check = () => {
      const r = sheets.getBoundingClientRect();
      setCovered(r.top <= 0 && r.bottom >= window.innerHeight);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  useEffect(() => {
    if (!hasWebGL()) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setMode(mq.matches ? 'still' : 'live');
    const id = window.setTimeout(apply, 60);
    mq.addEventListener('change', apply);
    return () => {
      window.clearTimeout(id);
      mq.removeEventListener('change', apply);
    };
  }, []);

  return (
    <>
      <div className="sky" aria-hidden="true" />
      <div className="stage" aria-hidden="true">
        <div className="stage-canvas" data-ready={ready || undefined}>
          {mode !== 'off' && <Scene key={mode} still={mode === 'still'} paused={covered} onReady={() => setReady(true)} />}
        </div>
      </div>
    </>
  );
}

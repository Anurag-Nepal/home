'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { TONES } from '@/lib/theme';
import { ease, measure, scrollToP, span } from '@/lib/story';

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

  // The page color blends between sections, with or without the laptop.
  useEffect(() => {
    const root = document.documentElement;
    const paint = () => {
      const p = scrollToP(window.scrollY);
      const i = Math.min(TONES.length - 2, Math.floor(p));
      const t = ease(span(p - i, 0.38, 0.62));
      const a = TONES[i], b = TONES[i + 1];
      root.style.setProperty('--sky', `color-mix(in oklab, ${b.page} ${(t * 100).toFixed(1)}%, ${a.page})`);
      root.toggleAttribute('data-dark', !!(t < 0.5 ? a : b).dark);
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
    <div className="stage" aria-hidden="true">
      <div className="stage-canvas" data-ready={ready || undefined}>
        {mode !== 'off' && <Scene key={mode} still={mode === 'still'} paused={covered} onReady={() => setReady(true)} />}
      </div>
    </div>
  );
}

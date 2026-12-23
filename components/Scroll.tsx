'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Smooth scrolling for the wheel and for links within the page. It moves the real page, so sticky sheets,
 * the scrollbar, keyboard and touch keep working. Off for people who prefer reduced motion.
 */
export default function Scroll() {
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | undefined;
    const apply = () => {
      lenis?.destroy();
      // Text fields that can scroll keep their own wheel.
      lenis = still.matches ? undefined : new Lenis({ autoRaf: true, lerp: 0.12, stopInertiaOnNavigate: true, prevent: (node) => node.nodeName === 'TEXTAREA' && node.scrollHeight > node.clientHeight });
    };
    // Glide first, then hand over to the browser, which sets the address, the history entry and the place Tab continues from.
    const follow = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href*="#"]:not(.skip-link)');
      if (!lenis || !link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target) return;
      if (link.origin !== location.origin || link.pathname !== location.pathname) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.1, onComplete: () => { location.hash = link.hash; } });
    };
    apply();
    still.addEventListener('change', apply);
    document.addEventListener('click', follow);
    return () => {
      still.removeEventListener('change', apply);
      document.removeEventListener('click', follow);
      lenis?.destroy();
    };
  }, []);
  return null;
}

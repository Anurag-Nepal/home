'use client';

import { useEffect } from 'react';

/** How dark a covered page gets. */
const DIM = 0.36;

/**
 * Makes every .sheet its own page: it holds still while the next one slides over it, and settles back.
 * Scrolling itself is never intercepted. A page taller than the screen scrolls to its end first,
 * a shorter one leaves the top of the next page in view.
 */
export default function Pages() {
  useEffect(() => {
    document.documentElement.setAttribute('data-live', '');
    // Blocks below the screen wait, then enter once. Anything not marked here is simply visible,
    // so content can never stay hidden because a script missed it.
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.removeAttribute('data-wait'); e.target.setAttribute('data-in', ''); seen.unobserve(e.target); }
    }, { rootMargin: '0px 0px -18% 0px' });
    document.querySelectorAll('.copy, .project, .process, .groups, .about, .posts, .faq, .jobs, .trio, .form').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.setAttribute('data-wait', '');
      seen.observe(el);
    });
    return () => {
      seen.disconnect();
      document.querySelectorAll('[data-wait]').forEach((el) => el.removeAttribute('data-wait'));
    };
  }, []);

  useEffect(() => {
    const sheets = Array.from(document.querySelectorAll<HTMLElement>('.sheet'));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const parts = sheets.map((s) => ({ s, wrap: s.querySelector<HTMLElement>('.wrap')!, shade: s.querySelector<HTMLElement>('.shade')!, out: -1 }));

    const paint = () => {
      const vh = window.innerHeight;
      const tops = sheets.map((s) => s.getBoundingClientRect().top);
      let dim = 0;
      parts.forEach((p, i) => {
        const next = i + 1 < tops.length ? tops[i + 1] : Infinity;
        // At rest the next page starts where this one ends, which can be above the bottom of the screen.
        const rest = Math.min(vh, sheets[i].offsetHeight);
        const out = still.matches ? 0 : Math.min(1, Math.max(0, 1 - next / rest));
        if (out !== p.out) {
          p.out = out;
          p.wrap.style.transform = out ? `translateY(${-4 * out}vh) scale(${1 - 0.06 * out})` : '';
          p.shade.style.opacity = String(out * DIM);
        }
        if (tops[i] <= 36) dim = out * DIM;
        p.s.toggleAttribute('data-moving', tops[i] > 0 && tops[i] < vh - 1);
      });
      // The header sits on whichever page is behind it, so it dims with that page.
      document.documentElement.style.setProperty('--dim', `${(dim * 100).toFixed(1)}%`);
    };
    const measure = () => {
      sheets.forEach((s) => s.style.setProperty('--stick', `${Math.min(0, window.innerHeight - s.offsetHeight)}px`));
      paint();
    };
    // Tabbing back into a page that is covered brings that page forward again.
    const focus = (e: FocusEvent) => {
      const i = sheets.findIndex((s) => s.contains(e.target as Node));
      if (i < 0 || i + 1 >= sheets.length || sheets[i + 1].getBoundingClientRect().top > Math.min(window.innerHeight, sheets[i].offsetHeight) * 0.5) return;
      sheets[i].previousElementSibling?.scrollIntoView({ behavior: 'instant' });
    };
    const sizes = new ResizeObserver(measure);
    sheets.forEach((s) => sizes.observe(s));
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', paint, { passive: true });
    document.addEventListener('focusin', focus);
    return () => {
      sizes.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', paint);
      document.removeEventListener('focusin', focus);
    };
  }, []);
  return null;
}

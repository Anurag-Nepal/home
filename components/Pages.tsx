'use client';

import { useEffect } from 'react';

/**
 * Makes every .sheet its own page: it holds still while the next one slides over it, and settles back.
 * Scrolling itself is never intercepted. A page taller than the screen scrolls to its end first.
 */
export default function Pages() {
  useEffect(() => {
    document.documentElement.setAttribute('data-live', '');
    // Blocks below the screen wait, then enter once. Anything not marked here is simply visible,
    // so content can never stay hidden because a script missed it.
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.removeAttribute('data-wait'); e.target.setAttribute('data-in', ''); seen.unobserve(e.target); }
    }, { rootMargin: '0px 0px -18% 0px' });
    document.querySelectorAll('.copy, .project, .process, .groups, dl, .posts, .faq, .jobs, .trio, .form').forEach((el) => {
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
      parts.forEach((p, i) => {
        const next = i + 1 < tops.length ? tops[i + 1] : Infinity;
        const out = still.matches ? 0 : Math.min(1, Math.max(0, 1 - next / vh));
        if (out !== p.out) {
          p.out = out;
          p.wrap.style.transform = out ? `translateY(${-5 * out}vh) scale(${1 - 0.08 * out})` : '';
          p.shade.style.opacity = String(out * 0.55);
        }
        p.s.toggleAttribute('data-moving', tops[i] > 0 && tops[i] < vh - 1);
      });
    };
    const measure = () => {
      sheets.forEach((s) => s.style.setProperty('--stick', `${Math.min(0, window.innerHeight - s.offsetHeight)}px`));
      paint();
    };
    // Tabbing back into a page that is covered brings that page forward again.
    const focus = (e: FocusEvent) => {
      const i = sheets.findIndex((s) => s.contains(e.target as Node));
      if (i < 0 || i + 1 >= sheets.length || sheets[i + 1].getBoundingClientRect().top > window.innerHeight * 0.4) return;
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

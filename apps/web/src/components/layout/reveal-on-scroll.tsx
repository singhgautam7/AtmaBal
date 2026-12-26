'use client';

import { useEffect } from 'react';

/**
 * Blocks below the first screen rise in once as they are scrolled to. Nothing is
 * ever hidden beforehand, so a slow phone, no JavaScript or printing shows all.
 */
export function RevealOnScroll() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        io.unobserve(target);
        target.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], {
          duration: 260, // --dur-rise
          easing: 'cubic-bezier(0.2, 0, 0, 1)', // --ease-rise
        });
      }
    });
    for (const el of document.querySelectorAll('#main section, #main article')) {
      if (el.parentElement?.closest('section, article')) continue;
      if (el.getBoundingClientRect().top > innerHeight) io.observe(el);
    }
    return () => io.disconnect();
  }, []);
  return null;
}

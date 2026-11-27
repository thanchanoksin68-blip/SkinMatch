import { useEffect, useState } from 'react';

/**
 * GPU-friendly scroll state hook using passive listener + requestAnimationFrame.
 * Automatically disables parallax transforms when user prefers reduced motion.
 */
export function useScrollOffset() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return undefined;

    let rafId = 0;
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = window.requestAnimationFrame(() => {
          setScrollY(window.scrollY || 0);
          ticking = false;
        });
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return scrollY;
}

/**
 * Computes clamped parallax displacement around a target scroll center.
 */
export function parallaxShift(scrollY, centerScroll, factor, limit = 56) {
  const raw = (scrollY - centerScroll) * factor;
  return Math.max(-limit, Math.min(limit, raw));
}

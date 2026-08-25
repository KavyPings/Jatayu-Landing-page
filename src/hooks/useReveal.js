import { useEffect, useRef } from 'react';

/**
 * Scroll entry, via IntersectionObserver. Never a scroll listener: those fire
 * on every frame and cost a reflow each time.
 *
 * Elements settle once and stay settled. Nothing on this page re-animates when
 * you scroll back up, because a presenter scrolling backwards to re-make a
 * point should not have the page perform at them again.
 */
export function useReveal({ threshold = 0.12, rootMargin = '0px 0px -8% 0px' } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;

    const targets = root.matches?.('.reveal') ? [root, ...root.querySelectorAll('.reveal')] : [...root.querySelectorAll('.reveal')];

    if (!targets.length) return undefined;

    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach((el) => el.setAttribute('data-shown', 'true'));
      return undefined;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-shown', 'true');
          io.unobserve(entry.target);
        }
      },
      { threshold, rootMargin },
    );

    targets.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i, 6) * 55}ms`;
      io.observe(el);
    });

    return () => io.disconnect();
  }, [threshold, rootMargin]);

  return ref;
}

import { useEffect, useRef, useState } from 'react';

/**
 * The measured size of an element.
 *
 * A plan drawn into a fixed viewBox can only match one container shape. Give it
 * a taller box than its aspect and `preserveAspectRatio` letterboxes it, which
 * is exactly the empty band this deck is trying to get rid of. Measuring the
 * box and building the viewBox from it means the drawing always uses the space
 * it is given, at any window size or projector aspect.
 *
 * Returns a ref to attach and the current content size. The initial value is a
 * sensible landscape guess so the first paint is never degenerate.
 */
export function useBoxSize(initial = { w: 420, h: 260 }) {
  const ref = useRef(null);
  const [size, setSize] = useState(initial);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    const ro = new ResizeObserver(([entry]) => {
      const box = entry.contentRect;
      if (box.width < 2 || box.height < 2) return;
      setSize((prev) =>
        // Round to whole pixels so a sub-pixel reflow cannot loop the observer.
        Math.round(box.width) === prev.w && Math.round(box.height) === prev.h
          ? prev
          : { w: Math.round(box.width), h: Math.round(box.height) },
      );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return [ref, size];
}

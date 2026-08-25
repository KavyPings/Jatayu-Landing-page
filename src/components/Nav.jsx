import { useEffect, useState } from 'react';
import { NAV } from '../lib/content.js';
import { Shell } from './ui/Primitives.jsx';

/**
 * A bare typographic bar. No pill, no blur, no floating island. DESIGN.md is
 * explicit that the system is all type and no chrome, and a presentation page
 * should not spend viewport on navigation furniture.
 */
export default function Nav() {
  const [lifted, setLifted] = useState(false);

  useEffect(() => {
    // Sentinel plus IntersectionObserver rather than a scroll listener.
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;';
    document.body.appendChild(sentinel);

    const io = new IntersectionObserver(([entry]) => setLifted(!entry.isIntersecting), { threshold: 0 });
    io.observe(sentinel);

    return () => {
      io.disconnect();
      sentinel.remove();
    };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 h-[64px] transition-colors duration-500 ${
        lifted ? 'border-b border-line bg-canvas/92 backdrop-blur-sm' : 'border-b border-transparent'
      }`}
    >
      <Shell className="flex h-full items-center justify-between gap-6">
        <a href="#top" className="group flex items-baseline gap-2.5 outline-offset-4">
          <span className="font-display text-[22px] font-light leading-none tracking-[0.06em] text-ink">JATAYU</span>
          <span className="hidden font-mono text-[10.5px] uppercase tracking-[0.2em] text-ink-3 sm:inline">
            Counter-UAS decision layer
          </span>
        </a>

        <nav aria-label="Sections" className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-3 transition-colors duration-300 hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href="#pipeline"
          className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-2 transition-colors duration-300 hover:text-ink md:hidden"
        >
          Pipeline
        </a>
      </Shell>
    </header>
  );
}

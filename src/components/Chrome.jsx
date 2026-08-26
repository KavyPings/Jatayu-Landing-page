import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CornersIn, CornersOut } from '@phosphor-icons/react';
import { SLIDES } from '../lib/deck.js';

/**
 * Persistent deck furniture: the mark, the fullscreen control, the reel, and
 * the counter. It sits on the atmospheric field with no background and no
 * border, the way DESIGN.md treats hero navigation.
 *
 * The reel along the bottom is the whole running order. It doubles as the
 * navigation spine and as the map of where the talk currently is, so a
 * presenter can jump without leaving the deck.
 */

function useFullscreen() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const sync = () => setOn(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', sync);
    sync();
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const toggle = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    } catch {
      // Some browsers refuse outside a user gesture, and Safari on iOS refuses
      // entirely. The deck is already sized to the viewport, so this is a
      // convenience rather than a requirement.
    }
  };

  return [on, toggle];
}

export function TopBar() {
  const [full, toggleFull] = useFullscreen();

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between px-6 py-6 sm:px-10 lg:px-[40px]">
      <a href="#deck" className="pointer-events-auto flex items-baseline gap-3 outline-offset-4">
        {/* The mark: a target reticle, which is what this system actually is. */}
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="translate-y-[2px] text-cloud">
          <circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M10 0v4.4M10 15.6V20M0 10h4.4M15.6 10H20" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="10" cy="10" r="1.6" fill="currentColor" />
        </svg>
        <span className="sr-only">Jatayu</span>
        <span aria-hidden="true" className="label text-cloud/70">
          Counter-UAS decision layer
        </span>
      </a>

      <button
        type="button"
        onClick={toggleFull}
        className="ghost-cloud pointer-events-auto flex items-center gap-2.5 px-3.5 py-2"
        aria-pressed={full}
      >
        {full ? <CornersIn size={14} weight="light" aria-hidden="true" /> : <CornersOut size={14} weight="light" aria-hidden="true" />}
        <span className="label">{full ? 'Exit' : 'Present'}</span>
      </button>
    </header>
  );
}

export function Reel({ index, onSelect, onPrev, onNext }) {
  return (
    <footer className="absolute inset-x-0 bottom-0 z-30 h-[var(--reel-h)]">
      <div className="h-full border-t border-cloud/25 bg-onyx/25 backdrop-blur-[2px]">
        <div className="flex h-full items-stretch">
          <div className="hidden shrink-0 items-center gap-px border-r border-cloud/25 px-3 sm:flex">
            <button
              type="button"
              onClick={onPrev}
              disabled={index === 0}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center text-cloud transition-opacity duration-300 hover:opacity-60 disabled:opacity-25"
            >
              <ArrowLeft size={15} weight="light" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={index === SLIDES.length - 1}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center text-cloud transition-opacity duration-300 hover:opacity-60 disabled:opacity-25"
            >
              <ArrowRight size={15} weight="light" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Slides" className="no-scrollbar min-w-0 flex-1 overflow-x-auto">
            <ol className="flex h-full min-w-max lg:min-w-0">
              {SLIDES.map((s, i) => {
                const on = i === index;
                return (
                  <li key={s.id} className="min-w-0 flex-1 shrink-0 max-w-[140px] lg:max-w-none overflow-hidden border-r border-cloud/15 last:border-r-0">
                    <button
                      type="button"
                      onClick={() => onSelect(i)}
                      aria-current={on ? 'step' : undefined}
                      className="group relative flex h-full w-full max-w-full overflow-hidden flex-col items-start justify-center gap-0.5 px-2.5 py-1.5 text-left"
                    >
                      <span className={`label text-[9.5px] tracking-wider transition-opacity duration-500 whitespace-nowrap overflow-hidden text-ellipsis max-w-full ${on ? 'text-cloud opacity-100 font-semibold' : 'text-cloud/55'}`}>
                        {s.sub}
                      </span>
                      <span
                        className={`whitespace-normal break-words line-clamp-2 text-[11px] sm:text-[11.5px] leading-tight max-w-full overflow-hidden transition-opacity duration-500 ${
                          on ? 'text-cloud font-medium' : 'text-cloud/60 group-hover:text-cloud/85'
                        }`}
                      >
                        {s.reel}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 bottom-0 h-[2px] origin-left bg-cloud transition-transform duration-500 ease-deck ${
                          on ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          <p
            aria-live="polite"
            aria-label="Current slide"
            className="tnum hidden shrink-0 items-baseline gap-1.5 border-l border-cloud/25 px-5 font-mono text-[12px] text-cloud/70 sm:flex sm:items-center"
          >
            <span className="text-cloud">{String(index + 1).padStart(2, '0')}</span>
            <span>/ {String(SLIDES.length).padStart(2, '0')}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

/** A hairline progress bar across the very top. The only always-visible state. */
export function Progress({ index }) {
  return (
    <div aria-hidden="true" className="absolute inset-x-0 top-0 z-40 h-[2px] bg-cloud/15">
      <div
        className="h-full origin-left bg-cloud transition-transform duration-700 ease-deck"
        style={{ transform: `scaleX(${(index + 1) / SLIDES.length})` }}
      />
    </div>
  );
}

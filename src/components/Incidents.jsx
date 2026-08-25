import { INCIDENTS } from '../lib/content.js';
import { useReveal } from '../hooks/useReveal.js';
import { Rule, Shell } from './ui/Primitives.jsx';

/**
 * The four incidents that define the gap. The payoff line is the whole section:
 * not one of these was a detection failure.
 *
 * Laid out as an asymmetric editorial grid rather than four equal cards, and
 * the two wider entries are the two where the cost of getting it wrong is
 * easiest to state in a number.
 */
export default function Incidents() {
  const ref = useReveal();

  return (
    <section id="gap" ref={ref} className="scroll-mt-[64px] border-t border-line py-20 lg:py-28">
      <Shell>
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-12">
          <h2
            className="reveal font-sans font-normal leading-[1.04] tracking-[-0.03em] text-ink lg:col-span-6"
            style={{ fontSize: 'clamp(1.9rem, 4vw, 3.1rem)' }}
          >
            Four incidents.
            <br />
            <span className="text-ink-2">Not one a detection failure.</span>
          </h2>
          <p className="reveal max-w-[60ch] self-end text-[14.5px] leading-relaxed text-ink-2 lg:col-span-5 lg:col-start-8">
            Every one of them was a failure in the step after detection: working out what the object was, what it could do, and what to
            commit against it. That step is where the seconds go, and it is the step nobody is selling.
          </p>
        </div>

        <div className="mt-16 grid gap-x-12 gap-y-12 lg:grid-cols-12">
          {INCIDENTS.map((inc) => (
            <article key={inc.place} className={`reveal ${inc.scale === 'wide' ? 'lg:col-span-7' : 'lg:col-span-5'}`}>
              <Rule strong />
              <div className="mt-5 flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <span className="tnum font-mono text-[13px] tracking-[0.08em] text-ink-2">{inc.year}</span>
                <h3 className="text-[19px] font-normal leading-tight tracking-tight text-ink">{inc.place}</h3>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-3">{inc.country}</span>
              </div>
              <p className="mt-4 max-w-[62ch] text-[13.5px] leading-relaxed text-ink-2">{inc.what}</p>
              <p className="mt-4 max-w-[62ch] border-l border-line pl-4 text-[13.5px] leading-relaxed text-ink">{inc.failure}</p>
            </article>
          ))}
        </div>

        <blockquote className="reveal mt-16 max-w-[54ch]">
          <p className="font-display text-[27px] font-light italic leading-[1.28] tracking-[-0.01em] text-ink sm:text-[32px]">
            Operators will have seconds to correctly detect, identify, decide, and defeat hostile air tracks.
          </p>
          <footer className="mt-5 font-mono text-[11.5px] leading-relaxed text-ink-3">
            US Army, Military Review, May and June 2024
          </footer>
        </blockquote>
      </Shell>
    </section>
  );
}

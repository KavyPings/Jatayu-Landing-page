import { useState } from 'react';
import { COSTS, TRIAGE } from '../lib/content.js';
import { ACCENT, NEUTRAL, fmtINR, log10 } from '../lib/charts.js';
import { useReveal } from '../hooks/useReveal.js';
import { DataTable, Figure, Rule, Shell } from './ui/Primitives.jsx';

/**
 * The cost asymmetry. A defender who reaches for the top of the ladder by
 * default loses the economic exchange even when every shot hits.
 *
 * Log scale, because the point is the ratio. A linear axis would collapse
 * everything below the interceptor into one invisible sliver. One series, so no
 * legend: the title says what is plotted, and every bar is direct-labelled.
 *
 * Built as HTML rows with the bars as elements rather than as one scaled SVG.
 * An SVG that stretches to the container also stretches its own text, which at
 * this width would render the labels half again as large as the body copy they
 * sit beside. Laying it out in the document keeps every label on the page's own
 * type scale.
 */

const LO = 1e3;
const HI = 1e9;
const TICKS = [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9];

export default function Economics() {
  const ref = useReveal();
  const [hover, setHover] = useState(null);

  // Position as a percentage of the plot width, so the bars scale with the
  // container while the type does not.
  const pct = log10(LO, HI, 0, 100);

  return (
    <section id="economics" ref={ref} className="scroll-mt-[64px] border-t border-line py-20 lg:py-28">
      <Shell>
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-12">
          <h2
            className="reveal font-sans font-normal leading-[1.04] tracking-[-0.03em] text-ink lg:col-span-6"
            style={{ fontSize: 'clamp(1.9rem, 4vw, 3.1rem)' }}
          >
            Five thousand rupees.
            <br />
            <span className="text-ink-2">Or thirty five crore.</span>
          </h2>
          <p className="reveal max-w-[60ch] self-end text-[14.5px] leading-relaxed text-ink-2 lg:col-span-5 lg:col-start-8">
            You are not paying for detection. You are paying to not waste the effectors you already bought. Jatayu is software riding on
            sensors the force is procuring anyway, and at a station already buying a counter-UAS suite its marginal cost is edge compute
            and a twin build.
          </p>
        </div>

        <div className="reveal mt-16">
          <Figure
            title="What each option costs, on a log scale"
            caption="Two of these are the threat, not the answer to it. A single crore-class interceptor fired at a 1.7 lakh quadcopter that a 5,000 rupee jam would have stopped pays for the decision layer several times over."
            table={
              <DataTable
                columns={['Option', 'Cost, INR', 'Side']}
                rows={COSTS.map((c) => [c.label, fmtINR(c.inr), c.side === 'threat' ? 'Threat' : 'Defender'])}
              />
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,15rem)_1fr]">
              {COSTS.map((c, i) => {
                const top = c.inr >= 1e8;
                const on = hover === i;
                return (
                  <div
                    key={c.label}
                    className="contents"
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                  >
                    <div className="flex flex-col justify-center py-2 sm:items-end sm:pr-6 sm:text-right">
                      <span className={`text-[13.5px] leading-snug ${on || top ? 'text-ink' : 'text-ink-2'}`}>{c.label}</span>
                      <span className="mt-0.5 font-mono text-[11px] leading-snug text-ink-3">{c.sub}</span>
                    </div>

                    <div className="relative flex items-center py-2">
                      {/* Decade gridlines, recessive hairlines. */}
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                        {TICKS.map((t) => (
                          <span key={t} className="absolute inset-y-0 w-px bg-line" style={{ left: `${pct(t)}%` }} />
                        ))}
                      </div>

                      <div className="relative h-[18px] w-full">
                        <div
                          className="absolute inset-y-0 left-0 rounded-r-[4px] transition-opacity duration-300"
                          style={{
                            width: `max(${pct(c.inr)}%, 3px)`,
                            background: top ? ACCENT : NEUTRAL,
                            opacity: top ? 1 : on ? 0.9 : 0.62,
                          }}
                        />
                        <span
                          className={`tnum absolute top-1/2 -translate-y-1/2 whitespace-nowrap pl-2.5 font-mono text-[12px] ${
                            top ? 'text-signal' : 'text-ink-2'
                          }`}
                          style={{ left: `max(${pct(c.inr)}%, 3px)` }}
                        >
                          {fmtINR(c.inr)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Axis. */}
              <div className="hidden sm:block" />
              <div className="relative mt-1 h-9">
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-line-strong" />
                {TICKS.map((t, i) => {
                  const first = i === 0;
                  const last = i === TICKS.length - 1;
                  return (
                    <span
                      key={t}
                      className={`tnum absolute top-2 whitespace-nowrap font-mono text-[11px] text-ink-3 ${
                        first ? '' : last ? '-translate-x-full' : '-translate-x-1/2'
                      }`}
                      style={{ left: `${pct(t)}%` }}
                    >
                      {fmtINR(t)}
                    </span>
                  );
                })}
                <span className="absolute top-6 left-0 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-3">
                  Indian rupees, log scale
                </span>
              </div>
            </div>
          </Figure>
        </div>

        <div className="reveal mt-20">
          <Rule strong />
          <h3 className="mt-8 max-w-[36ch] text-[19px] font-normal leading-snug tracking-tight text-ink">
            Ten intrusions a year, priced two ways
          </h3>
          <div className="mt-7 grid gap-x-12 gap-y-8 md:grid-cols-3">
            {TRIAGE.map((t, i) => (
              <div key={t.label}>
                <p className="max-w-[34ch] text-[13px] leading-snug text-ink-2">{t.label}</p>
                <p
                  className={`tnum mt-4 font-sans leading-none tracking-[-0.03em] ${i === 0 ? 'text-ink-3' : 'text-ink'}`}
                  style={{ fontSize: 'clamp(2rem, 4vw, 2.9rem)' }}
                >
                  {t.crore} Cr
                </p>
              </div>
            ))}
            <div>
              <p className="max-w-[34ch] text-[13px] leading-snug text-ink-2">Annual saving from correct triage alone</p>
              <p className="tnum mt-4 font-sans leading-none tracking-[-0.03em] text-ink" style={{ fontSize: 'clamp(2rem, 4vw, 2.9rem)' }}>
                {(TRIAGE[0].crore - TRIAGE[1].crore).toFixed(0)} Cr
              </p>
              <p className="mt-3 max-w-[34ch] text-[12.5px] leading-relaxed text-ink-3">
                Discount it heavily for realism and the decision layer is still the highest leverage rupee in the installation.
              </p>
            </div>
          </div>
        </div>
      </Shell>
    </section>
  );
}

import { LATENCY, LATENCY_CHECK } from '../lib/content.js';
import { ACCENT, GAP, RAMP_7, fmtSec } from '../lib/charts.js';
import { useReveal } from '../hooks/useReveal.js';
import { DataTable, Figure, Rule, Shell } from './ui/Primitives.jsx';

/**
 * The latency budget. Doc 1 calls this the strongest quantitative argument in
 * the design, and it is: the system is slow in absolute terms and enormously
 * fast relative to the time actually available.
 *
 * The seven steps are ordered in time, so they take the validated 7-step
 * ordinal ramp. The Spec Finder window carries the accent because it is the
 * dominant term and the only one worth optimising.
 */

const W = 900;
const BAR_H = 16;

export default function Latency() {
  const ref = useReveal();

  const totalHi = LATENCY.reduce((s, d) => s + d.hi, 0);
  const totalLo = LATENCY.reduce((s, d) => s + d.lo, 0);
  const scale = (v) => (v / totalHi) * W;

  let cursor = 0;
  const segments = LATENCY.map((d, i) => {
    const raw = scale(d.hi);
    const seg = { ...d, x: cursor, w: Math.max(raw - GAP, 1), fill: RAMP_7[i] };
    cursor += raw;
    return seg;
  });

  return (
    <section id="latency" ref={ref} className="scroll-mt-[64px] border-t border-line py-20 lg:py-28">
      <Shell>
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-12">
          <h2
            className="reveal font-sans font-normal leading-[1.04] tracking-[-0.03em] text-ink lg:col-span-6"
            style={{ fontSize: 'clamp(1.9rem, 4vw, 3.1rem)' }}
          >
            13 seconds to think.
            <br />
            <span className="text-ink-2">167 seconds available.</span>
          </h2>
          <p className="reveal max-w-[60ch] self-end text-[14.5px] leading-relaxed text-ink-2 lg:col-span-5 lg:col-start-8">
            Detection to recommendation runs {LATENCY_CHECK.budgetLo} to {LATENCY_CHECK.budgetHi} seconds. A fixed wing drone at 30 m/s
            first picked up at 5 km has 167 seconds before it crosses the perimeter. The margin is not tight.
          </p>
        </div>

        <div className="reveal mt-16">
          <Figure
            title={`Detection to recommendation, worst case ${totalHi.toFixed(1)} seconds`}
            caption={`Each segment is the upper end of its step. Best case totals ${totalLo.toFixed(1)} s. The observation window is the only term large enough to be worth optimising, and it trades directly against estimate quality.`}
            table={
              <DataTable
                columns={['Step', 'Best case', 'Worst case']}
                rows={[
                  ...LATENCY.map((d) => [d.step, fmtSec(d.lo), fmtSec(d.hi)]),
                  ['Total', `${totalLo.toFixed(2)} s`, `${totalHi.toFixed(2)} s`],
                ]}
              />
            }
          >
            <svg
              viewBox={`0 0 ${W} ${BAR_H + 30}`}
              className="w-full"
              role="img"
              aria-label={`Stacked timeline bar. Seven pipeline steps totalling ${totalHi.toFixed(1)} seconds in the worst case, dominated by the four to eight second Spec Finder observation window.`}
            >
              {segments.map((s) => (
                <rect key={s.step} x={s.x} y={0} width={s.w} height={BAR_H} fill={s.dominant ? ACCENT : s.fill} fillOpacity={s.dominant ? 1 : 0.5} />
              ))}

              {/* Direct-label the one segment the story is about. The rest are
                  carried by the list below and by the table view. */}
              {segments
                .filter((s) => s.dominant)
                .map((s) => (
                  <g key={`${s.step}-label`}>
                    <line x1={s.x} y1={BAR_H + 2} x2={s.x} y2={BAR_H + 8} className="stroke-signal" strokeWidth="1" />
                    <line x1={s.x + s.w} y1={BAR_H + 2} x2={s.x + s.w} y2={BAR_H + 8} className="stroke-signal" strokeWidth="1" />
                    <text x={s.x} y={BAR_H + 21} className="fill-signal font-mono" style={{ fontSize: 9 }}>
                      Spec Finder window, 4 to 8 s
                    </text>
                  </g>
                ))}
            </svg>
          </Figure>

          <ol className="mt-6 grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
            {segments.map((s) => (
              <li key={s.step} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-[5px] block h-2.5 w-2.5 shrink-0"
                  style={{ background: s.dominant ? ACCENT : s.fill }}
                />
                <span className="min-w-0">
                  <span className={`block text-[12.5px] leading-snug ${s.dominant ? 'text-ink' : 'text-ink-2'}`}>{s.step}</span>
                  <span className="tnum block font-mono text-[11px] text-ink-3">
                    {fmtSec(s.lo)} to {fmtSec(s.hi)}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="reveal mt-16">
          <Rule strong />
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            {LATENCY_CHECK.cases.map((c) => (
              <div key={c.label}>
                <p className="text-[13.5px] leading-snug text-ink-2">{c.label}</p>
                <p className="tnum mt-4 font-sans leading-none tracking-[-0.03em] text-ink" style={{ fontSize: 'clamp(2.4rem, 5vw, 3.6rem)' }}>
                  {c.margin}
                </p>
                <p className="mt-3 max-w-[44ch] text-[12.5px] leading-relaxed text-ink-3">
                  {c.flight} seconds of flight time against a {LATENCY_CHECK.budgetLo} to {LATENCY_CHECK.budgetHi} second budget.{' '}
                  {c.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Shell>
    </section>
  );
}

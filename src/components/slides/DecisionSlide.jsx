import { CONFIDENCE_GATE, CONTRIBUTION_LABELS, rationale } from '../../lib/scoring.js';
import { TIERS } from '../../lib/content.js';
import { ACCENT, GAP, RAMP_4 } from '../../lib/charts.js';
import { DataTable, Figure, Meta } from '../ui/Primitives.jsx';

/**
 * Stage G. Everything upstream lands here.
 *
 * The score is never shown on its own. Its four contributions are always
 * rendered as a stacked bar so a commander can see which evidence drove the
 * tier and override on that basis. That is the difference between a decision
 * aid and an oracle.
 *
 * The contributions are ordered evidence channels feeding one total, so they
 * take the validated 4-step ordinal ramp rather than four competing hues, with
 * the dominant channel picked out in the accent.
 */

const KEYS = ['classification', 'payload', 'link', 'overlap'];
const W = 520;
const BAR_H = 15;

export default function DecisionSlide({ result, link, atRisk, windowS }) {
  const max = Math.max(1.8, result.total * 1.12);
  const scale = (v) => (v / max) * W;

  let cursor = 0;
  const dominant = KEYS.reduce((a, b) => (result.contributions[a] >= result.contributions[b] ? a : b));

  const segments = KEYS.map((k, i) => {
    const raw = scale(result.contributions[k]);
    const seg = { key: k, x: cursor, w: Math.max(raw - GAP, 0), value: result.contributions[k], fill: RAMP_4[i], accent: k === dominant };
    cursor += raw;
    return seg;
  });

  return (
    <div className="grid gap-9 lg:grid-cols-12 lg:gap-7">
      <div className="lg:col-span-7">
        <Figure
          title="Threat score, by evidence channel"
          caption="Four contributions summed. The widest channel carries the accent, so it is clear at a glance which evidence drove the tier."
          table={
            <DataTable
              columns={['Channel', 'Contribution', 'Share']}
              rows={[
                ...KEYS.map((k) => [
                  CONTRIBUTION_LABELS[k],
                  result.contributions[k].toFixed(3),
                  `${((result.contributions[k] / (result.total || 1)) * 100).toFixed(1)} pct`,
                ]),
                ['Total', result.total.toFixed(3), '100.0 pct'],
                ['Confidence', result.confidence.toFixed(2), `gate ${CONFIDENCE_GATE.toFixed(2)}`],
              ]}
            />
          }
        >
          <svg viewBox={`0 0 ${W} ${BAR_H + 34}`} className="w-full" role="img" aria-label={`Stacked bar. Threat score ${result.total.toFixed(2)}.`}>
            {segments.map((s) => (
              <rect
                key={s.key}
                x={s.x}
                y={4}
                width={s.w}
                height={BAR_H}
                fill={s.accent ? ACCENT : s.fill}
                fillOpacity={s.accent ? 1 : 0.55}
              />
            ))}

            {/* Tier break marks along the same axis the bar is measured on. */}
            {[0.55, 1.0, 1.4].map((b) => (
              <g key={b}>
                <line x1={scale(b)} y1={0} x2={scale(b)} y2={BAR_H + 7} className="stroke-onyx/25" strokeWidth="1" />
                <text x={scale(b)} y={BAR_H + 19} textAnchor="middle" className="tnum fill-ink-3 font-mono" style={{ fontSize: 9.5 }}>
                  {b.toFixed(2)}
                </text>
              </g>
            ))}
            <text x="0" y={BAR_H + 19} className="fill-ink-3 font-mono" style={{ fontSize: 9.5 }}>
              0
            </text>
            <text x="0" y={BAR_H + 31} className="fill-ink-3 font-mono" style={{ fontSize: 9 }}>
              tier thresholds
            </text>
          </svg>
        </Figure>

        {/* Legend. Identity never rests on the fill alone. */}
        <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
          {segments.map((s) => (
            <li key={s.key} className="flex items-center gap-2">
              <span aria-hidden="true" className="block h-2.5 w-2.5 shrink-0" style={{ background: s.accent ? ACCENT : s.fill }} />
              <span className="min-w-0">
                <span className="block text-[11.5px] leading-tight text-ink-2">{CONTRIBUTION_LABELS[s.key]}</span>
                <span className="tnum block font-mono text-[11px] text-ink-3">{s.value.toFixed(3)}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-8 border-t border-onyx/15 pt-6">
          <Meta>Response ladder</Meta>
          <ul className="mt-3">
            {TIERS.map((t) => {
              const on = result.tier === t.tier;
              return (
                <li
                  key={t.tier}
                  className={`flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-onyx/15 py-3 last:border-b-0 ${
                    on ? 'bg-cloud-2 px-3 text-onyx' : 'px-3 text-ink-3'
                  }`}
                >
                  <span className="tnum w-14 shrink-0 font-mono text-[12px]">TIER {t.tier}</span>
                  <span className="min-w-0 flex-1 text-[13px] leading-snug">{t.action}</span>
                  <span className="tnum shrink-0 font-mono text-[11.5px]">{t.cost}</span>
                  <span className={`shrink-0 font-mono text-[10.5px] uppercase tracking-[0.14em] ${t.reversible ? '' : 'text-jetstream'}`}>
                    {t.reversible ? 'reversible' : 'not reversible'}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="lg:col-span-5">
        <Meta>Recommendation</Meta>

        {/* A live region: the recommendation is the one thing on the page that
            changes underneath the reader as upstream controls move, so it is
            announced rather than silently swapped. */}
        <div
          role="status"
          aria-live="polite"
          className={`mt-3 border p-5 ${result.gated ? 'border-onyx/25' : 'border-jetstream'}`}
        >
          <p
            className={`font-sans leading-none tracking-[-0.02em] ${result.gated ? 'text-onyx' : 'text-jetstream'}`}
            style={{ fontSize: result.gated ? '1.85rem' : '2.3rem' }}
          >
            {result.label}
          </p>

          <div className="mt-5 flex flex-wrap items-baseline gap-x-8 gap-y-3">
            <div>
              <span className="label block text-ink-3">Threat score</span>
              <span className="tnum mt-1 block font-mono text-[19px] text-onyx">
                {result.total.toFixed(2)}
                <span className="text-ink-3"> +/- {result.band.toFixed(2)}</span>
              </span>
            </div>
            <div>
              <span className="label block text-ink-3">Confidence</span>
              <span className={`tnum mt-1 block font-mono text-[19px] ${result.gated ? 'text-jetstream' : 'text-onyx'}`}>
                {result.confidence.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Confidence against its gate. A single measure, so a meter, not a chart. */}
          <div className="mt-5">
            <div className="relative h-1.5 w-full bg-cloud-2">
              <div
                className={`absolute inset-y-0 left-0 ${result.gated ? 'bg-jetstream' : 'bg-onyx'}`}
                style={{ width: `${result.confidence * 100}%` }}
              />
              <div className="absolute inset-y-[-4px] w-px bg-onyx/25" style={{ left: `${CONFIDENCE_GATE * 100}%` }} />
            </div>
            <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-3">
              Gate at {CONFIDENCE_GATE.toFixed(2)}, configurable per deployment
            </p>
          </div>
        </div>

        <div className="mt-5 border-l border-onyx/25 pl-4 sm:pl-5">
          <p className="label mb-2 text-ink-2">Rationale, written to the audit log</p>
          <p className="max-w-[52ch] text-[13.5px] leading-relaxed text-ink-2">{rationale({ result, link, atRisk, windowS })}</p>
        </div>

        {result.gated ? (
          <div className="mt-5 border-l border-jetstream pl-4 sm:pl-5">
            <p className="label mb-2 text-jetstream">Why this matters</p>
            <p className="max-w-[52ch] text-[13.5px] leading-relaxed text-ink-2">
              When the system does not know enough, it says so instead of guessing. Almost no student project demonstrates its own
              system declining to act. Lengthen the Spec Finder window on the second slide and the recommendation comes back.
            </p>
          </div>
        ) : null}

        <p className="mt-5 max-w-[52ch] text-[12.5px] leading-relaxed text-ink-3">
          Every recommendation requires human confirmation. Jatayu proposes, an operator disposes, and the override is logged and used as
          training signal for later tuning.
        </p>
      </div>
    </div>
  );
}

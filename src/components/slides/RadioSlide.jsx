import { LINK_CLASSES } from '../../lib/content.js';
import { log10 } from '../../lib/charts.js';
import { Meta } from '../ui/Primitives.jsx';

/**
 * Stage A. Mocked, and the page says so.
 *
 * The toggle is real and it is wired to the live score on the decision slide.
 * That is deliberate: one bit of evidence flips the entire recommendation, and
 * ten seconds of flipping it makes the cost-graduation argument concrete in a
 * way no slide of prose does.
 */

const W = 520;
const H = 96;
const PAD = { l: 34, r: 16, t: 16, b: 28 };
const F0 = 300;
const F1 = 6000;

/* The two ISM allocations a commercial drone link actually lives in. */
const ISM = [
  { lo: 2400, hi: 2483.5, name: '2.4 GHz ISM' },
  { lo: 5725, hi: 5875, name: '5.8 GHz ISM' },
];

const TICKS = [300, 500, 1000, 2000, 4000, 6000];

export default function RadioSlide({ link, onLink, stage }) {
  const sx = log10(F0, F1, PAD.l, W - PAD.r);
  const yTop = PAD.t;
  const yBot = H - PAD.b;

  return (
    <div className="grid gap-9 lg:grid-cols-12 lg:gap-7">
      <div className="lg:col-span-7">
        <Meta>Wideband survey, 300 MHz to 6 GHz</Meta>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="mt-3 w-full border border-onyx/15 bg-cloud-2"
          role="img"
          aria-label={`Spectrum strip from 300 megahertz to 6 gigahertz. The two ISM allocations are shaded. Currently showing the ${link.label} case: ${link.band}.`}
        >
          {/* ISM allocations, always shown, because they are the reference. */}
          {ISM.map((b) => (
            <rect
              key={b.name}
              x={sx(b.lo)}
              y={yTop}
              width={Math.max(sx(b.hi) - sx(b.lo), 2.5)}
              height={yBot - yTop}
              className="fill-onyx/12"
            />
          ))}

          <line x1={PAD.l} y1={yBot} x2={W - PAD.r} y2={yBot} className="stroke-onyx/25" strokeWidth="1" />

          {/* Frequency ticks, log spaced. */}
          {TICKS.map((f) => (
            <g key={f}>
              <line x1={sx(f)} y1={yBot} x2={sx(f)} y2={yBot + 4} className="stroke-ink-3" strokeWidth="1" />
              <text x={sx(f)} y={yBot + 15} textAnchor="middle" className="tnum fill-ink-3 font-mono" style={{ fontSize: 8.5 }}>
                {f >= 1000 ? `${f / 1000} GHz` : `${f} MHz`}
              </text>
            </g>
          ))}

          {/* Emitters currently on the direction-finding bearing. Stem height
              carries no magnitude, so every stem is drawn the same height. */}
          {link.marks.map((f, i) => (
            <g key={`${f}-${i}`}>
              <line x1={sx(f)} y1={yBot} x2={sx(f)} y2={yTop + 5} className="stroke-jetstream" strokeWidth="2" strokeLinecap="round" />
              <circle cx={sx(f)} cy={yTop + 5} r="2.5" className="fill-jetstream" />
            </g>
          ))}

          {link.marks.length === 0 ? (
            <text
              x={(PAD.l + W - PAD.r) / 2}
              y={(yTop + yBot) / 2 + 3}
              textAnchor="middle"
              className="fill-ink-3 font-mono"
              style={{ fontSize: 10, letterSpacing: '0.14em' }}
            >
              NO EMISSION DETECTED
            </text>
          ) : null}
        </svg>

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="block h-2.5 w-2.5 bg-onyx/25" />
            <span className="text-[12px] text-ink-2">ISM allocations</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="block h-2.5 w-[3px] bg-jetstream" />
            <span className="text-[12px] text-ink-2">Emitters on the direction-finding bearing</span>
          </span>
          <span className="font-mono text-[11px] text-ink-3">{link.band}</span>
        </div>

        <div className="mt-6">
          <Meta>Link class attached to the track</Meta>
          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {LINK_CLASSES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onLink(l.id)}
                aria-pressed={l.id === link.id}
                className={`border px-3 py-3 text-left transition-colors duration-300 ${
                  l.id === link.id ? 'border-onyx/25 bg-cloud-2 text-onyx' : 'border-onyx/15 text-ink-3 hover:border-onyx/25 hover:text-ink-2'
                }`}
              >
                <span className="block font-mono text-[11.5px] leading-tight">{l.label}</span>
                <span className={`mt-1 block font-mono text-[10px] ${l.id === link.id ? 'text-ink-2' : 'text-ink-3'}`}>{l.band}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 border border-onyx/15 p-4">
          <p className="text-[13px] leading-relaxed text-onyx">{link.meaning}</p>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-2">{link.implication}</p>
          <p className="mt-3 font-mono text-[11px] text-ink-3">
            Link risk {link.risk.toFixed(2)}. Flows straight into the threat score on the last slide.
          </p>
        </div>
      </div>

      <div className="lg:col-span-5">
        <div className="border-l border-onyx/25 pl-4 sm:pl-5">
          <p className="label mb-2 text-ink-2">Corrected design</p>
          <p className="max-w-[60ch] text-[13.5px] leading-relaxed text-ink-2">
            RF runs in parallel, not as a gate. It contributes an early bearing cue and a link-type attribute on an already confirmed
            track. And RF silent stops being a null result: it means autonomous, which means jamming is useless, which means escalate.
          </p>
        </div>

        <div className="mt-6 border-l border-onyx/25 pl-4 sm:pl-5">
          <p className="label mb-2 text-ink-2">Legal position</p>
          <p className="max-w-[60ch] text-[13.5px] leading-relaxed text-ink-2">{stage.legal}</p>
        </div>
      </div>
    </div>
  );
}

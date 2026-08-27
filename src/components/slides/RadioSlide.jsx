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
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-7">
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

        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="block h-2.5 w-2.5 bg-onyx/25" />
            <span className="text-[12px] text-ink-2">2.4 / 5.8 GHz ISM reference</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="block h-2.5 w-[3px] bg-jetstream" />
            <span className="text-[12px] text-ink-2">Emitters on the DF bearing</span>
          </span>
          <span className="font-mono text-[11px] text-ink-3">{link.band}</span>
        </div>

        <div className="mt-2.5">
          <Meta>Coarse link class attached to the track</Meta>
          <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {LINK_CLASSES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onLink(l.id)}
                aria-pressed={l.id === link.id}
                className={`border px-2.5 py-2 text-left transition-colors duration-300 ${
                  l.id === link.id ? 'border-onyx/25 bg-cloud-2 text-onyx font-semibold' : 'border-onyx/15 text-ink-3 hover:border-onyx/25 hover:text-ink-2'
                }`}
              >
                <span className="block font-mono text-[11px] leading-tight">{l.label}</span>
                <span className={`mt-0.5 block font-mono text-[10px] ${l.id === link.id ? 'text-ink-2' : 'text-ink-3'}`}>{l.band}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2.5 border border-onyx/15 p-2.5">
          <p className="text-[12px] font-semibold leading-snug text-onyx">{link.meaning}</p>
          <p className="mt-1 text-[11.5px] leading-snug text-ink-2">{link.implication}</p>
          <p className="mt-1.5 font-mono text-[11px] font-semibold text-jetstream">
            Link risk factor: {link.risk.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:col-span-5">
        <div className="border-l-2 border-jetstream/50 pl-3">
          <p className="label text-[10px] text-onyx">Evidence channel, not a detection gate</p>
          <p className="mt-1.5 text-[12.5px] leading-snug text-ink-2">
            RF does not confirm the drone — physical sensing does. A wideband survey adds context to a track the kinematic and visual pipeline has already confirmed.
          </p>
        </div>

        <div className="grid gap-1.5">
          {[
            ['Non-ISM ≠ drone', 'Airfields are full of legitimate non-ISM emitters.'],
            ['ISM ≠ drone', 'Commercial Wi-Fi and comms share the same bands.'],
            ['RF-silent ≠ safe', 'A threat may fly autonomous, with no active link.'],
          ].map(([head, body]) => (
            <div key={head} className="border-t border-onyx/15 pt-1.5 first:border-t-0">
              <p className="font-mono text-[11px] font-semibold text-onyx">{head}</p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-ink-3">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { BASE_ASSETS, PERIMETER, SENSOR_SITES, SENSOR_LABEL, centroid } from '../../lib/basemap.js';
import { toPath, fitProjector } from '../../lib/dubins.js';
import { RAMP_4, SURFACE } from '../../lib/charts.js';
import { Meta } from '../ui/Primitives.jsx';

/**
 * Stage F. The registry view of the same notional station.
 *
 * Where the reachability slide shows the envelope, this one shows what the
 * envelope is being tested against: named volumes, criticality weights, and the
 * sensor ring at the spacing Doc 1 section 17.1 gives. Criticality is a
 * magnitude, so it is encoded on a single-hue ramp light to dark, with a scale
 * legend, never on a rainbow.
 */

const VIEW = { w: 400, h: 236 };
/* Fitted to the perimeter, so the plan fills its frame instead of floating in it. */
const project = fitProjector([PERIMETER], VIEW.w, VIEW.h, 0.05);

/* Four criticality bands, mapped to the validated 4-step ordinal ramp. */
const BANDS = [
  { min: 0.9, fill: RAMP_4[0], label: '0.90 and above' },
  { min: 0.8, fill: RAMP_4[1], label: '0.80 to 0.89' },
  { min: 0.7, fill: RAMP_4[2], label: '0.70 to 0.79' },
  { min: 0, fill: RAMP_4[3], label: 'below 0.70' },
];
const bandFor = (c) => BANDS.find((b) => c >= b.min);

const YAML = `assets:
  - id: MUN-01
    name: Munitions storage
    criticality: 0.95
    height_m: 8
    polygon: [[-1080, 380], [-820, 380],
              [-820, 600], [-1080, 600]]
  - id: FUEL-01
    name: Fuel farm
    criticality: 0.90
    height_m: 12
    polygon: [[700, -140], [950, -140],
              [950, 80], [700, 80]]`;

export default function TwinSlide() {
  const unit = project([1000, 0])[0] - project([0, 0])[0];
  const sensorGroups = ['radar', 'eo', 'rf'].map((kind) => ({
    kind,
    count: SENSOR_SITES.filter((s) => s.kind === kind).length,
    label: SENSOR_LABEL[kind],
  }));

  return (
    <div className="grid gap-9 lg:grid-cols-12 lg:gap-7">
      <div className="lg:col-span-7">
        <Meta>Notional station, asset registry view</Meta>

        <svg
          viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
          className="mt-3 w-full border border-onyx/15 bg-cloud-2"
          role="img"
          aria-label="Plan of the notional station showing six named assets shaded by criticality weight, the perimeter, and the sensor ring of three radars, six electro-optical turrets and four RF nodes."
        >
          <path d={toPath(PERIMETER, project)} fill="none" className="stroke-onyx/25" strokeWidth="0.9" />

          {BASE_ASSETS.map((a) => {
            const band = bandFor(a.criticality);
            const [ax, ay] = project(centroid(a.polygon));
            // Label goes fully outside the footprint, on whichever side has
            // room, so it never half-overlaps its own fill.
            const ys = a.polygon.map((pt) => project(pt)[1]);
            const top = Math.min(...ys);
            const bottom = Math.max(...ys);
            const labelY = ay > VIEW.h / 2 ? top - 4 : bottom + 8;
            return (
              <g key={a.id}>
                {/* 2px surface gap between neighbouring fills, never a border. */}
                <path d={toPath(a.polygon, project)} fill={band.fill} fillOpacity="0.9" stroke={SURFACE} strokeWidth="2" />
                <text
                  x={ax}
                  y={labelY}
                  textAnchor="middle"
                  className="fill-ink-2 font-mono"
                  stroke={SURFACE}
                  strokeWidth="2"
                  strokeLinejoin="round"
                  style={{ fontSize: 6.4, letterSpacing: '0.05em', paintOrder: 'stroke' }}
                >
                  {a.id}
                </text>
              </g>
            );
          })}

          {SENSOR_SITES.map((s) => {
            const [sx2, sy2] = project(s.at);
            if (s.kind === 'radar') {
              return <path key={s.id} d={`M${sx2} ${sy2 - 3}L${sx2 + 3} ${sy2}L${sx2} ${sy2 + 3}L${sx2 - 3} ${sy2}Z`} className="fill-onyx" />;
            }
            if (s.kind === 'eo') return <circle key={s.id} cx={sx2} cy={sy2} r="1.9" className="fill-ink-2" />;
            return <rect key={s.id} x={sx2 - 1.6} y={sy2 - 1.6} width="3.2" height="3.2" className="fill-ink-3" />;
          })}

          <g transform={`translate(${VIEW.w - 74}, ${VIEW.h - 12})`}>
            <line x1="0" y1="0" x2={unit / 2} y2="0" className="stroke-ink-3" strokeWidth="1" />
            <line x1="0" y1="-3" x2="0" y2="3" className="stroke-ink-3" strokeWidth="1" />
            <line x1={unit / 2} y1="-3" x2={unit / 2} y2="3" className="stroke-ink-3" strokeWidth="1" />
            <text x={unit / 2 + 5} y="3" className="fill-ink-3 font-mono" style={{ fontSize: 7.5 }}>
              500 m
            </text>
          </g>
        </svg>

        {/* Scale legend for the criticality ramp. Magnitude always gets one. */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="label text-ink-3">Criticality</span>
          {BANDS.map((b) => (
            <span key={b.label} className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="block h-2.5 w-2.5" style={{ background: b.fill }} />
              <span className="tnum text-[11.5px] text-ink-2">{b.label}</span>
            </span>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          {sensorGroups.map((g) => (
            <span key={g.kind} className="inline-flex items-center gap-2">
              <svg width="10" height="10" aria-hidden="true">
                {g.kind === 'radar' ? (
                  <path d="M5 1L9 5L5 9L1 5Z" className="fill-onyx" />
                ) : g.kind === 'eo' ? (
                  <circle cx="5" cy="5" r="2.6" className="fill-ink-2" />
                ) : (
                  <rect x="2.4" y="2.4" width="5.2" height="5.2" className="fill-ink-3" />
                )}
              </svg>
              <span className="text-[11.5px] text-ink-2">
                {g.count} {g.label}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5">
        <div>
          <Meta>The registry is a config file, not code</Meta>
          <pre className="mt-3 overflow-x-auto border border-onyx/15 bg-cloud-2 p-4 font-mono text-[11px] leading-[1.7] text-ink-2">
            <code>{YAML}</code>
          </pre>
          <p className="mt-3 max-w-[46ch] text-[12.5px] leading-relaxed text-ink-3">
            Shown on screen during the demo on purpose. It proves the weights and the geometry are configuration a station commander
            owns, and that nothing about the decision is hardcoded into the engine.
          </p>
        </div>
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { reachableBoundary, pointInPolygon, toPath, fitProjector } from '../lib/dubins.js';
import { envelopeAt } from '../lib/specfinder.js';
import { SURFACE } from '../lib/charts.js';
import { BASE_ASSETS, PERIMETER, SENSOR_SITES, TRACK, probePoints, centroid } from '../lib/basemap.js';

/**
 * The hero visual: a top-down scope over the notional station, with one
 * inbound contact and its computed reachable set.
 *
 * Nothing here is drawn by hand. The perimeter and the asset footprints come
 * out of the registry, the crescents come out of the same Dubins solver the
 * reachability slide uses, and the asset that lights up does so because it
 * geometrically falls inside the 30 second set.
 *
 * One moving part: the radar sweep. It rotates because the radar rotates. Under
 * prefers-reduced-motion it stops and the scope reads as a still.
 */

const W = 400;
const H = 320;
const HORIZONS = [10, 20, 30];

export default function HeroScope() {
  const model = useMemo(() => {
    const env = envelopeAt(6.1);
    const params = { x: TRACK.x, y: TRACK.y, headingRad: TRACK.headingRad, vMax: env.vUpper, rMin: env.rMin };

    const sets = HORIZONS.map((h) => ({ h, poly: reachableBoundary({ ...params, horizonS: h, samples: 84 }) }));
    const outer = sets[sets.length - 1].poly;

    const project = fitProjector([PERIMETER, ...sets.map((s) => s.poly)], W, H, 0.09);

    const assets = BASE_ASSETS.map((a) => ({
      ...a,
      at: centroid(a.polygon),
      atRisk: probePoints(a.polygon).some((p) => pointInPolygon(p, outer)),
    }));

    const nose = [
      TRACK.x + Math.cos(TRACK.headingRad) * env.vUpper * 9,
      TRACK.y + Math.sin(TRACK.headingRad) * env.vUpper * 9,
    ];

    // One world metre in view units, so ring radii stay honest after the fit.
    const unit = project([1000, 0])[0] - project([0, 0])[0];

    return { env, sets, assets, nose, project, unit };
  }, []);

  const { project, unit } = model;
  const [tx, ty] = project([TRACK.x, TRACK.y]);
  const [cx, cy] = project([0, 0]);
  const ring = (m) => (m / 1000) * unit;
  const sweepR = ring(1500);

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`Top-down scope of a notional air station. One inbound contact north west of the field, with its computed 10, 20 and 30 second reachable sets. ${
          model.assets.filter((a) => a.atRisk).length
        } named assets fall inside the 30 second set.`}
      >
        <defs>
          <clipPath id="scope-clip">
            <rect x="0" y="0" width={W} height={H} />
          </clipPath>
        </defs>

        <g clipPath="url(#scope-clip)">
          {/* Range rings, centred on the station. */}
          {[500, 1000, 1500].map((r) => (
            <circle key={r} cx={cx} cy={cy} r={ring(r)} fill="none" stroke="currentColor" className="text-line" strokeWidth="0.5" />
          ))}
          <text x={cx + ring(1000) + 3} y={cy - 2.5} className="fill-ink-3 font-mono" style={{ fontSize: 5, letterSpacing: '0.12em' }}>
            1 KM
          </text>

          {/* Cardinal ticks. */}
          {[0, 90, 180, 270].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={cx + Math.cos(rad) * ring(180)}
                y1={cy - Math.sin(rad) * ring(180)}
                x2={cx + Math.cos(rad) * ring(1560)}
                y2={cy - Math.sin(rad) * ring(1560)}
                stroke="currentColor"
                className="text-line"
                strokeWidth="0.5"
              />
            );
          })}

          {/* The rotating sweep. Transform only, so it stays on the GPU. */}
          <g className="scope-sweep" style={{ transformOrigin: `${cx}px ${cy}px` }}>
            <path
              d={`M${cx} ${cy} L${cx + sweepR} ${cy} A${sweepR} ${sweepR} 0 0 0 ${cx + sweepR * Math.cos(-0.26)} ${
                cy + sweepR * Math.sin(-0.26)
              } Z`}
              className="fill-ink"
              opacity="0.03"
            />
            <line x1={cx} y1={cy} x2={cx + sweepR} y2={cy} stroke="currentColor" className="text-ink-3" strokeWidth="0.5" opacity="0.7" />
          </g>

          <path d={toPath(PERIMETER, project)} fill="none" stroke="currentColor" className="text-line-strong" strokeWidth="0.8" />

          {/* Sensor ring. */}
          {SENSOR_SITES.map((s) => {
            const [sx, sy] = project(s.at);
            if (s.kind === 'radar') {
              return <path key={s.id} d={`M${sx} ${sy - 2.4}L${sx + 2.4} ${sy}L${sx} ${sy + 2.4}L${sx - 2.4} ${sy}Z`} className="fill-ink-2" />;
            }
            if (s.kind === 'eo') return <circle key={s.id} cx={sx} cy={sy} r="1.4" className="fill-ink-3" />;
            return <rect key={s.id} x={sx - 1.2} y={sy - 1.2} width="2.4" height="2.4" className="fill-ink-3" />;
          })}

          {/* Asset footprints. The threatened ones are the single accent. */}
          {model.assets.map((a) => (
            <path
              key={a.id}
              d={toPath(a.polygon, project)}
              className={a.atRisk ? 'fill-signal/16 stroke-signal' : 'fill-ink/8 stroke-ink-3'}
              strokeWidth={a.atRisk ? 0.9 : 0.5}
            />
          ))}

          {/* Reachable sets, nested. Only the outermost carries a fill. */}
          {model.sets.map(({ h, poly }, i) => {
            const outer = i === model.sets.length - 1;
            return (
              <path
                key={h}
                d={toPath(poly, project)}
                className="stroke-ink"
                fill={outer ? 'currentColor' : 'none'}
                fillOpacity={outer ? 0.045 : 0}
                strokeWidth={outer ? 0.85 : 0.5}
                strokeOpacity={outer ? 0.8 : 0.34}
              />
            );
          })}

          {/* Horizon tags, on the outer arc of each crescent. */}
          {model.sets.map(({ h, poly }) => {
            const [lx, ly] = project(poly[Math.round(poly.length * 0.09)]);
            return (
              <text key={h} x={lx + 4} y={ly - 2} className="fill-ink-3 font-mono" style={{ fontSize: 5 }}>
                t+{h}s
              </text>
            );
          })}

          {/* The contact. Labels sit above and left, clear of the crescents. */}
          <line x1={tx} y1={ty} x2={project(model.nose)[0]} y2={project(model.nose)[1]} className="stroke-ink" strokeWidth="0.7" />
          <circle cx={tx} cy={ty} r="3.2" className="fill-canvas stroke-ink" strokeWidth="1.2" />
          <circle cx={tx} cy={ty} r="1.1" className="fill-ink" />
          <text x={tx} y={ty - 10} textAnchor="middle" className="fill-ink font-mono" style={{ fontSize: 5.4, letterSpacing: '0.08em' }}>
            {TRACK.id}
          </text>
          <text x={tx} y={ty - 5.2} textAnchor="middle" className="fill-ink-3 font-mono" style={{ fontSize: 4.6 }}>
            {model.env.vUpper.toFixed(1)} m/s
          </text>

          {/* Identifiers on the assets that are actually inside the set. The
              surface-coloured stroke knocks the label out of whatever it
              crosses, so it stays legible over a set boundary. */}
          {model.assets
            .filter((a) => a.atRisk)
            .map((a) => {
              const [ax, ay] = project(a.at);
              return (
                <text
                  key={a.id}
                  x={ax}
                  y={ay + 2}
                  textAnchor="middle"
                  className="fill-signal font-mono"
                  style={{ fontSize: 5.2, letterSpacing: '0.1em', paintOrder: 'stroke' }}
                  stroke={SURFACE}
                  strokeWidth="2"
                  strokeLinejoin="round"
                >
                  {a.id}
                </text>
              );
            })}
        </g>
      </svg>

      <p className="mt-4 max-w-[48ch] text-[12.5px] leading-relaxed text-ink-3">
        Notional station. The crescents are the set of every point the contact could physically occupy at 10, 20 and 30 seconds. Two
        named assets are flagged because they fall inside the computed set, not because anyone drew them that way.
      </p>

      <style>{`
        .scope-sweep { animation: scope-rotate 8s linear infinite; }
        @keyframes scope-rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .scope-sweep { animation: none; } }
      `}</style>
    </div>
  );
}

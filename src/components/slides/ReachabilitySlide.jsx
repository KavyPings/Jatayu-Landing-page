import { useMemo } from 'react';
import { reachableBoundary, toPath, fitProjector } from '../../lib/dubins.js';
import { BASE_ASSETS, PERIMETER, TRACK, centroid } from '../../lib/basemap.js';
import { SURFACE } from '../../lib/charts.js';
import { Meta } from '../ui/Primitives.jsx';

/**
 * Stage E, tier v0. The closed-form Dubins envelope, computed live.
 *
 * The point Doc 2 section 6.5 calls the killer detail: nothing here is drawn by
 * hand. An asset is flagged because it geometrically falls inside the set. Move
 * the turn radius and the flags change on their own, in front of the panel.
 *
 * Only horizons up to the selected one are drawn. Showing a t+45 outline while
 * the presenter is talking about t+20 is noise, and the nesting reads far more
 * clearly when the selected horizon is the outer edge of the picture.
 */

const W = 420;
const H = 262;

export default function ReachabilitySlide({ vMax, rMin, horizon, onVMax, onRMin, onHorizon, assets, horizons }) {
  const shown = horizons.filter((h) => h <= horizon);

  const { sets, project, saturated } = useMemo(() => {
    const params = { x: TRACK.x, y: TRACK.y, headingRad: TRACK.headingRad, vMax, rMin };
    const built = shown.map((h) => ({ h, poly: reachableBoundary({ ...params, horizonS: h, samples: 90 }) }));
    return {
      sets: built,
      project: fitProjector([PERIMETER, ...built.map((s) => s.poly)], W, H, 0.07),
      saturated: built.some((s) => s.poly.saturated),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vMax, rMin, shown.join()]);

  const atRisk = assets.filter((a) => a.firstReachableS != null && a.firstReachableS <= horizon);
  const clear = assets.filter((a) => !(a.firstReachableS != null && a.firstReachableS <= horizon));

  const unit = project([1000, 0])[0] - project([0, 0])[0];
  const [tx, ty] = project([TRACK.x, TRACK.y]);
  const nose = project([TRACK.x + Math.cos(TRACK.headingRad) * 320, TRACK.y + Math.sin(TRACK.headingRad) * 320]);

  return (
    <div className="grid gap-9 xl:grid-cols-5 xl:gap-8">
      <div className="xl:col-span-3">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full border border-onyx/15 bg-cloud-2"
          role="img"
          aria-label={`Plan view of the notional station with the reachable set at ${horizon} seconds. ${atRisk.length} of ${assets.length} named assets fall inside it.`}
        >
          <g transform={`translate(${W - 84}, ${H - 14})`}>
            <line x1="0" y1="0" x2={unit / 2} y2="0" className="stroke-ink-3" strokeWidth="1" />
            <line x1="0" y1="-3" x2="0" y2="3" className="stroke-ink-3" strokeWidth="1" />
            <line x1={unit / 2} y1="-3" x2={unit / 2} y2="3" className="stroke-ink-3" strokeWidth="1" />
            <text x={unit / 2 + 5} y="3" className="fill-ink-3 font-mono" style={{ fontSize: 7.5 }}>
              500 m
            </text>
          </g>

          <g transform="translate(16, 22)">
            <line x1="0" y1="9" x2="0" y2="-7" className="stroke-ink-3" strokeWidth="1" />
            <path d="M0 -10 L2.8 -4.5 L-2.8 -4.5 Z" className="fill-ink-3" />
            <text x="0" y="18" textAnchor="middle" className="fill-ink-3 font-mono" style={{ fontSize: 7.5 }}>
              N
            </text>
          </g>

          <path d={toPath(PERIMETER, project)} fill="none" className="stroke-onyx/25" strokeWidth="0.9" />

          {BASE_ASSETS.map((a) => {
            const flagged = atRisk.some((r) => r.id === a.id);
            return (
              <path
                key={a.id}
                d={toPath(a.polygon, project)}
                className={flagged ? 'fill-jetstream/16 stroke-jetstream' : 'fill-onyx/6 stroke-ink-3'}
                strokeWidth={flagged ? 1 : 0.55}
              />
            );
          })}

          {/* Nested horizons up to the selection. Only the outermost is filled. */}
          {sets.map(({ h, poly }, i) => {
            const outer = i === sets.length - 1;
            return (
              <path
                key={h}
                d={toPath(poly, project)}
                className="stroke-onyx"
                fill={outer ? 'currentColor' : 'none'}
                fillOpacity={outer ? 0.055 : 0}
                strokeWidth={outer ? 1 : 0.5}
                strokeOpacity={outer ? 0.85 : 0.3}
              />
            );
          })}

          {sets.map(({ h, poly }, i) => {
            const [lx, ly] = project(poly[Math.round(poly.length * 0.09)]);
            const outer = i === sets.length - 1;
            return (
              <text
                key={h}
                x={lx + 4}
                y={ly - 2}
                className={outer ? 'fill-onyx font-mono' : 'fill-ink-3 font-mono'}
                style={{ fontSize: 7 }}
              >
                t+{h}s
              </text>
            );
          })}

          {/* Asset identifiers, offset below each footprint so they never sit
              on a reachable-set boundary. */}
          {BASE_ASSETS.map((a) => {
            const [ax, ay] = project(centroid(a.polygon));
            const flagged = atRisk.some((r) => r.id === a.id);
            return (
              <text
                key={a.id}
                x={ax}
                y={ay + 2.4}
                textAnchor="middle"
                className={flagged ? 'fill-jetstream font-mono' : 'fill-ink-3 font-mono'}
                style={{ fontSize: 6.2, letterSpacing: '0.06em', paintOrder: 'stroke' }}
                stroke={SURFACE}
                strokeWidth="2.2"
                strokeLinejoin="round"
              >
                {a.id}
              </text>
            );
          })}

          <line x1={tx} y1={ty} x2={nose[0]} y2={nose[1]} className="stroke-onyx" strokeWidth="0.8" />
          <circle cx={tx} cy={ty} r="3.4" className="fill-cloud stroke-onyx" strokeWidth="1.3" />
          <circle cx={tx} cy={ty} r="1.2" className="fill-onyx" />
          <text x={tx} y={ty - 8} textAnchor="middle" className="fill-onyx font-mono" style={{ fontSize: 6.4 }}>
            {TRACK.id}
          </text>

          {saturated ? (
            <text x={W / 2} y={14} textAnchor="middle" className="fill-ink-3 font-mono" style={{ fontSize: 7.5 }}>
              horizon saturated: the arc families have closed on themselves
            </text>
          ) : null}
        </svg>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="block h-2.5 w-2.5 border border-jetstream bg-jetstream/20" />
            <span className="text-[12px] text-ink-2">Inside the set at t+{horizon}s</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="block h-2.5 w-2.5 border border-ink-3 bg-onyx/10" />
            <span className="text-[12px] text-ink-2">Clear</span>
          </span>
        </div>
      </div>

      <div className="xl:col-span-2">
        <Meta>Envelope from Stage D</Meta>

        <div className="mt-4 space-y-6">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="rs-v" className="font-mono text-[11.5px] text-ink-2">
                v_max
              </label>
              <span className="tnum font-mono text-[15px] text-onyx">{vMax.toFixed(1)} m/s</span>
            </div>
            <input
              id="rs-v"
              type="range"
              min="12"
              max="55"
              step="0.5"
              value={vMax}
              onChange={(e) => onVMax(Number(e.target.value))}
              className="mt-3 w-full"
            />
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="rs-r" className="font-mono text-[11.5px] text-ink-2">
                R_min
              </label>
              <span className="tnum font-mono text-[15px] text-onyx">{rMin.toFixed(0)} m</span>
            </div>
            <input
              id="rs-r"
              type="range"
              min="60"
              max="600"
              step="5"
              value={rMin}
              onChange={(e) => onRMin(Number(e.target.value))}
              className="mt-3 w-full"
            />
          </div>

          <div>
            <span className="font-mono text-[11.5px] text-ink-2">Horizon</span>
            <div className="mt-3 flex gap-1.5">
              {horizons.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => onHorizon(h)}
                  aria-pressed={h === horizon}
                  className={`flex-1 border px-2 py-2 font-mono text-[11.5px] transition-colors duration-300 ${
                    h === horizon ? 'border-onyx/25 bg-cloud-2 text-onyx' : 'border-onyx/15 text-ink-3 hover:text-ink-2'
                  }`}
                >
                  t+{h}s
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-6 text-[12.5px] leading-relaxed text-ink-3">
          A tighter turn radius fattens the crescent sideways. A higher top speed pushes it further out. The shape is decided by the
          physics, not by anyone drawing a circle.
        </p>

        <div className="mt-7">
          <Meta>Containment result</Meta>
          <ul className="mt-3">
            {atRisk.map((a) => (
              <li key={a.id} className="flex items-baseline justify-between gap-4 border-t border-onyx/15 py-2.5 first:border-t-0">
                <span className="min-w-0 text-[13px] text-jetstream">{a.name}</span>
                <span className="tnum shrink-0 font-mono text-[12px] text-jetstream">reachable at {a.firstReachableS.toFixed(1)} s</span>
              </li>
            ))}
            {clear.map((a) => (
              <li key={a.id} className="flex items-baseline justify-between gap-4 border-t border-onyx/15 py-2.5">
                <span className="min-w-0 text-[13px] text-ink-3">{a.name}</span>
                <span className="shrink-0 font-mono text-[12px] text-ink-3">
                  {a.firstReachableS == null ? 'clear' : `${a.firstReachableS.toFixed(1)} s`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

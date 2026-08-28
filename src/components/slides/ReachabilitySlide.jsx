import { useMemo } from 'react';
import { Gauge, Path, Polygon, Target } from '@phosphor-icons/react';
import { reachableBoundary, toPath, fitProjector } from '../../lib/dubins.js';
import { BASE_ASSETS, PERIMETER, TRACK, centroid } from '../../lib/basemap.js';
import { ACCENT, NEUTRAL, SURFACE } from '../../lib/charts.js';
import { Meta } from '../ui/Primitives.jsx';
import { Flow } from '../ui/Flow.jsx';
import { useBoxSize } from '../../hooks/useBoxSize.js';

/**
 * Stage E, tier v0. The closed-form Dubins envelope, computed live.
 *
 * Nothing here is drawn by hand: an asset is flagged because it geometrically
 * falls inside the computed set.
 *
 * The envelope is read-only. It is measured by Stage D, and letting a presenter
 * drag it by hand invited the question the panel exists to answer -- whether
 * the shape is a result or a setting. The horizon stays selectable because it
 * is a question the operator genuinely asks, not a parameter of the drone.
 *
 * Only horizons up to the selected one are drawn. Showing a t+45 outline while
 * the presenter is talking about t+20 is noise, and the nesting reads far more
 * clearly when the selected horizon is the outer edge of the picture.
 */

/* The plan is drawn into whatever box the panel gives it. `W` is a fixed
   drawing width and `H` follows the measured aspect, so the map fills the
   column instead of letterboxing inside it. */
const W = 420;

export default function ReachabilitySlide({ vMax, rMin, horizon, onHorizon, assets, horizons }) {
  const [mapRef, mapBox] = useBoxSize({ w: 420, h: 260 });
  const H = Math.round((W * mapBox.h) / mapBox.w);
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
  }, [vMax, rMin, shown.join(), H]);

  /* Area of the reachable set at each horizon. Shoelace on the same polygon the
     map draws, so the bars and the picture can never disagree. */
  const growth = useMemo(() => {
    const params = { x: TRACK.x, y: TRACK.y, headingRad: TRACK.headingRad, vMax, rMin };
    return horizons.map((h) => {
      const poly = reachableBoundary({ ...params, horizonS: h, samples: 90 });
      let a2 = 0;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        a2 += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
      }
      const area = Math.abs(a2) / 2;
      const km2 = area / 1e6;
      return { h, area, km2: km2 < 1 ? km2.toFixed(2) : km2.toFixed(1) };
    });
  }, [vMax, rMin, horizons]);
  const maxArea = Math.max(...growth.map((g) => g.area));

  const atRisk = assets.filter((a) => a.firstReachableS != null && a.firstReachableS <= horizon);
  const clear = assets.filter((a) => !(a.firstReachableS != null && a.firstReachableS <= horizon));

  const unit = project([1000, 0])[0] - project([0, 0])[0];
  const [tx, ty] = project([TRACK.x, TRACK.y]);
  const nose = project([TRACK.x + Math.cos(TRACK.headingRad) * 320, TRACK.y + Math.sin(TRACK.headingRad) * 320]);

  return (
    <div className="grid h-full min-h-0 gap-4 xl:grid-cols-5 xl:gap-8">
      <div ref={mapRef} className="flex min-h-0 flex-col xl:col-span-3">
        <svg
          preserveAspectRatio="xMidYMid meet"
          viewBox={`0 0 ${W} ${H}`}
          className="min-h-0 w-full flex-1 border border-onyx/15 bg-cloud-2"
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

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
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

      <div className="flex min-h-0 flex-col xl:col-span-2">
        <Flow
          title="Stage E chain"
          steps={[
            { icon: Gauge, label: 'Envelope', sub: 'from Stage D' },
            { icon: Path, label: 'Dubins', sub: 'bang-bang extremals', accent: true },
            { icon: Polygon, label: 'Level set', sub: 'boundary at t+N', accent: true },
            { icon: Target, label: 'Containment', sub: 'assets at risk', accent: true },
          ]}
        />

        <div className="mt-3 border-t border-onyx/15 pt-2.5">
          <Meta className="text-ink-3">Envelope, measured by Stage D</Meta>
          <dl className="mt-1.5 grid grid-cols-3 gap-2">
            {[
              ['v_max', `${vMax.toFixed(1)}`, 'm/s'],
              ['R_min', `${rMin.toFixed(0)}`, 'm'],
              ['horizon', `${horizon}`, 's'],
            ].map(([k, v, u]) => (
              <div key={k}>
                <dt className="font-mono text-[10px] text-ink-3">{k}</dt>
                <dd className="tnum font-mono text-[14px] font-semibold leading-tight text-onyx">
                  {v}
                  <span className="ml-0.5 text-[9.5px] font-normal text-ink-3">{u}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-2.5">
          <span className="font-mono text-[10.5px] text-ink-2">Horizon</span>
          <div className="mt-1.5 flex gap-1.5">
            {horizons.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => onHorizon(h)}
                aria-pressed={h === horizon}
                className={`flex-1 border px-1.5 py-1 font-mono text-[11px] transition-colors duration-300 ${
                  h === horizon ? 'border-onyx/25 bg-cloud-2 font-semibold text-onyx' : 'border-onyx/15 text-ink-3 hover:text-ink-2'
                }`}
              >
                t+{h}s
              </button>
            ))}
          </div>
        </div>

        {/* How fast the threatened area grows with the horizon. This is the
            reason a decision cannot wait: the set does not grow linearly. */}
        <div className="mt-3 flex min-h-0 flex-1 flex-col border-t border-onyx/15 pt-2.5">
          <Meta className="text-ink-3">Set area against horizon</Meta>
          <div className="mt-2 flex min-h-[46px] flex-1 items-end gap-1.5">
            {growth.map((g) => (
              <div key={g.h} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <span className={`tnum font-mono text-[9px] ${g.h === horizon ? 'text-jetstream' : 'text-ink-3'}`}>{g.km2}</span>
                <div
                  className="w-full"
                  style={{
                    height: `max(2px, ${(g.area / maxArea) * 100}%)`,
                    background: g.h === horizon ? ACCENT : NEUTRAL,
                    opacity: g.h === horizon ? 1 : 0.4,
                  }}
                />
                <span className={`font-mono text-[9px] ${g.h === horizon ? 'font-semibold text-jetstream' : 'text-ink-3'}`}>{g.h}s</span>
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[10px] leading-snug text-ink-3">Square kilometres the contact could occupy. Waiting costs area.</p>
        </div>

        <div className="mt-3 border-t border-onyx/15 pt-2.5">
          <Meta className="text-ink-3">Containment at t+{horizon}s</Meta>
          <ul className="mt-1.5">
            {atRisk.map((a) => (
              <li key={a.id} className="flex items-baseline justify-between gap-3 py-[3px]">
                <span className="min-w-0 truncate text-[11.5px] font-semibold text-jetstream">{a.name}</span>
                <span className="tnum shrink-0 font-mono text-[10.5px] text-jetstream">t+{a.firstReachableS.toFixed(1)}s</span>
              </li>
            ))}
            {atRisk.length === 0 ? <li className="py-[3px] text-[11.5px] text-ink-3">No named asset inside the set.</li> : null}
            <li className="mt-1 border-t border-onyx/15 pt-1 text-[10.5px] text-ink-3">
              {clear.length} of {assets.length} assets clear at this horizon
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowsOut, Buildings, CubeTransparent, MapTrifold, Polygon, ShieldWarning, X } from '@phosphor-icons/react';
import { BASE_ASSETS, PERIMETER, SENSOR_SITES, SENSOR_LABEL, centroid } from '../../lib/basemap.js';
import { toPath, fitProjector } from '../../lib/dubins.js';
import { RAMP_ORDINAL_4, SURFACE } from '../../lib/charts.js';
import { Meta } from '../ui/Primitives.jsx';
import { Flow } from '../ui/Flow.jsx';
import { useBoxSize } from '../../hooks/useBoxSize.js';

/* The interactive twin ships as a static asset in /public, so it resolves the
   same over the dev server and the file:// production build. It is a self-
   contained WebGL page with three.js vendored locally, so it runs with no
   network — the same constraint the deck itself is built for. The iframe is
   mounted only on launch, so its second WebGL context never competes with the
   deck backdrop during the talk. */
const TWIN_URL = `${import.meta.env.BASE_URL}twin/index.html`;
const TWIN_POSTER = `${import.meta.env.BASE_URL}twin/poster.png`;

/**
 * Stage F. The registry view of the same notional station.
 *
 * Where the reachability slide shows the envelope, this one shows what the
 * envelope is being tested against: named volumes, criticality weights, and the
 * sensor ring at the spacing Doc 1 section 17.1 gives. Criticality is a
 * magnitude, so it is encoded on a single-hue ramp light to dark, with a scale
 * legend, never on a rainbow.
 */

/* Drawing width is fixed; height follows the measured column, so the plan
   fills the space rather than letterboxing inside it. */
const VIEW_W = 400;
/* Fitted to the perimeter, so the plan fills its frame instead of floating in it. */

/* Four criticality bands, mapped to the validated 4-step ordinal ramp. */
const BANDS = [
  { min: 0.9, fill: RAMP_ORDINAL_4[0], label: '0.90 and above' },
  { min: 0.8, fill: RAMP_ORDINAL_4[1], label: '0.80 to 0.89' },
  { min: 0.7, fill: RAMP_ORDINAL_4[2], label: '0.70 to 0.79' },
  { min: 0, fill: RAMP_ORDINAL_4[3], label: 'below 0.70' },
];
const bandFor = (c) => BANDS.find((b) => c >= b.min);

/** Fullscreen, on-demand mount of the interactive twin. Portalled to the body
    so the deck's transformed track does not become its containing block. */
function TwinViewer({ onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      // Keep arrows/space from reaching the deck while the viewer is up.
      e.stopPropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-onyx/95 backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-cloud/15 px-5 py-2.5">
        <span className="label text-cloud/80">AEGIS-D · Interactive digital twin · runs offline</span>
        <button
          type="button"
          onClick={onClose}
          className="ghost-cloud inline-flex items-center gap-2 px-3 py-1.5"
          aria-label="Close the interactive twin"
        >
          <X size={14} weight="bold" aria-hidden="true" />
          <span className="label">Close</span>
        </button>
      </div>
      <iframe src={TWIN_URL} title="AEGIS-D interactive digital twin" className="min-h-0 w-full flex-1 border-0 bg-onyx" />
    </div>,
    document.body,
  );
}

export default function TwinSlide() {
  const [mapRef, mapBox] = useBoxSize({ w: 400, h: 260 });
  const VIEW = { w: VIEW_W, h: Math.round((VIEW_W * mapBox.h) / mapBox.w) };
  const project = fitProjector([PERIMETER], VIEW.w, VIEW.h, 0.05);
  const [viewerOpen, setViewerOpen] = useState(false);
  const unit = project([1000, 0])[0] - project([0, 0])[0];
  const sensorGroups = ['radar', 'eo', 'rf'].map((kind) => ({
    kind,
    count: SENSOR_SITES.filter((s) => s.kind === kind).length,
    label: SENSOR_LABEL[kind],
  }));

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <Flow
        title="Stage F chain"
        steps={[
          { icon: MapTrifold, label: 'Survey', sub: 'terrain, photogrammetry' },
          { icon: Buildings, label: 'Registry', sub: 'named volumes', accent: true },
          { icon: Polygon, label: 'Intersect', sub: 'set against asset', accent: true },
          { icon: ShieldWarning, label: 'At risk', sub: 'plus time to reach', accent: true },
        ]}
        note="The registry is a config file the station commander owns. Nothing about the decision is hardcoded into the engine."
      />

    <div className="grid min-h-0 flex-1 gap-6 lg:grid-cols-12 lg:gap-7">

      <div className="flex min-h-0 flex-col lg:col-span-7">
        <Meta>Notional station, asset registry view</Meta>

        <svg
          preserveAspectRatio="xMidYMid meet"
          viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
          ref={mapRef}
          className="mt-3 min-h-0 w-full flex-1 border border-onyx/15 bg-cloud-2"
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
        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span className="label text-ink-3">Criticality</span>
          {BANDS.map((b) => (
            <span key={b.label} className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="block h-2.5 w-2.5" style={{ background: b.fill }} />
              <span className="tnum text-[11.5px] text-ink-2">{b.label}</span>
            </span>
          ))}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5">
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
        <Meta>Interactive 3D twin</Meta>
        <button
          type="button"
          onClick={() => setViewerOpen(true)}
          className="group relative mt-2.5 block w-full overflow-hidden border border-onyx/20 bg-cloud-2"
          aria-label="Launch the interactive 3D digital twin"
        >
          <img
            src={TWIN_POSTER}
            alt="Perspective view of the notional base in the 3D digital twin: hangars, runway, fuel tanks and the perimeter fence."
            className="block w-full"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-onyx/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            <span className="inline-flex items-center gap-2 border border-cloud/70 bg-onyx/70 px-3.5 py-2 text-cloud">
              <ArrowsOut size={14} weight="bold" aria-hidden="true" />
              <span className="label">Launch interactive twin</span>
            </span>
          </span>
        </button>
        <p className="mt-2 flex items-start gap-1.5 text-[11.5px] leading-snug text-ink-3">
          <CubeTransparent size={14} weight="light" aria-hidden="true" className="mt-0.5 shrink-0 text-ink-2" />
          <span>Live WebGL model of the notional base. Drag to rotate, scroll to zoom, click an asset to inspect. Vendored three.js, runs with no network.</span>
        </p>
      </div>

      {viewerOpen ? <TwinViewer onClose={() => setViewerOpen(false)} /> : null}
    </div>
    </div>
  );
}

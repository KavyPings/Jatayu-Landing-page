import { useMemo, useState } from 'react';
import { Compass, Crosshair, FunnelSimple, Gauge, Play, RadioButton } from '@phosphor-icons/react';
import { convergence, envelopeAt, SENSORS, TRUTH } from '../../lib/specfinder.js';
import { ACCENT, NEUTRAL, SURFACE, bandPath, linePath, linear } from '../../lib/charts.js';
import { Figure, LegendKey, Meta } from '../ui/Primitives.jsx';
import { Flow } from '../ui/Flow.jsx';
import SpecFinderViewer from './SpecFinderViewer.jsx';

/**
 * Stage D. The figure Doc 2 calls the most persuasive single panel in the whole
 * presentation: a fused estimate converging on a known truth with a shrinking
 * band, beside a monocular-only estimate that never converges because scale is
 * unobservable from bearing alone.
 */

const W = 520;
const H = 206;
const PAD = { t: 16, r: 70, b: 30, l: 38 };
const Y = [13, 50];

export default function SpecFinderSlide({ windowS, onWindowChange }) {
  const [hover, setHover] = useState(null);
  const [demoOpen, setDemoOpen] = useState(false);
  const data = useMemo(() => convergence({ tMax: 8, step: 0.1 }), []);
  const env = envelopeAt(windowS);

  const sx = linear(1, 8, PAD.l, W - PAD.r);
  const sy = linear(Y[0], Y[1], H - PAD.b, PAD.t);

  const fusedPts = data.fused.map((d) => [sx(d.t), sy(d.v)]);
  const hiPts = data.fused.map((d) => [sx(d.t), sy(Math.min(d.hi, Y[1]))]);
  const loPts = data.fused.map((d) => [sx(d.t), sy(Math.max(d.lo, Y[0]))]);
  const monoPts = data.mono.map((d) => [sx(d.t), sy(Math.min(Math.max(d.v, Y[0]), Y[1]))]);

  const endF = data.fused[data.fused.length - 1];
  const endM = data.mono[data.mono.length - 1];

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const t = Math.max(1, Math.min(8, 1 + ((px - PAD.l) / (W - PAD.r - PAD.l)) * 7));
    const i = Math.max(0, Math.min(data.fused.length - 1, Math.round((t - 1) / 0.1)));
    setHover(i);
  };

  const hoverF = hover == null ? null : data.fused[hover];
  const hoverM = hover == null ? null : data.mono[hover];

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* What the stage actually does, before the figure that proves it. The
          fusion node is the whole point: neither sensor alone gets there. */}
      <Flow
        title="Stage D chain"
        steps={[
          { icon: RadioButton, label: 'Radar', sub: 'range, 15 Hz' },
          { icon: Compass, label: 'Camera', sub: 'bearing, 60 Hz' },
          { icon: Crosshair, label: 'ENU fuse', sub: '3D position', accent: true },
          { icon: FunnelSimple, label: 'IMM filter', sub: 'CV / CA / CT', accent: true },
          { icon: Gauge, label: 'Envelope', sub: 'v, R_min, climb', accent: true },
        ]}
        note="A camera measures bearing, not speed. Radar supplies the range that resolves the scale, and only the fusion gives a 3D velocity."
      />

    <div className="grid min-h-0 flex-1 content-center gap-6 xl:grid-cols-5 xl:gap-8">

      <div className="flex min-h-0 flex-col xl:col-span-3">
        <Figure
          provisional
          title="Estimated maximum speed against a known ground truth"
          caption="Ground truth 30.0 m/s. Fused radar range and camera bearing; the shaded 95% band narrows as the observation window grows."
                  >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full touch-none"
            onMouseMove={onMove}
            onMouseLeave={() => setHover(null)}
            role="img"
            aria-label="Line chart. The fused radar and camera estimate converges on 30 metres per second with a narrowing confidence band. The monocular-only estimate drifts and never converges."
          >
            {/* Gridlines. Solid hairlines, one step off the surface, never dashed. */}
            {[20, 30, 40].map((v) => (
              <g key={v}>
                <line x1={PAD.l} y1={sy(v)} x2={W - PAD.r} y2={sy(v)} stroke="currentColor" className="text-onyx/12" strokeWidth="1" />
                <text x={PAD.l - 8} y={sy(v) + 3.5} textAnchor="end" className="tnum fill-ink-3 font-mono" style={{ fontSize: 10 }}>
                  {v}
                </text>
              </g>
            ))}
            {[1, 2, 4, 6, 8].map((t) => (
              <text key={t} x={sx(t)} y={H - PAD.b + 15} textAnchor="middle" className="tnum fill-ink-3 font-mono" style={{ fontSize: 10 }}>
                {t}
              </text>
            ))}
            <text x={PAD.l - 8} y={PAD.t - 3} textAnchor="end" className="fill-ink-3 font-mono" style={{ fontSize: 9.5 }}>
              m/s
            </text>
            <text x={(PAD.l + W - PAD.r) / 2} y={H - 2} textAnchor="middle" className="fill-ink-3 font-mono" style={{ fontSize: 9.5 }}>
              observation window, seconds
            </text>

            {/* Ground truth reference. */}
            <line x1={PAD.l} y1={sy(TRUTH.vMax)} x2={W - PAD.r} y2={sy(TRUTH.vMax)} className="stroke-ink-2" strokeWidth="1.5" />

            {/* Fused 95 percent band. A wash, never a saturated block. */}
            <path d={bandPath(hiPts, loPts)} fill={ACCENT} fillOpacity="0.06" />

            {/* Monocular. De-emphasised, because it is the failure case. */}
            <path d={linePath(monoPts)} fill="none" stroke={NEUTRAL} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            {/* Fused. The story series carries the accent. */}
            <path d={linePath(fusedPts)} fill="none" stroke={ACCENT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

            {/* The window currently selected by the slider. */}
            <line x1={sx(windowS)} y1={PAD.t} x2={sx(windowS)} y2={H - PAD.b} className="stroke-onyx" strokeWidth="1" strokeOpacity="0.45" />
            <text x={sx(windowS)} y={PAD.t - 3} textAnchor="middle" className="fill-onyx font-mono" style={{ fontSize: 9.5 }}>
              {windowS.toFixed(1)}s
            </text>

            {/* End markers, with a 2px surface ring so they stay legible. */}
            <circle cx={sx(endM.t)} cy={sy(endM.v)} r="4" fill={NEUTRAL} stroke={SURFACE} strokeWidth="2" />
            <circle cx={sx(endF.t)} cy={sy(endF.v)} r="4" fill={ACCENT} stroke={SURFACE} strokeWidth="2" />
            <text x={sx(endF.t) + 9} y={sy(endF.v) + 3.5} className="tnum fill-onyx font-mono" style={{ fontSize: 10 }}>
              {endF.v.toFixed(1)}
            </text>
            <text x={sx(endM.t) + 9} y={sy(endM.v) + 3.5} className="tnum fill-ink-3 font-mono" style={{ fontSize: 10 }}>
              {endM.v.toFixed(1)}
            </text>

            {/* Crosshair readout. Never the only route to a value. */}
            {hoverF ? (
              <g>
                <line x1={sx(hoverF.t)} y1={PAD.t} x2={sx(hoverF.t)} y2={H - PAD.b} className="stroke-ink-3" strokeWidth="1" />
                <circle cx={sx(hoverF.t)} cy={sy(hoverF.v)} r="4" fill={ACCENT} stroke={SURFACE} strokeWidth="2" />
                <circle cx={sx(hoverM.t)} cy={sy(hoverM.v)} r="4" fill={NEUTRAL} stroke={SURFACE} strokeWidth="2" />
                <g transform={`translate(${Math.min(sx(hoverF.t) + 10, W - PAD.r - 96)}, ${PAD.t + 6})`}>
                  <rect width="104" height="46" className="fill-cloud stroke-onyx/25" strokeWidth="1" />
                  <text x="8" y="15" className="tnum fill-onyx font-mono" style={{ fontSize: 10 }}>
                    {hoverF.t.toFixed(1)} s window
                  </text>
                  <text x="8" y="28" className="tnum fill-ink-2 font-mono" style={{ fontSize: 10 }}>
                    fused {hoverF.v.toFixed(1)}
                  </text>
                  <text x="8" y="40" className="tnum fill-ink-2 font-mono" style={{ fontSize: 10 }}>
                    mono {hoverM.v.toFixed(1)}
                  </text>
                </g>
              </g>
            ) : null}
          </svg>
        </Figure>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <LegendKey color={ACCENT}>Radar and camera, fused</LegendKey>
          <LegendKey color={NEUTRAL}>Monocular camera only</LegendKey>
          <LegendKey color="#a9aeb4">Ground truth, 30.0 m/s</LegendKey>
        </div>
      </div>

      <div className="xl:col-span-2">
        <Meta>Observation window</Meta>
        <div className="mt-2 flex items-baseline gap-3">
          <span className="tnum font-mono text-[26px] leading-none text-onyx">{windowS.toFixed(1)}</span>
          <span className="font-mono text-[11.5px] text-ink-3">seconds</span>
        </div>
        <input
          type="range"
          min="1"
          max="8"
          step="0.1"
          value={windowS}
          onChange={(e) => onWindowChange(Number(e.target.value))}
          aria-label="Spec Finder observation window, seconds"
          className="mt-2.5 w-full"
        />

        <div className="mt-3.5">
          <Meta>Motion model · IMM</Meta>
          <div className="mt-2 space-y-1.5">
            {[
              ['Coordinated turn', 0.75],
              ['Const. acceleration', 0.17],
              ['Const. velocity', 0.08],
            ].map(([name, p]) => {
              const top = p >= 0.5;
              return (
                <div key={name}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[11px] text-ink-2">{name}</span>
                    <span className={`tnum font-mono text-[11.5px] font-semibold ${top ? 'text-jetstream' : 'text-ink-3'}`}>{p.toFixed(2)}</span>
                  </div>
                  <div className="relative mt-1 h-1.5 w-full bg-onyx/8">
                    <div className="absolute inset-y-0 left-0" style={{ width: `${p * 100}%`, background: top ? ACCENT : NEUTRAL, opacity: top ? 1 : 0.5 }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-1.5 font-mono text-[10px] leading-snug text-ink-3">Illustrative. Best fit: coordinated turn.</p>
        </div>

        <Meta className="mt-3.5 block">Estimated envelope → reachability</Meta>
        <dl className="mt-1.5">
          {[
            ['v_max (upper 95%)', `${env.vUpper.toFixed(1)} m/s`],
            ['R_min (turn radius)', `${env.rMin.toFixed(0)} m`],
            ['Fused confidence', env.confidence.toFixed(2)],
          ].map(([k, v], i) => (
            <div key={k} className={`flex items-baseline justify-between gap-3 py-1.5 ${i === 0 ? '' : 'border-t border-onyx/15'}`}>
              <dt className="font-mono text-[11px] text-ink-2">{k}</dt>
              <dd className="tnum font-mono text-[12px] font-semibold text-onyx">{v}</dd>
            </div>
          ))}
        </dl>

        <button
          type="button"
          onClick={() => setDemoOpen(true)}
          className="ghost group mt-3.5 inline-flex w-full items-center justify-center gap-2 px-3 py-2"
        >
          <Play size={13} weight="fill" aria-hidden="true" className="text-jetstream" />
          <span className="label">Launch live IMM-EKF simulation</span>
        </button>
      </div>

      {demoOpen ? <SpecFinderViewer onClose={() => setDemoOpen(false)} /> : null}
    </div>
    </div>
  );
}

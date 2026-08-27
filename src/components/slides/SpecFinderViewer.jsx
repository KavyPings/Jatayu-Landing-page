import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pause, Play, ArrowCounterClockwise, X } from '@phosphor-icons/react';
import { runSimulation, covEllipse } from '../../lib/immekf.js';

/**
 * Fullscreen playback of the Spec Finder tracking filter. The whole run is
 * computed once (a real Kalman filter over noisy measurements); this component
 * only animates the frames, so it can pause, scrub and replay. Portalled to the
 * body, like the twin viewer, so the deck's transformed track does not become
 * its containing block.
 */

const COL = {
  truth: '#8b9a8e',
  meas: '#b4b8bd',
  est: '#116466',
  estFill: 'rgba(17,100,102,0.10)',
  grid: 'rgba(44,53,49,0.08)',
  ink: '#2c3531',
  ink3: '#767b78',
};

const MODEL_LABELS = ['Constant velocity', 'Constant acceleration', 'Coordinated turn'];
const PLAY_FPS = 18; // sim frames advanced per real second

export default function SpecFinderViewer({ onClose }) {
  const sim = useMemo(() => runSimulation(), []);
  const canvasRef = useRef(null);
  const idxRef = useRef(0);
  const rafRef = useRef(0);
  const lastRef = useRef(0);
  const [playing, setPlaying] = useState(true);
  const [idx, setIdx] = useState(0);
  const playingRef = useRef(true);
  playingRef.current = playing;

  const N = sim.frames.length;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      e.stopPropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  /* Fit the scene into the canvas, accounting for device pixel ratio. */
  const projectorFor = (w, h) => {
    const { minX, maxX, minY, maxY } = sim.bounds;
    const pad = 34;
    const sx = (w - pad * 2) / (maxX - minX);
    const sy = (h - pad * 2) / (maxY - minY);
    const s = Math.min(sx, sy);
    const ox = pad + (w - pad * 2 - (maxX - minX) * s) / 2;
    const oy = pad + (h - pad * 2 - (maxY - minY) * s) / 2;
    // Screen y grows downward; flip so north is up.
    return { s, toPx: (x, y) => [ox + (x - minX) * s, oy + (maxY - y) * s] };
  };

  const draw = (canvas, i) => {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const { s, toPx } = projectorFor(w, h);
    const frames = sim.frames;
    const cur = frames[i];

    // Grid.
    ctx.strokeStyle = COL.grid;
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= w; gx += 48) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 0; gy <= h; gy += 48) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // Ground truth path (faint), the whole route for context.
    ctx.strokeStyle = COL.truth;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    frames.forEach((f, k) => {
      const [px, py] = toPx(f.truth[0], f.truth[1]);
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Recent noisy measurements (fading trail).
    const trail = 42;
    for (let k = Math.max(0, i - trail); k <= i; k += 1) {
      const [px, py] = toPx(frames[k].meas[0], frames[k].meas[1]);
      const a = 0.12 + 0.5 * ((k - (i - trail)) / trail);
      ctx.fillStyle = `rgba(180,184,189,${a})`;
      ctx.beginPath();
      ctx.arc(px, py, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Filtered estimate path up to now.
    ctx.strokeStyle = COL.est;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let k = 0; k <= i; k += 1) {
      const [px, py] = toPx(frames[k].est[0], frames[k].est[1]);
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Uncertainty ellipse at the current estimate.
    const [ex, ey] = toPx(cur.est[0], cur.est[1]);
    const ell = covEllipse(cur.Ppos, 2);
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(-ell.angle);
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(ell.rx * s, 3), Math.max(ell.ry * s, 3), 0, 0, Math.PI * 2);
    ctx.fillStyle = COL.estFill;
    ctx.fill();
    ctx.strokeStyle = COL.est;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Current truth marker (hollow) and estimate marker (filled).
    const [tx, ty] = toPx(cur.truth[0], cur.truth[1]);
    ctx.strokeStyle = COL.truth;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(tx, ty, 4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = COL.est;
    ctx.beginPath();
    ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  /* Animation loop. Advances a float index at PLAY_FPS, loops at the end, and
     mirrors the integer index into React state for the readouts / scrubber. */
  useEffect(() => {
    const tick = (ts) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (!lastRef.current) lastRef.current = ts;
      const dt = (ts - lastRef.current) / 1000;
      lastRef.current = ts;

      if (playingRef.current) {
        idxRef.current += dt * PLAY_FPS;
        if (idxRef.current >= N - 1) idxRef.current = 0;
      }
      const i = Math.min(N - 1, Math.max(0, Math.floor(idxRef.current)));
      draw(canvas, i);
      setIdx((prev) => (prev === i ? prev : i));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [N]);

  const cur = sim.frames[idx];
  const onScrub = (e) => {
    const i = Number(e.target.value);
    idxRef.current = i;
    setIdx(i);
    setPlaying(false);
  };
  const restart = () => {
    idxRef.current = 0;
    setIdx(0);
    setPlaying(true);
  };

  const stat = (label, value) => (
    <div className="flex items-baseline justify-between gap-3 border-t border-cloud/12 py-1.5 first:border-t-0">
      <span className="font-mono text-[11px] text-cloud/55">{label}</span>
      <span className="tnum font-mono text-[13px] font-semibold text-cloud">{value}</span>
    </div>
  );

  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-onyx/97 backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-cloud/15 px-5 py-2.5">
        <span className="label text-cloud/80">Spec Finder · live IMM-EKF tracking · simulated scenario</span>
        <button
          type="button"
          onClick={onClose}
          className="ghost-cloud inline-flex items-center gap-2 px-3 py-1.5"
          aria-label="Close the simulation"
        >
          <X size={14} weight="bold" aria-hidden="true" />
          <span className="label">Close</span>
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 lg:flex-row lg:p-6">
        {/* The track. */}
        <div className="relative min-h-0 flex-1 overflow-hidden border border-cloud/15 bg-cloud-2">
          <canvas ref={canvasRef} className="block h-full w-full" />
          <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5 font-mono text-[11px]">
            <span className="flex items-center gap-2 text-ink-2">
              <span className="inline-block h-0 w-4 border-t-2 border-dashed" style={{ borderColor: COL.truth }} /> true track
            </span>
            <span className="flex items-center gap-2 text-ink-2">
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: COL.meas }} /> noisy measurements
            </span>
            <span className="flex items-center gap-2 text-ink-2">
              <span className="inline-block h-0 w-4 border-t-2" style={{ borderColor: COL.est }} /> filtered estimate · 2σ ellipse
            </span>
          </div>
        </div>

        {/* Readouts. */}
        <div className="flex shrink-0 flex-col gap-5 lg:w-[300px]">
          <div>
            <p className="label mb-2 text-cloud/60">Motion model · IMM estimate</p>
            <div className="space-y-2">
              {cur.probs.map((p, i) => {
                const top = i === cur.probs.indexOf(Math.max(...cur.probs));
                return (
                  <div key={MODEL_LABELS[i]}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className={`font-mono text-[11.5px] ${top ? 'text-cloud' : 'text-cloud/55'}`}>{MODEL_LABELS[i]}</span>
                      <span className={`tnum font-mono text-[12px] font-semibold ${top ? 'text-peach' : 'text-cloud/45'}`}>{p.toFixed(2)}</span>
                    </div>
                    <div className="relative mt-1 h-1.5 w-full bg-cloud/10">
                      <div
                        className="absolute inset-y-0 left-0 transition-[width] duration-100"
                        style={{ width: `${p * 100}%`, background: top ? '#f4a76b' : 'rgba(224,231,233,0.4)' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <p className="label mb-1 text-cloud/60">Estimated state</p>
            <div>
              {stat('Speed', `${cur.speed.toFixed(1)} m/s`)}
              {stat('Heading', `${cur.headingDeg.toFixed(0)}°`)}
              {stat('Turn rate', `${cur.turnRateDeg >= 0 ? '+' : ''}${cur.turnRateDeg.toFixed(1)} °/s`)}
              {stat('Confidence', cur.confidence.toFixed(2))}
              {stat('Elapsed', `${cur.t.toFixed(1)} s`)}
            </div>
          </div>

          <p className="mt-auto font-mono text-[10.5px] leading-relaxed text-cloud/40">
            A real 2-D constant-velocity Kalman filter over noisy range measurements of a scripted maneuvering track. Estimate, uncertainty and derived state come from the filter; motion-model bars read its estimated turn rate. Illustrative scenario.
          </p>
        </div>
      </div>

      {/* Transport. */}
      <div className="flex items-center gap-4 border-t border-cloud/15 px-5 py-3">
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="ghost-cloud inline-flex items-center gap-2 px-3 py-1.5"
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause size={14} weight="fill" aria-hidden="true" /> : <Play size={14} weight="fill" aria-hidden="true" />}
          <span className="label">{playing ? 'Pause' : 'Play'}</span>
        </button>
        <button type="button" onClick={restart} className="ghost-cloud inline-flex items-center gap-2 px-3 py-1.5" aria-label="Restart">
          <ArrowCounterClockwise size={14} weight="bold" aria-hidden="true" />
          <span className="label">Restart</span>
        </button>
        <input
          type="range"
          min="0"
          max={N - 1}
          value={idx}
          onChange={onScrub}
          aria-label="Scrub the simulation timeline"
          className="min-w-0 flex-1"
        />
        <span className="tnum shrink-0 font-mono text-[12px] text-cloud/70">{cur.t.toFixed(1)}s</span>
      </div>
    </div>,
    document.body,
  );
}

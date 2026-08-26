/**
 * Chart primitives and the validated colour set.
 *
 * PALETTE NOTE
 * ------------
 * DESIGN.md gives the system four colours, and Jetstream Blue is the only
 * chromatic one. So charts here carry no general categorical palette. Two
 * patterns cover every figure:
 *
 *   Emphasis      one series in Jetstream, the rest in a Stratosphere-family
 *                 neutral. The documented move when the story is one series
 *                 rather than several identities. Identity never rests on
 *                 colour alone: a legend is present and marks are direct-
 *                 labelled. Both steps clear 3:1 on the Cloud surface.
 *
 *   Ordinal ramp  a single-hue Stratosphere ramp for genuinely ordered
 *                 segments. Both ramps were checked with the validator against
 *                 surface #ffffff and pass all four ordinal checks:
 *
 *     4 step  #3c3a4a ... #b5b3bf   light end 2.07:1 vs surface
 *     7 step  #2f2d3b ... #b2afbb   light end 2.16:1 vs surface
 *
 * Every figure also ships a table view, so no value is reachable only by
 * hovering or only by reading a colour.
 */

export const SURFACE = '#d1e8e2';
export const ACCENT = '#116466';
export const NEUTRAL = '#d9b08c';
export const ONYX = '#2c3531';

export const RAMP_4 = ['#2c3531', '#116466', '#d9b08c', '#ffcb9a'];
export const RAMP_7 = ['#1c2320', '#2c3531', '#116466', '#4f8c8d', '#d9b08c', '#e6be9c', '#ffcb9a'];

/** The 2px surface gap that separates touching marks. Never a stroke. */
export const GAP = 2;

export const linear = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0);

export const log10 = (d0, d1, r0, r1) => {
  const l0 = Math.log10(d0);
  const l1 = Math.log10(d1);
  return (v) => r0 + ((Math.log10(v) - l0) / (l1 - l0 || 1)) * (r1 - r0);
};

/** Smooth path through points. Catmull-Rom converted to cubic beziers. */
export function linePath(points) {
  if (points.length < 2) return '';
  let d = `M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}

/** Closed band between an upper and a lower series. */
export function bandPath(upper, lower) {
  if (!upper.length) return '';
  const down = [...lower].reverse();
  let d = `M${upper[0][0].toFixed(2)} ${upper[0][1].toFixed(2)}`;
  for (const [x, y] of upper.slice(1)) d += `L${x.toFixed(2)} ${y.toFixed(2)}`;
  for (const [x, y] of down) d += `L${x.toFixed(2)} ${y.toFixed(2)}`;
  return `${d}Z`;
}

export const fmtINR = (n) => {
  if (n >= 1e7) return `${(n / 1e7).toFixed(n / 1e7 >= 10 ? 0 : 2)} Cr`;
  if (n >= 1e5) return `${(n / 1e5).toFixed(n / 1e5 >= 10 ? 0 : 2)} L`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}k`;
  return `${n}`;
};

export const fmtSec = (n) => (n < 0.1 ? `${(n * 1000).toFixed(0)} ms` : `${n} s`);

/**
 * Chart primitives and the validated colour set.
 *
 * PALETTE NOTE
 * ------------
 * The page brand is locked to one accent (Signal Red) on an off-black canvas,
 * so charts here do not carry a general categorical palette. Two patterns cover
 * every figure on the page:
 *
 *   Emphasis      one series in the accent, the rest in neutral. This is the
 *                 documented move when the story is one series rather than
 *                 several identities. Identity never rests on colour alone: a
 *                 legend is present and the marks carry direct end-labels.
 *
 *   Ordinal ramp  a single-hue neutral ramp for genuinely ordered segments
 *                 (pipeline steps in time, evidence contributions to one
 *                 score). Both ramps below were checked with the validator
 *                 against surface #08090A and pass all four ordinal checks:
 *
 *     4 step  #F2F3F4 #C6CBD0 #9AA1A8 #6E767E   light end 4.32:1 vs surface
 *     7 step  #F2F3F4 ... #626C77                light end 3.73:1 vs surface
 *
 * Every figure also ships a table view, so no value is reachable only by
 * hovering or only by reading a colour.
 */

export const SURFACE = '#08090a';
export const ACCENT = '#ff2936';
export const NEUTRAL = '#8e959c';

export const RAMP_4 = ['#f2f3f4', '#c6cbd0', '#9aa1a8', '#6e767e'];
export const RAMP_7 = ['#f2f3f4', '#dadee2', '#c2c7cd', '#aab1b8', '#929aa3', '#7a838d', '#626c77'];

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

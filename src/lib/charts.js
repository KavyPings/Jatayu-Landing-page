/**
 * Chart primitives and the validated colour sets.
 *
 * PALETTE NOTE
 * ------------
 * The brand palette is muted by design, so chart colour is checked rather than
 * eyeballed. Everything below was run through the validator against the Cloud
 * panel surface (#d1e8e2), which is the only surface a chart is ever drawn on.
 *
 *   CATEGORICAL  identity: which series, which channel. Four slots, ordered so
 *                the two warm hues are never adjacent. Adjacent-pair separation
 *                is 19.9 normal-vision and 9.7 under protanopia; all-pairs
 *                bottoms out at 15.3, clear of the 15 floor. An earlier ordering
 *                put the two tans side by side at 9.3, which is below the floor
 *                and genuinely unreadable in a stacked bar. Slot 4 sits at
 *                1.81:1 on the surface, a documented WARN whose required relief
 *                is in place: every slot carries a legend swatch and a labelled
 *                value, so identity never rests on hue alone.
 *
 *   ORDINAL      magnitude with a natural order, such as asset criticality. One
 *                hue, monotone lightness, light end at 2.26:1. Passes all four
 *                ordinal checks. Never use the categorical set for an ordered
 *                scale: four hues hide the order the reader is meant to see.
 *
 *   EMPHASIS     one series in ACCENT, the rest in NEUTRAL. The documented move
 *                when the story is one series rather than several identities.
 */

export const SURFACE = '#d1e8e2';
export const ACCENT = '#116466';
export const NEUTRAL = '#a5673f';
export const ONYX = '#2c3531';

/** Categorical. Fixed order; never cycled, never reordered per chart. */
export const RAMP_4 = ['#116466', '#a5673f', '#2c3531', '#d9a03a'];

/** Ordinal, dark to light. For quantities that have a real order. */
export const RAMP_ORDINAL_4 = ['#0b3f41', '#115a5c', '#2f8082', '#5da3a4'];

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

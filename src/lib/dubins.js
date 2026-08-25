/**
 * Closed-form Dubins reachable sets. This is the v0 tier from Doc 1 section 11.4
 * and Doc 2 section 6.3, and it is the tier that actually runs on this page.
 *
 * Model, in the horizontal plane:
 *
 *     x' = v cos(t)      y' = v sin(t)      t' = u,   |u| <= v / Rmin
 *
 * The set of endpoints at time exactly T is bounded by bang-bang extremals, so
 * the boundary does not have to be guessed from a sampled point cloud. It is
 * two families:
 *
 *   CS  arc at extremal curvature for arclength a, then straight.  Outer edge.
 *   CC  arc at extremal curvature for a, then the opposite arc.    Inner edge.
 *
 * CS at a = 0 is the straight-ahead point, CS at a = L is the full arc, and the
 * CC family runs between the two full arcs. Chaining them gives one closed,
 * simple polygon with no hull step and no convexity assumption. The set is a
 * crescent, not a disc, and it is genuinely non-convex, which is exactly why a
 * convex hull would overstate the threat.
 */

const TAU = Math.PI * 2;

/** Exact arc propagation. Integrated in closed form, never Euler-stepped. */
function advance(state, curvature, arclength) {
  const { x, y, h } = state;
  if (Math.abs(curvature) < 1e-9) {
    return { x: x + arclength * Math.cos(h), y: y + arclength * Math.sin(h), h };
  }
  const h2 = h + curvature * arclength;
  return {
    x: x + (Math.sin(h2) - Math.sin(h)) / curvature,
    y: y - (Math.cos(h2) - Math.cos(h)) / curvature,
    h: h2,
  };
}

/** Endpoint of a two-phase profile: curvature k1 for `a`, then k2 for `L - a`. */
function endpoint(start, k1, k2, a, L) {
  return advance(advance(start, k1, a), k2, L - a);
}

/**
 * Boundary of the set of points reachable at time exactly `horizonS`.
 *
 * @param {object} o
 * @param {number} o.x        start easting, metres
 * @param {number} o.y        start northing, metres
 * @param {number} o.headingRad  heading, radians from +x
 * @param {number} o.vMax     metres per second, at the upper confidence bound
 * @param {number} o.rMin     minimum turn radius, metres
 * @param {number} o.horizonS seconds
 * @param {number} [o.samples] points per boundary family
 * @returns {Array<[number, number]>} closed polygon, metres
 */
export function reachableBoundary({ x, y, headingRad, vMax, rMin, horizonS, samples = 96 }) {
  const start = { x, y, h: headingRad };
  const k = 1 / Math.max(rMin, 1e-6);

  // Path length is fixed: the vehicle cannot slow down or stop in this model.
  // Beyond a full revolution the arc families wrap and the crescent closes into
  // an annulus, so clamp and let the caller know the horizon has saturated.
  const L = vMax * horizonS;
  const saturated = L > TAU * rMin;
  const len = saturated ? TAU * rMin : L;

  const pts = [];
  const push = (p) => pts.push([p.x, p.y]);

  // Outer edge, left half: full left arc back to straight ahead.
  for (let i = samples; i >= 0; i--) {
    push(endpoint(start, k, 0, (len * i) / samples, len));
  }
  // Outer edge, right half: straight ahead out to the full right arc.
  for (let i = 1; i <= samples; i++) {
    push(endpoint(start, -k, 0, (len * i) / samples, len));
  }
  // Inner edge: the opposite-arc family, closing the crescent.
  for (let i = samples - 1; i >= 1; i--) {
    push(endpoint(start, -k, k, (len * i) / samples, len));
  }

  pts.saturated = saturated;
  return pts;
}

/** Ray-casting containment. Standard crossing-number test. */
export function pointInPolygon([px, py], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const straddles = yi > py !== yj > py;
    if (straddles && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * First-reachable time for many targets at once.
 *
 * The exact object here is the reachable *tube*, the union of the sets at every
 * instant up to T. It is approximated by marching the horizon in fine steps and
 * returning the first one whose set contains the target. At dt = 0.5 s the
 * approximation error is under half a step, well inside the confidence band the
 * envelope already carries.
 *
 * Every target is resolved in one sweep. Rebuilding the boundary per target
 * would construct the same expensive polygon over and over; here each boundary
 * is built once, tested against everything still outstanding, and the loop
 * stops as soon as nothing is left. That keeps the whole sweep cheap enough to
 * run on every frame of a slider drag.
 *
 * @param {Array<{id: string, probes: Array<[number, number]>}>} targets
 * @returns {Record<string, number|null>} id to seconds, or null if unreachable
 */
export function firstReachableAll(targets, params, { tMax = 60, dt = 0.5, samples = 40 } = {}) {
  const out = Object.fromEntries(targets.map((t) => [t.id, null]));
  let pending = targets.slice();

  for (let t = dt; t <= tMax + 1e-9 && pending.length; t += dt) {
    const poly = reachableBoundary({ ...params, horizonS: t, samples });
    const still = [];
    for (const target of pending) {
      if (target.probes.some((p) => pointInPolygon(p, poly))) {
        out[target.id] = Math.round(t * 10) / 10;
      } else {
        still.push(target);
      }
    }
    pending = still;
  }

  return out;
}

/** Axis-aligned bounds of a set of polygons, with padding. Used to fit a view. */
export function boundsOf(polys, pad = 0) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const poly of polys) {
    for (const [px, py] of poly) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
  }
  return { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };
}

/**
 * Build a projector that fits world geometry into a fixed SVG viewBox.
 *
 * The reachable set changes size whenever the envelope changes, so a hard-coded
 * window either crops the set at high speeds or leaves the plan marooned in
 * empty space at low ones. Fitting to the content keeps the composition right
 * at every slider position. Aspect is preserved, so nothing is distorted.
 *
 * @returns {(p: [number, number]) => [number, number]}
 */
export function fitProjector(polys, viewW, viewH, padFrac = 0.06) {
  const b = boundsOf(polys);
  const bw = Math.max(b.maxX - b.minX, 1);
  const bh = Math.max(b.maxY - b.minY, 1);
  const pad = Math.max(bw, bh) * padFrac;

  const scale = Math.min(viewW / (bw + pad * 2), viewH / (bh + pad * 2));
  const offX = (viewW - bw * scale) / 2;
  const offY = (viewH - bh * scale) / 2;

  // World y grows north, SVG y grows down, so the vertical axis is flipped.
  return ([wx, wy]) => [offX + (wx - b.minX) * scale, offY + (b.maxY - wy) * scale];
}

/** Polygon to an SVG path string. */
export function toPath(poly, project) {
  if (!poly.length) return '';
  let d = '';
  for (let i = 0; i < poly.length; i++) {
    const [sx, sy] = project(poly[i]);
    d += `${i === 0 ? 'M' : 'L'}${sx.toFixed(2)} ${sy.toFixed(2)}`;
  }
  return `${d}Z`;
}

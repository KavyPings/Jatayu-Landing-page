/**
 * The notional air station.
 *
 * Deliberately fictional. Real base layouts and defensive dispositions are
 * classified, and reproducing one would be inappropriate. Doc 1 section 12.4.
 * Geometry is plausible rather than copied: a single runway, an apron, an
 * isolated munitions store set away from everything else, a fuel farm on the
 * far side, and a sensor ring at the spacing Doc 1 section 17.1 specifies.
 *
 * Frame: local East-North-Up, metres, origin at the notional station centre.
 */

/** Rectangle helper. Returns a closed ring, counter-clockwise. */
const rect = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

export const PERIMETER = [
  [-1250, -620],
  [-1080, -750],
  [1080, -750],
  [1250, -620],
  [1250, 620],
  [1080, 750],
  [-1080, 750],
  [-1250, 620],
];

/**
 * The asset registry. In deployment this is a YAML file edited by the station
 * commander, not a constant in the front end. Criticality weights are the
 * indicative schema from Doc 1 section 12.3.
 */
export const BASE_ASSETS = [
  {
    id: 'MUN-01',
    name: 'Munitions storage',
    criticality: 0.95,
    heightM: 8,
    polygon: rect(-1080, 380, -820, 600),
  },
  {
    id: 'FUEL-01',
    name: 'Fuel farm',
    criticality: 0.9,
    heightM: 12,
    polygon: rect(700, -140, 950, 80),
  },
  {
    id: 'APR-01',
    name: 'Aircraft apron',
    criticality: 0.85,
    heightM: 6,
    polygon: rect(-420, -500, 180, -280),
  },
  {
    id: 'RAD-01',
    name: 'Radar head and C2',
    criticality: 0.8,
    heightM: 24,
    polygon: rect(380, 300, 560, 470),
  },
  {
    id: 'ACC-01',
    name: 'Accommodation',
    criticality: 0.75,
    heightM: 10,
    polygon: rect(-820, 180, -480, 420),
  },
  {
    id: 'RWY-01',
    name: 'Runway surface',
    criticality: 0.7,
    heightM: 0,
    polygon: rect(-1150, -620, 1150, -560),
  },
];

/** Sensor siting, Doc 1 section 17.1. Three radars at 120 degree spacing. */
export const SENSOR_SITES = [
  { id: 'RDR-01', kind: 'radar', at: [0, 700] },
  { id: 'RDR-02', kind: 'radar', at: [1150, -430] },
  { id: 'RDR-03', kind: 'radar', at: [-1150, -430] },
  { id: 'EO-01', kind: 'eo', at: [-620, 700] },
  { id: 'EO-02', kind: 'eo', at: [620, 700] },
  { id: 'EO-03', kind: 'eo', at: [1200, 120] },
  { id: 'EO-04', kind: 'eo', at: [1000, -700] },
  { id: 'EO-05', kind: 'eo', at: [-1000, -700] },
  { id: 'EO-06', kind: 'eo', at: [-1200, 120] },
  { id: 'RF-01', kind: 'rf', at: [-1150, 560] },
  { id: 'RF-02', kind: 'rf', at: [1150, 560] },
  { id: 'RF-03', kind: 'rf', at: [1150, -690] },
  { id: 'RF-04', kind: 'rf', at: [-1150, -690] },
];

/**
 * The demonstration track. A single inbound contact north of the munitions
 * store, which is the scenario from Doc 2 section 9.1 beat 3.
 *
 * Heading is radians from +x (east), counter-clockwise. Roughly 74 degrees
 * south of east, so the contact is running down the western side of the field.
 */
export const TRACK = {
  id: 'TRK-0041',
  x: -980,
  y: 1180,
  headingRad: -1.293,
  altM: 240,
  rcsDbsm: -19.4,
};

export const SENSOR_LABEL = {
  radar: '3D drone-detection radar',
  eo: 'EO and IR turret',
  rf: 'RF node and DF array',
};

/** Centroid of a ring. Used for labels and for the coarse containment probe. */
export function centroid(poly) {
  let cx = 0;
  let cy = 0;
  for (const [px, py] of poly) {
    cx += px;
    cy += py;
  }
  return [cx / poly.length, cy / poly.length];
}

/**
 * Probe points for containment. A production build intersects the asset volume
 * against the reachable set properly, in Shapely or CGAL. Here the asset is
 * flagged if any vertex, edge midpoint, or the centroid falls inside the set,
 * which for convex footprints of this size is the same answer.
 */
export function probePoints(poly) {
  const pts = [...poly, centroid(poly)];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    pts.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
  }
  return pts;
}

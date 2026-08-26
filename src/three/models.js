import * as THREE from 'three';
import { BASE_ASSETS, PERIMETER } from '../lib/basemap.js';

/**
 * Procedural aerospace geometry.
 *
 * Everything on screen is built here from primitives. No downloaded models, no
 * texture maps: the look is flat white volumes and dark hairline edges against
 * the atmospheric field, which is the same restraint DESIGN.md asks of the flat
 * surfaces and hairline borders in the DOM.
 *
 * World scale is 100 metres to the unit, so the airbase geometry in basemap.js
 * drops straight in without a second coordinate system to keep in sync.
 */

export const M = 1 / 100;

export const PALETTE = {
  cloud: 0xd1e8e2,
  onyx: 0x2c3531,
  stratosphere: 0x2c3531,
  stratoDeep: 0x1c2320,
  stratoPale: 0xd9b08c,
  jetstream: 0x116466,
  peach: 0xffcb9a,
};

const cloudMat = () => new THREE.MeshStandardMaterial({ color: PALETTE.cloud, roughness: 0.62, metalness: 0.02, transparent: true, opacity: 0.88 });
const darkMat = () => new THREE.MeshStandardMaterial({ color: PALETTE.stratoDeep, roughness: 0.75, metalness: 0.02, transparent: true, opacity: 0.85 });

const edgeMat = (color = PALETTE.onyx, opacity = 0.22) =>
  new THREE.LineBasicMaterial({ color, transparent: true, opacity });

/** A solid plus its outline. The outline is what makes a white form read. */
function outlined(geometry, material, edgeColor = PALETTE.onyx, edgeOpacity = 0.22, threshold = 24) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geometry, material));
  g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, threshold), edgeMat(edgeColor, edgeOpacity)));
  return g;
}

/* ------------------------------------------------------------------ drone */

/**
 * Quadcopter. The commercial platform that makes up most of the threat, and
 * the airframe family the detector is most likely to return.
 */
export function makeQuadcopter() {
  const root = new THREE.Group();
  const body = cloudMat();

  root.add(outlined(new THREE.BoxGeometry(0.62, 0.2, 0.86), body));
  // Canopy, so the nose direction is readable from any angle.
  const canopy = outlined(new THREE.BoxGeometry(0.4, 0.16, 0.3), darkMat());
  canopy.position.set(0, 0.11, 0.3);
  root.add(canopy);

  const rotors = [];
  const arm = 0.62;
  for (let i = 0; i < 4; i++) {
    const sx = i < 2 ? 1 : -1;
    const sz = i % 2 === 0 ? 1 : -1;

    const boom = outlined(new THREE.BoxGeometry(0.09, 0.07, 0.09), body);
    boom.scale.set(1, 1, 12);
    boom.position.set((sx * arm) / 2, 0, (sz * arm) / 2);
    boom.rotation.y = sx * sz > 0 ? Math.PI / 4 : -Math.PI / 4;
    root.add(boom);

    const motor = outlined(new THREE.CylinderGeometry(0.075, 0.09, 0.14, 12), darkMat());
    motor.position.set(sx * arm, 0.06, sz * arm);
    root.add(motor);

    // The rotor disc: a thin ring, spun in the animation loop. It reads as
    // motion blur rather than as four modelled blades, which is both cheaper
    // and closer to what a rotor actually looks like in the air.
    const disc = new THREE.Mesh(
      new THREE.RingGeometry(0.12, 0.46, 40),
      new THREE.MeshBasicMaterial({ color: PALETTE.cloud, transparent: true, opacity: 0.34, side: THREE.DoubleSide }),
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(sx * arm, 0.14, sz * arm);
    root.add(disc);

    const rim = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(
        Array.from({ length: 48 }, (_, k) => {
          const a = (k / 48) * Math.PI * 2;
          return new THREE.Vector3(Math.cos(a) * 0.46, 0, Math.sin(a) * 0.46);
        }),
      ),
      edgeMat(PALETTE.onyx, 0.4),
    );
    rim.position.copy(disc.position);
    root.add(rim);
    rotors.push(disc);
  }

  // Landing legs.
  for (const sx of [-1, 1]) {
    const leg = outlined(new THREE.BoxGeometry(0.05, 0.26, 0.05), darkMat());
    leg.position.set(sx * 0.2, -0.2, 0);
    root.add(leg);
  }

  root.userData.rotors = rotors;
  return root;
}

/**
 * Fixed wing. The class that flies further and faster, turns wider, and is the
 * reason the reachable set is a crescent rather than a disc.
 */
export function makeFixedWing() {
  const root = new THREE.Group();
  const body = cloudMat();

  const fuselage = outlined(new THREE.CapsuleGeometry(0.13, 1.0, 6, 14), body, PALETTE.onyx, 0.3, 40);
  fuselage.rotation.x = Math.PI / 2;
  root.add(fuselage);

  const nose = outlined(new THREE.ConeGeometry(0.13, 0.4, 14), body, PALETTE.onyx, 0.3, 40);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 0.78;
  root.add(nose);

  // Swept wing, drawn as a plan shape and extruded so the sweep is real.
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.16);
  wingShape.lineTo(1.5, -0.24);
  wingShape.lineTo(1.5, -0.42);
  wingShape.lineTo(0, -0.34);
  wingShape.lineTo(0, 0.16);
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.05, bevelEnabled: false });

  for (const sx of [1, -1]) {
    const wing = outlined(wingGeo, body, PALETTE.onyx, 0.35);
    wing.rotation.x = -Math.PI / 2;
    wing.rotation.y = sx > 0 ? 0 : Math.PI;
    wing.position.set(0, sx > 0 ? -0.02 : 0.03, 0);
    root.add(wing);
  }

  // V-tail.
  for (const sx of [1, -1]) {
    const tail = outlined(new THREE.BoxGeometry(0.42, 0.04, 0.26), body);
    tail.position.set(sx * 0.17, 0.12, -0.62);
    tail.rotation.z = sx * -0.62;
    root.add(tail);
  }

  return root;
}

/**
 * Interceptor. Tier 3 and 4 of the ladder, and the object the whole economic
 * argument is about not firing unnecessarily.
 */
export function makeInterceptor() {
  const root = new THREE.Group();
  const body = cloudMat();

  const tube = outlined(new THREE.CylinderGeometry(0.09, 0.09, 1.1, 16), body, PALETTE.onyx, 0.3, 40);
  tube.rotation.x = Math.PI / 2;
  root.add(tube);

  const nose = outlined(new THREE.ConeGeometry(0.09, 0.42, 16), body, PALETTE.onyx, 0.3, 40);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 0.76;
  root.add(nose);

  const skirt = outlined(new THREE.CylinderGeometry(0.09, 0.12, 0.16, 16), darkMat(), PALETTE.onyx, 0.35, 40);
  skirt.rotation.x = Math.PI / 2;
  skirt.position.z = -0.62;
  root.add(skirt);

  for (let i = 0; i < 4; i++) {
    const fin = outlined(new THREE.BoxGeometry(0.02, 0.3, 0.34), body);
    fin.position.set(0, 0.18, -0.42);
    const pivot = new THREE.Group();
    pivot.add(fin);
    pivot.rotation.z = (i / 4) * Math.PI * 2;
    root.add(pivot);
  }

  return root;
}

/* ------------------------------------------------------------------- base */

/**
 * The notional station, extruded. Perimeter, runway, and every named asset in
 * the registry, at its real footprint and a height proportional to the value
 * the registry gives it.
 */
export function makeAirbase() {
  const root = new THREE.Group();

  // Ground plane, one shade off the atmospheric field so it reads as terrain
  // rather than as a hole.
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90),
    new THREE.MeshStandardMaterial({ color: PALETTE.stratoDeep, roughness: 0.95, metalness: 0 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  root.add(ground);

  // Survey grid. Real structure, spaced at 500 m.
  const grid = new THREE.GridHelper(90, 18, PALETTE.onyx, PALETTE.onyx);
  grid.material.transparent = true;
  grid.material.opacity = 0.13;
  root.add(grid);

  // Perimeter fence line.
  const fence = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(PERIMETER.map(([x, y]) => new THREE.Vector3(x * M, 0.02, -y * M))),
    edgeMat(PALETTE.cloud, 0.7),
  );
  root.add(fence);

  const assetGroup = new THREE.Group();
  for (const a of BASE_ASSETS) {
    const xs = a.polygon.map((p) => p[0]);
    const ys = a.polygon.map((p) => p[1]);
    const w = (Math.max(...xs) - Math.min(...xs)) * M;
    const d = (Math.max(...ys) - Math.min(...ys)) * M;
    const cx = ((Math.max(...xs) + Math.min(...xs)) / 2) * M;
    const cy = ((Math.max(...ys) + Math.min(...ys)) / 2) * M;

    // The runway is a surface, not a volume.
    const h = a.id === 'RWY-01' ? 0.02 : 0.14 + a.criticality * 0.5;
    const box = outlined(new THREE.BoxGeometry(w, h, d), cloudMat());
    box.position.set(cx, h / 2, -cy);
    box.userData.assetId = a.id;
    assetGroup.add(box);
  }
  root.add(assetGroup);
  root.userData.assets = assetGroup;

  return root;
}

/**
 * The reachable set, extruded into a volume.
 *
 * This is the one object on screen that is not decoration at any level: the
 * outline is the polygon the Dubins solver returns, lifted to the altitude
 * band the climb rate allows. Change the envelope and the volume changes.
 */
export function makeReachVolume(polygon, { floor = 0.4, ceiling = 2.4 } = {}) {
  const group = new THREE.Group();
  if (!polygon?.length) return group;

  const shape = new THREE.Shape(polygon.map(([x, y]) => new THREE.Vector2(x * M, -y * M)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: ceiling - floor, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, ceiling, 0);

  group.add(
    new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        color: PALETTE.jetstream,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    ),
  );

  // The boundary at the floor and the ceiling, so the volume reads as a volume.
  for (const y of [floor, ceiling]) {
    group.add(
      new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(polygon.map(([x, z]) => new THREE.Vector3(x * M, y, -z * M))),
        new THREE.LineBasicMaterial({ color: PALETTE.jetstream, transparent: true, opacity: 0.5 }),
      ),
    );
  }

  // Vertical stitching every twelfth vertex.
  const stitch = [];
  for (let i = 0; i < polygon.length; i += 12) {
    const [x, z] = polygon[i];
    stitch.push(new THREE.Vector3(x * M, floor, -z * M), new THREE.Vector3(x * M, ceiling, -z * M));
  }
  group.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(stitch),
      new THREE.LineBasicMaterial({ color: PALETTE.jetstream, transparent: true, opacity: 0.2 }),
    ),
  );

  return group;
}

/** Radar head. The mast and dish that produce the range the camera cannot. */
export function makeRadar() {
  const root = new THREE.Group();
  const mast = outlined(new THREE.CylinderGeometry(0.05, 0.08, 1.5, 10), cloudMat(), PALETTE.onyx, 0.2, 40);
  mast.position.y = 0.75;
  root.add(mast);

  const head = new THREE.Group();
  // An open shallow cone reads as a parabolic dish from every angle; a capped
  // sphere reads as a ball on a stick.
  const dishMat = new THREE.MeshStandardMaterial({ color: PALETTE.cloud, roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
  const dishGeo = new THREE.ConeGeometry(0.5, 0.34, 26, 1, true);
  const dish = new THREE.Group();
  dish.add(new THREE.Mesh(dishGeo, dishMat));
  dish.add(new THREE.LineSegments(new THREE.EdgesGeometry(dishGeo, 30), edgeMat(PALETTE.onyx, 0.2)));
  dish.rotation.set(Math.PI / 2.4, 0, 0);
  head.add(dish);

  const feed = outlined(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 8), cloudMat(), PALETTE.onyx, 0.2, 40);
  feed.rotation.x = Math.PI / 2.4;
  feed.position.set(0, 0.13, 0.16);
  head.add(feed);
  head.position.y = 1.6;
  root.add(head);

  root.userData.head = head;
  return root;
}

/**
 * Expanding wavefronts. Used for the RF stage, where the point is that the
 * emission is an attribute of an already-confirmed track rather than the thing
 * that confirms it.
 */
export function makeWavefronts(count = 4) {
  const group = new THREE.Group();
  const rings = [];
  for (let i = 0; i < count; i++) {
    const pts = Array.from({ length: 72 }, (_, k) => {
      const a = (k / 72) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    });
    const ring = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: PALETTE.jetstream, transparent: true, opacity: 0.35 }),
    );
    ring.userData.phase = i / count;
    group.add(ring);
    rings.push(ring);
  }
  group.userData.rings = rings;
  return group;
}

/**
 * Altitude reference rings. A horizon cue at cloud level, so the drone reads as
 * flying rather than floating, without resorting to a painted sky.
 */
export function makeAltitudeRings() {
  const group = new THREE.Group();
  for (const [r, y, o] of [
    [16, 0.05, 0.18],
    [26, 0.05, 0.12],
    [38, 0.05, 0.08],
  ]) {
    const pts = Array.from({ length: 128 }, (_, k) => {
      const a = (k / 128) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    });
    group.add(
      new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: PALETTE.cloud, transparent: true, opacity: o }),
      ),
    );
  }
  return group;
}

/** A trajectory ribbon, used to show a track rather than a predicted path. */
export function makeTrack(points, color = PALETTE.cloud, opacity = 0.4) {
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
  );
}

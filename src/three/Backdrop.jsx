import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  M,
  PALETTE,
  makeAirbase,
  makeAltitudeRings,
  makeFixedWing,
  makeInterceptor,
  makeQuadcopter,
  makeRadar,
  makeReachVolume,
  makeTrack,
  makeWavefronts,
} from './models.js';
import { reachableBoundary } from '../lib/dubins.js';
import { envelopeAt } from '../lib/specfinder.js';
import { TRACK } from '../lib/basemap.js';

/**
 * One continuous world behind the whole deck.
 *
 * The backdrop is not a set of illustrations swapped per slide. It is a single
 * scene the camera flies through, so moving from the title to reachability to
 * the decision reads as one film rather than as a slideshow of pictures. That
 * is the whole reason to spend a WebGL context on it.
 *
 * Everything is procedural, so nothing is fetched at runtime and the deck still
 * works from the filesystem with no network.
 */

/* Camera shots, keyed by slide id.
 *
 * `pos` and `target` are world units, where one unit is 100 metres of the real
 * airbase.
 *
 * `frame` says where the target should land on screen, in normalised device
 * coordinates: x runs -1 (left edge) to +1 (right edge), y runs -1 (bottom) to
 * +1 (top). The pan needed to put it there is solved each frame from the actual
 * camera distance and viewport aspect, so the framing holds on a laptop, on a
 * 16:9 projector, and at any window size. Hand-tuned offsets do not.
 *
 * Two framing rules, and every shot follows one:
 *   field slides  headline occupies the bottom-left, so the subject is framed
 *                 upper-right at roughly (0.45, 0.42).
 *   split slides  only the left third shows 3D and the headline owns the
 *                 bottom of it, so the subject is framed upper-left at roughly
 *                 (-0.58, 0.28). Geometry the Cloud panel already draws in plan
 *                 is dropped rather than duplicated.
 */
const FIELD_FRAME = [0.45, 0.42];
const SPLIT_FRAME = [-0.58, 0.28];

const SHOTS = {
  title: { pos: [-3.4, 7.2, -2.6], target: [-9.8, 3.9, -11.8], frame: FIELD_FRAME, show: ['base', 'quad', 'rings'] },
  gap: { pos: [-16, 15, 34], target: [0, 5.2, 0], frame: [0.5, 0.46], show: ['base', 'quad', 'wing', 'rings'] },
  status: { pos: [26, 18, 40], target: [0, 5, 0], frame: [0.52, 0.48], show: ['base', 'rings', 'radar', 'wing'] },
  close: { pos: [1.5, 6.2, 14], target: [-2, 5.4, 0], frame: FIELD_FRAME, show: ['quad', 'rings', 'wing'] },

  detection: { pos: [-4.6, 8.4, -6.4], target: [-9.8, 3.6, -11.8], frame: SPLIT_FRAME, show: ['quad'] },
  specfinder: { pos: [-2.6, 9.4, -4.4], target: [-9.8, 3.9, -11.8], frame: SPLIT_FRAME, show: ['quad', 'track'] },
  reachability: { pos: [-4, 14, 2], target: [-8, 3.4, -8], frame: SPLIT_FRAME, show: ['reach', 'quad'] },
  radio: { pos: [-4.2, 8.6, -5.8], target: [-9.8, 3.6, -11.8], frame: SPLIT_FRAME, show: ['quad', 'waves'] },
  // The station is 2.5 km across, so it needs distance and a harder corner
  // push than a single airframe does to stay out of the headline.
  twin: { pos: [13, 40, 35], target: [0, 0.4, 0], frame: [-0.84, 0.52], show: ['base', 'radar'] },
  // Aimed at the interceptor: the commit is the subject of this slide.
  decision: { pos: [0.5, 6.4, 9.5], target: [6, 2.6, 0.8], frame: SPLIT_FRAME, show: ['interceptor', 'reach', 'base'] },
  economics: { pos: [-1, 5.4, 10], target: [6, 2.2, 1], frame: SPLIT_FRAME, show: ['interceptor', 'base'] },
};

const DEFAULT_SHOT = SHOTS.title;

export default function Backdrop({ slideId }) {
  const hostRef = useRef(null);
  const apiRef = useRef(null);

  /* The scene is built exactly once and lives for the session. Rebuilding it
     per slide would drop the continuity that makes it worth having. */
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      // No WebGL: the deck still reads on the flat atmospheric field.
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.setClearColor(PALETTE.stratosphere, 1);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // Rendered atmosphere, not a painted gradient: distance genuinely fades
    // into the field colour, which is what gives the base its sense of scale.
    scene.fog = new THREE.Fog(PALETTE.stratosphere, 30, 165);

    const camera = new THREE.PerspectiveCamera(30, host.clientWidth / host.clientHeight, 0.1, 220);
    camera.position.set(...DEFAULT_SHOT.pos);

    scene.add(new THREE.HemisphereLight(0xffffff, PALETTE.stratoDeep, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(9, 16, 7);
    scene.add(key);
    const rim = new THREE.DirectionalLight(PALETTE.stratoPale, 1.1);
    rim.position.set(-11, 5, -9);
    scene.add(rim);

    /* ---- objects ---------------------------------------------------- */
    const objects = {};

    objects.base = makeAirbase();
    scene.add(objects.base);

    objects.rings = makeAltitudeRings();
    objects.rings.position.y = 3.4;
    scene.add(objects.rings);

    objects.radar = makeRadar();
    objects.radar.position.set(4.7, 0, -3.7);
    scene.add(objects.radar);

    objects.quad = makeQuadcopter();
    objects.quad.position.set(TRACK.x * M, 3.5, -TRACK.y * M);
    objects.quad.rotation.y = -TRACK.headingRad + Math.PI / 2;
    scene.add(objects.quad);

    objects.wing = makeFixedWing();
    objects.wing.position.set(9, 5.2, 7);
    objects.wing.rotation.y = -2.3;
    scene.add(objects.wing);

    objects.interceptor = makeInterceptor();
    objects.interceptor.position.set(6, 0.6, 2);
    scene.add(objects.interceptor);

    // The reachable set, from the same solver the slides use.
    const env = envelopeAt(6.1);
    const poly = reachableBoundary({
      x: TRACK.x,
      y: TRACK.y,
      headingRad: TRACK.headingRad,
      vMax: env.vUpper,
      rMin: env.rMin,
      horizonS: 30,
      samples: 84,
    });
    objects.reach = makeReachVolume(poly, { floor: 1.4, ceiling: 4.2 });
    scene.add(objects.reach);

    // The track the drone has already flown, behind it.
    const trail = [];
    for (let t = -34; t <= 0; t += 1.5) {
      trail.push(
        new THREE.Vector3(
          (TRACK.x - Math.cos(TRACK.headingRad) * env.vUpper * t * -1) * M,
          3.5 + Math.sin(t * 0.16) * 0.12,
          -(TRACK.y - Math.sin(TRACK.headingRad) * env.vUpper * t * -1) * M,
        ),
      );
    }
    objects.track = makeTrack(trail, PALETTE.cloud, 0.55);
    scene.add(objects.track);

    objects.waves = makeWavefronts(4);
    objects.waves.position.copy(objects.quad.position);
    scene.add(objects.waves);

    /* ---- shot interpolation ------------------------------------------ */
    const camPos = new THREE.Vector3(...DEFAULT_SHOT.pos);
    const camTarget = new THREE.Vector3(...DEFAULT_SHOT.target);
    const wantPos = camPos.clone();
    const wantTarget = camTarget.clone();
    const camFrame = new THREE.Vector2(...(DEFAULT_SHOT.frame ?? [0, 0]));
    const wantFrame = camFrame.clone();
    const right = new THREE.Vector3();
    const upAxis = new THREE.Vector3(0, 1, 0);
    const forward = new THREE.Vector3();
    const opacity = {};
    const want = {};
    for (const k of Object.keys(objects)) {
      const on = DEFAULT_SHOT.show.includes(k);
      opacity[k] = on ? 1 : 0;
      want[k] = on ? 1 : 0;
      objects[k].visible = on;
    }

    // Pointer parallax. A few degrees only: enough to feel like a held camera,
    // not enough to become a toy.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (!reduced) window.addEventListener('pointermove', onPointer, { passive: true });

    const setShot = (id) => {
      const shot = SHOTS[id] ?? DEFAULT_SHOT;
      wantPos.set(...shot.pos);
      wantTarget.set(...shot.target);
      wantFrame.set(...(shot.frame ?? [0, 0]));
      for (const k of Object.keys(objects)) want[k] = shot.show.includes(k) ? 1 : 0;
    };

    /* Fade a whole subtree by walking its materials. Cheaper and more robust
       than keeping a parallel list of every material in the scene. */
    const applyOpacity = (root, value) => {
      root.visible = value > 0.004;
      root.traverse((o) => {
        const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        for (const m of mats) {
          if (m.userData.baseOpacity === undefined) {
            m.userData.baseOpacity = m.opacity ?? 1;
          }
          m.transparent = true;
          m.opacity = m.userData.baseOpacity * value;
        }
      });
    };

    /* ---- loop --------------------------------------------------------- */
    const clock = new THREE.Clock();
    let raf = 0;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // Camera easing. A slow constant-rate approach reads as a crane move.
      const k = reduced ? 1 : 1 - Math.pow(0.0016, dt);
      camPos.lerp(wantPos, k);
      camTarget.lerp(wantTarget, k);

      pointer.x += (pointer.tx - pointer.x) * (1 - Math.pow(0.02, dt));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.pow(0.02, dt));

      camFrame.lerp(wantFrame, k);

      camera.position.copy(camPos);
      camera.position.x += pointer.x * 0.9;
      camera.position.y += -pointer.y * 0.55;

      // Solve the pan that puts the target at the requested screen position.
      // Half the frustum at the target distance gives the world size of one NDC
      // unit, so the offset is that times the requested NDC, negated: moving the
      // camera right moves the subject left.
      const dist = camera.position.distanceTo(camTarget);
      const halfH = dist * Math.tan((camera.fov * Math.PI) / 360);
      const halfW = halfH * camera.aspect;

      forward.subVectors(camTarget, camera.position).normalize();
      right.crossVectors(forward, upAxis).normalize();

      const panX = -camFrame.x * halfW;
      const panY = -camFrame.y * halfH;
      camera.position.addScaledVector(right, panX);
      camera.position.addScaledVector(upAxis, panY);
      camera.lookAt(camTarget.clone().addScaledVector(right, panX).addScaledVector(upAxis, panY));

      for (const key2 of Object.keys(objects)) {
        const target = want[key2];
        opacity[key2] += (target - opacity[key2]) * (1 - Math.pow(0.004, dt));
        applyOpacity(objects[key2], opacity[key2]);
      }

      if (!reduced) {
        for (const disc of objects.quad.userData.rotors ?? []) disc.rotation.z += dt * 26;
        objects.quad.position.y = 3.5 + Math.sin(t * 0.7) * 0.07;
        objects.quad.rotation.z = Math.sin(t * 0.5) * 0.03;

        objects.wing.position.x = 9 + Math.sin(t * 0.12) * 2.2;
        objects.wing.position.z = 7 + Math.cos(t * 0.12) * 2.2;
        objects.wing.rotation.y = -2.3 + t * 0.12;

        if (objects.radar.userData.head) objects.radar.userData.head.rotation.y += dt * 0.85;

        // The interceptor climbs whenever its slide is up, and rests nose-up on
        // the pad otherwise. The cycle is slow: this is a launch, not a loop.
        const launched = want.interceptor > 0.5;
        const climb = launched ? (Math.sin(t * 0.32 - Math.PI / 2) * 0.5 + 0.5) * 3.4 : 0;
        objects.interceptor.position.set(6, 0.9 + climb, 1.6 - climb * 0.55);
        objects.interceptor.rotation.set(-Math.PI / 2 + climb * 0.22, 0.5, 0);

        objects.waves.position.copy(objects.quad.position);
        for (const ring of objects.waves.userData.rings ?? []) {
          const phase = (ring.userData.phase + t * 0.34) % 1;
          const r = 0.5 + phase * 5.2;
          ring.scale.setScalar(r);
          ring.userData.fade = 1 - phase;
        }
      }

      renderer.render(scene, camera);
    };

    frame();
    apiRef.current = { setShot };

    const onResize = () => {
      if (!host.clientWidth || !host.clientHeight) return;
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    // Stop drawing entirely when the deck is not on screen.
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else {
        clock.getDelta();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointer);
      scene.traverse((o) => {
        o.geometry?.dispose?.();
        const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        for (const m of mats) m.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    apiRef.current?.setShot(slideId);
  }, [slideId]);

  return <div ref={hostRef} aria-hidden="true" className="absolute inset-0 z-0 bg-stratosphere" />;
}

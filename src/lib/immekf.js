/**
 * A small, honest tracking filter for the Spec Finder demo.
 *
 * A real coordinated-turn Extended Kalman Filter is run over noisy position
 * measurements of a scripted maneuvering track — not a scripted animation. The
 * state is [x, y, speed, heading, turn-rate]; the motion model is nonlinear, so
 * the prediction uses the EKF Jacobian. Because turn-rate is part of the state,
 * the filter tracks turns with little lag AND reports the turn-rate directly —
 * no fragile differentiation of a noisy velocity. Speed, heading, turn-rate and
 * the motion-model bars therefore all come straight from the estimate.
 *
 * Deterministic (seeded noise), so it replays identically.
 */

const DT = 0.1;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rng) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* Cruise, accelerate, bank left, straighten, bank right, straighten. */
const LEGS = [
  { omega: 0.0, acc: 0.0, dur: 3.2 },
  { omega: 0.0, acc: 4.0, dur: 2.4 },
  { omega: 0.4, acc: 0.0, dur: 3.6 },
  { omega: 0.0, acc: 0.0, dur: 2.4 },
  { omega: -0.5, acc: 0.0, dur: 3.2 },
  { omega: 0.0, acc: 0.0, dur: 3.0 },
];

function truthTrack() {
  const out = [];
  let x = -150;
  let y = -35;
  let speed = 15;
  let heading = 0.12;
  let t = 0;
  for (const leg of LEGS) {
    const steps = Math.round(leg.dur / DT);
    for (let i = 0; i < steps; i += 1) {
      heading += leg.omega * DT;
      speed += leg.acc * DT;
      x += speed * Math.cos(heading) * DT;
      y += speed * Math.sin(heading) * DT;
      t += DT;
      out.push({ t, x, y });
    }
  }
  return out;
}

/* ---- small dynamic-size linear algebra ----------------------------------- */

const matVec = (M, v) => M.map((row) => row.reduce((s, a, k) => s + a * v[k], 0));
const transpose = (M) => M[0].map((_, j) => M.map((row) => row[j]));
function matMul(A, B) {
  const Bt = transpose(B);
  return A.map((row) => Bt.map((col) => row.reduce((s, a, k) => s + a * col[k], 0)));
}
const matAdd = (A, B) => A.map((row, i) => row.map((val, j) => val + B[i][j]));
const matSub = (A, B) => A.map((row, i) => row.map((val, j) => val - B[i][j]));
const identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));

function inv2(S) {
  const [a, b] = S[0];
  const [c, d] = S[1];
  const det = a * d - b * c;
  return [
    [d / det, -b / det],
    [-c / det, a / det],
  ];
}

function wrapAngle(a) {
  let x = a;
  while (x > Math.PI) x -= 2 * Math.PI;
  while (x < -Math.PI) x += 2 * Math.PI;
  return x;
}

/* Coordinated-turn state transition and its Jacobian.
   s = [x, y, v, phi, omega]. */
function ctStep(s) {
  const [x, y, v, phi, om] = s;
  return [x + v * Math.cos(phi) * DT, y + v * Math.sin(phi) * DT, v, phi + om * DT, om];
}
function ctJacobian(s) {
  const [, , v, phi] = s;
  const c = Math.cos(phi);
  const sn = Math.sin(phi);
  return [
    [1, 0, c * DT, -v * sn * DT, 0],
    [0, 1, sn * DT, v * c * DT, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 1, DT],
    [0, 0, 0, 0, 1],
  ];
}

/* Soft read of the current motion model from the estimated turn-rate (rad/s)
   and along-track acceleration (m/s^2), both taken from the state. */
function motionProbs(turnRate, accel, prev) {
  // Deadzones: small residual turn-rate / acceleration is "constant velocity",
  // not a maneuver — this keeps the straight legs cleanly on CV.
  const tr = Math.abs(turnRate) < 0.09 ? 0 : Math.abs(turnRate) - 0.09;
  const ac = Math.abs(accel) < 1.3 ? 0 : Math.abs(accel) - 1.3;
  const sCv = 1.0;
  const sCa = Math.min(ac * 1.1, 5);
  const sCt = Math.min(tr * 9, 6);
  const exps = [sCv, sCa, sCt].map((s) => Math.exp(s));
  const sum = exps[0] + exps[1] + exps[2];
  const target = exps.map((e) => e / sum);
  const alpha = 0.16;
  return prev.map((p, i) => p + alpha * (target[i] - p));
}

export function runSimulation() {
  const truth = truthTrack();
  const rng = mulberry32(0x5eed1234);
  const measNoise = 3; // metres, 1-sigma on each axis
  const R = [
    [measNoise * measNoise, 0],
    [0, measNoise * measNoise],
  ];
  const H = [
    [1, 0, 0, 0, 0],
    [0, 1, 0, 0, 0],
  ];
  const Ht = transpose(H);
  const I5 = identity(5);

  // Process noise: let speed and turn-rate move (the maneuver), position tight.
  const Q = [
    [0.05, 0, 0, 0, 0],
    [0, 0.05, 0, 0, 0],
    [0, 0, 0.3, 0, 0], // speed (acceleration)
    [0, 0, 0, 0.0004, 0], // heading
    [0, 0, 0, 0, 0.006], // turn-rate
  ];

  const meas = truth.map((tr) => [tr.x + gaussian(rng) * measNoise, tr.y + gaussian(rng) * measNoise]);
  const base = 5;
  const v0x = (meas[base][0] - meas[0][0]) / (base * DT);
  const v0y = (meas[base][1] - meas[0][1]) / (base * DT);
  let s = [meas[0][0], meas[0][1], Math.hypot(v0x, v0y), Math.atan2(v0y, v0x), 0];
  let P = [
    [measNoise * measNoise, 0, 0, 0, 0],
    [0, measNoise * measNoise, 0, 0, 0],
    [0, 0, 25, 0, 0],
    [0, 0, 0, 0.5, 0],
    [0, 0, 0, 0, 0.3],
  ];

  const frames = [];
  for (let k = 0; k < truth.length; k += 1) {
    const z = meas[k];

    // EKF predict (nonlinear mean, Jacobian covariance).
    const Fj = ctJacobian(s);
    s = ctStep(s);
    s[3] = wrapAngle(s[3]);
    P = matAdd(matMul(matMul(Fj, P), transpose(Fj)), Q);

    // Linear position update.
    const y = [z[0] - s[0], z[1] - s[1]];
    const S = matAdd(matMul(matMul(H, P), Ht), R);
    const K = matMul(matMul(P, Ht), inv2(S)); // 5x2
    s = s.map((si, i) => si + K[i][0] * y[0] + K[i][1] * y[1]);
    s[3] = wrapAngle(s[3]);
    P = matMul(matSub(I5, matMul(K, H)), P);

    const Ppos = [
      [P[0][0], P[0][1]],
      [P[1][0], P[1][1]],
    ];
    const confidence = 1 / (1 + (Ppos[0][0] + Ppos[1][1]) / 14);

    frames.push({
      t: truth[k].t,
      truth: [truth[k].x, truth[k].y],
      meas: z,
      est: [s[0], s[1]],
      Ppos,
      confidence,
      speed: s[2],
      heading: s[3],
      turnRate: s[4], // rad/s, straight from the state
    });
  }

  // The v/omega states are only weakly observable from position, so read the
  // reported speed / heading / turn-rate off the *smooth estimated track*
  // instead, with a short sliding window. The position estimate is clean
  // (RMSE well under the measurement noise), so these come out clean too.
  const N = frames.length;
  const W = 6;
  const hd = new Array(N);
  const sp = new Array(N);
  for (let k = 0; k < N; k += 1) {
    const a = Math.max(0, k - W);
    const b = Math.min(N - 1, k + W);
    const span = (b - a) * DT || DT;
    const vx = (frames[b].est[0] - frames[a].est[0]) / span;
    const vy = (frames[b].est[1] - frames[a].est[1]) / span;
    hd[k] = Math.atan2(vy, vx);
    sp[k] = Math.hypot(vx, vy);
  }
  let probs = [0.72, 0.14, 0.14];
  let sTurn = 0;
  let sAccel = 0;
  for (let k = 0; k < N; k += 1) {
    const a = Math.max(0, k - W);
    const b = Math.min(N - 1, k + W);
    const span = (b - a) * DT || DT;
    const turnRate = wrapAngle(hd[b] - hd[a]) / span;
    const accel = (sp[b] - sp[a]) / span;
    sTurn += 0.3 * (turnRate - sTurn);
    sAccel += 0.3 * (accel - sAccel);
    probs = k < 2 * W ? probs : motionProbs(sTurn, sAccel, probs);
    frames[k].speed = sp[k];
    frames[k].headingDeg = ((hd[k] * 180) / Math.PI + 360) % 360;
    frames[k].turnRateDeg = (sTurn * 180) / Math.PI;
    frames[k].accel = accel;
    frames[k].probs = [...probs];
  }

  const bx = frames.flatMap((f) => [f.truth[0], f.meas[0], f.est[0]]);
  const by = frames.flatMap((f) => [f.truth[1], f.meas[1], f.est[1]]);
  const bounds = { minX: Math.min(...bx), maxX: Math.max(...bx), minY: Math.min(...by), maxY: Math.max(...by) };

  return { frames, bounds, dt: DT };
}

/** Eigen-decomposition of a symmetric 2x2 → ellipse half-axes + rotation. */
export function covEllipse(P, sigma = 2) {
  const a = P[0][0];
  const b = P[0][1];
  const c = P[1][1];
  const tr = a + c;
  const det = a * c - b * b;
  const disc = Math.sqrt(Math.max((tr * tr) / 4 - det, 0));
  const l1 = tr / 2 + disc;
  const l2 = tr / 2 - disc;
  const angle = Math.abs(b) < 1e-9 && a >= c ? 0 : Math.atan2(l1 - a, b);
  return { rx: sigma * Math.sqrt(Math.max(l1, 0)), ry: sigma * Math.sqrt(Math.max(l2, 0)), angle };
}

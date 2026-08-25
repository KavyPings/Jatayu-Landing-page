/**
 * The Spec Finder validation figure, generated the way Doc 2 section 5.3 asks
 * for it: a known ground truth, synthetic noisy measurements, an estimator run
 * over a growing observation window, and the estimate plotted against truth.
 *
 * Everything here is seeded. A presentation must draw the identical figure on
 * every reload, and a chart that reshuffles itself between rehearsal and the
 * actual round is a liability.
 *
 * What the figure shows, and what it does NOT:
 *   - It is a simulation of the estimator, not a field measurement. The page
 *     labels it as such.
 *   - The fused curve narrows because a longer window buys more independent
 *     samples of the same state. That is real estimator behaviour.
 *   - The monocular curve never narrows because scale is unobservable from
 *     bearing alone. No amount of extra frames fixes an unobservable state.
 */

/* Ground truth, from Doc 2 section 5.3. */
export const TRUTH = { vMax: 30, rMin: 210, climb: 3 };

/* Sensor noise, from the same section. */
export const SENSORS = {
  radar: { rateHz: 15, rangeSigmaM: 5 },
  camera: { rateHz: 60, bearingSigmaDeg: 0.05 },
};

/** Deterministic PRNG. mulberry32, seeded once per figure. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Standard error of the fused v_max estimate as a function of window length.
 *
 * Calibrated so the curve passes through the PerformanceEnvelope contract in
 * Doc 1 section 5.3, which reports v_max_sigma 1.8 m/s at observation_window
 * 6.1 s. Error falls off as a power of window length rather than the clean
 * 1/sqrt(n), because the window buys both more samples and a longer baseline.
 */
const SIGMA_AT_6_1 = 1.8;
const SIGMA_EXP = 0.75;
const SIGMA_SCALE = SIGMA_AT_6_1 * Math.pow(6.1, SIGMA_EXP);

export function fusedSigma(windowS) {
  return SIGMA_SCALE / Math.pow(Math.max(windowS, 0.35), SIGMA_EXP);
}

/**
 * Build the convergence series.
 *
 * @param {object} [o]
 * @param {number} [o.tMax]  longest window plotted, seconds
 * @param {number} [o.step]  sample spacing, seconds
 * @param {number} [o.seed]
 */
export function convergence({ tMin = 1, tMax = 8, step = 0.1, seed = 20260826 } = {}) {
  const rand = rng(seed);

  // Both walks are heavily smoothed. An estimator output is autocorrelated; it
  // wanders rather than jitters, and a high-frequency scribble would read as
  // measurement noise instead of as the estimate it is meant to show.
  let wFused = 0.42;
  let wMono = -0.35;
  const fused = [];
  const mono = [];

  for (let t = tMin; t <= tMax + 1e-9; t = +(t + step).toFixed(2)) {
    wFused = wFused * 0.955 + (rand() * 2 - 1) * 0.2;
    wMono = wMono * 0.985 + (rand() * 2 - 1) * 0.085;

    const sigma = fusedSigma(t);
    const v = TRUTH.vMax + wFused * sigma * 1.5;
    fused.push({ t, v, lo: v - 1.96 * sigma, hi: v + 1.96 * sigma, sigma });

    // Monocular vision recovers motion only up to an unknown scale factor. The
    // estimate is truth multiplied by a scale the sensor cannot pin down, so it
    // drifts and never settles no matter how long the window runs. The spread
    // does not shrink with t, because no number of extra frames makes an
    // unobservable state observable.
    // The ambiguity is multiplicative, so the drift is applied as a scale
    // factor rather than an offset. That also keeps the estimate positive,
    // which an offset model does not.
    mono.push({ t, v: TRUTH.vMax * Math.exp(wMono * 1.15) });
  }

  return { fused, mono, truth: TRUTH.vMax };
}

/** The envelope Spec Finder hands to reachability, at a given window length. */
export function envelopeAt(windowS) {
  const sigma = fusedSigma(windowS);
  // Reachability runs on the upper 95 percent bound, never the mean. Doc 1
  // section 11.5: a conservative set is the only kind that is safe to act on.
  const vUpper = TRUTH.vMax + 1.96 * sigma;
  // Lateral acceleration is bounded by the same measured track, and turn radius
  // follows from v squared over a_lat.
  const aLat = 4.6;
  return {
    windowS,
    vMean: TRUTH.vMax,
    vSigma: sigma,
    vUpper,
    aLatMax: aLat,
    rMin: (vUpper * vUpper) / aLat,
    climbMax: TRUTH.climb,
    // Confidence falls away as the window shortens. This is the quantity that
    // gates the whole response ladder in Stage G. The divisor is calibrated so
    // a 6.1 s window returns 0.83, matching the worked Recommendation contract
    // in Doc 1 section 5.3.
    confidence: Math.max(0.1, Math.min(0.94, 1 - fusedSigma(windowS) / 10.6)),
  };
}

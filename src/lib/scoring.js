/**
 * Stage G. Threat score, confidence gate, tier.
 *
 *     S = w1 C_class + w2 P_payload + w3 L_link + w4 A_overlap
 *
 * Weights are deployment configuration in the real system. The values here are
 * calibrated against the worked Recommendation contract in Doc 1 section 5.3,
 * which reports contributions of 0.34 classification, 0.36 payload, 0.40 RF band
 * and 0.45 asset overlap, summing to a threat score of 1.55 at confidence 0.83.
 *
 * Doc 1 section 18.4 names the weights as the one risk to declare up front: until
 * the system has run against real sensor noise at a real station they are set by
 * engineering judgement, not tuned. The page says so out loud rather than
 * presenting them as measured.
 */

export const WEIGHTS = { classification: 1, payload: 1, link: 0.55, overlap: 0.3 };

/* Doc 1 section 13.2. Below this the system declines to recommend a tier.
   Configurable per deployment; 0.70 is the setting used on this page. */
export const CONFIDENCE_GATE = 0.7;

const TIER_BREAKS = [
  { max: 0.55, tier: 1 },
  { max: 1.0, tier: 2 },
  { max: 1.4, tier: 3 },
  { max: Infinity, tier: 4 },
];

/**
 * Urgency scales inversely with time to reach, so an asset reachable in ten
 * seconds outweighs the same asset reachable in sixty. Capped at 1 so a very
 * short time-to-reach cannot make the term unbounded.
 */
export function urgency(firstReachableS, horizonS = 30) {
  if (firstReachableS == null) return 0;
  return Math.min(1, horizonS / Math.max(firstReachableS, 1));
}

/**
 * @param {object} o
 * @param {number} o.detectorConfidence   Stage C, calibrated probability
 * @param {number} o.classThreatPrior     Stage C, prior for the airframe family
 * @param {number} o.payloadRisk          Stage D, from the measured envelope
 * @param {number} o.linkRisk             Stage A, link-class risk
 * @param {Array}  o.atRisk               [{ criticality, firstReachableS }]
 * @param {number} o.confidence           fused confidence from every stage
 * @param {number} o.horizonS
 */
export function score({
  detectorConfidence = 0.94,
  classThreatPrior = 0.362,
  payloadRisk = 0.36,
  linkRisk,
  atRisk = [],
  confidence,
  horizonS = 30,
}) {
  const contributions = {
    classification: WEIGHTS.classification * detectorConfidence * classThreatPrior,
    payload: WEIGHTS.payload * payloadRisk,
    link: WEIGHTS.link * linkRisk,
    overlap: WEIGHTS.overlap * atRisk.reduce((sum, a) => sum + a.criticality * urgency(a.firstReachableS, horizonS), 0),
  };

  const total = Object.values(contributions).reduce((a, b) => a + b, 0);

  // The band on the score is driven by the same uncertainty that drives the
  // confidence, so a short observation window widens the band and lowers the
  // gate at the same time.
  const band = (1 - confidence) * 1.06;

  const gated = confidence < CONFIDENCE_GATE;
  const tier = gated ? null : TIER_BREAKS.find((b) => total < b.max).tier;

  return {
    contributions,
    total,
    band,
    confidence,
    gated,
    tier,
    label: gated ? 'HOLD AND GATHER' : `TIER ${tier}`,
  };
}

export const CONTRIBUTION_LABELS = {
  classification: 'Classification',
  payload: 'Payload and size',
  link: 'RF link type',
  overlap: 'Asset overlap',
};

/** Why the engine landed where it did, in one sentence a commander can audit. */
export function rationale({ result, link, atRisk, windowS }) {
  if (result.gated) {
    return `Observation window is ${windowS.toFixed(1)} s. Confidence ${result.confidence.toFixed(
      2,
    )} sits below the ${CONFIDENCE_GATE.toFixed(2)} gate, so no tier is recommended. Hold the turret on the track and extend the window.`;
  }
  const names = atRisk.map((a) => a.name).join(' and ');
  const soonest = atRisk.length ? Math.min(...atRisk.map((a) => a.firstReachableS)) : null;
  const reach = atRisk.length
    ? `${names} ${atRisk.length > 1 ? 'fall' : 'falls'} inside the reachable set, the earliest at ${soonest.toFixed(1)} s.`
    : 'No named asset falls inside the reachable set at this horizon.';
  const jam =
    link.id === 'silent'
      ? 'Track is RF silent, so jamming is definitionally useless.'
      : link.id === 'hopping'
        ? 'Link is frequency hopping, so jamming needs a wideband barrage and may still fail.'
        : link.id === 'non_ism'
          ? 'Link is outside ISM, so jamming is assessed unlikely to work.'
          : 'Link is a standard ISM protocol and is assessed jammable.';
  return `${jam} ${reach}`;
}

/**
 * Every visible string and number on the page.
 * Sourced from system specifications, condensed to ~30% for high-impact pitch delivery.
 */

export const STATUS = {
  working: { label: 'Working', rank: 0 },
  simulated: { label: 'Simulated', rank: 1 },
  designed: { label: 'Designed', rank: 2 },
  mocked: { label: 'Mocked input', rank: 3 },
};

export const NAV = [
  { id: 'gap', label: 'The gap' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'latency', label: 'Latency' },
  { id: 'economics', label: 'Economics' },
  { id: 'status', label: 'Status' },
];

export const HERO = {
  wordmark: 'JATAYU',
  headlineTop: 'Detection is solved.',
  headlineBottom: 'The decision is not.',
  sub: 'Jatayu computes drone reachability, asset threats, and cost-optimal countermeasures in real time.',
  cta: { label: 'Walk the pipeline', href: '#pipeline' },
};

export const INCIDENTS = [
  {
    year: '2018',
    place: 'Gatwick Airport',
    country: 'UK',
    what: '33-hour runway closure, 1,000+ flights canceled, ~£50M lost.',
    failure: 'Visual tracking without classification or confident response authority.',
    scale: 'wide',
  },
  {
    year: '2021',
    place: 'Jammu Air Base',
    country: 'India',
    what: 'First drone-borne explosive strike on an Indian military station.',
    failure: 'Low-signature craft operating below traditional defense thresholds.',
    scale: 'narrow',
  },
  {
    year: '2024',
    place: 'Tower 22',
    country: 'Jordan',
    what: 'One-way attack drone killed 3 personnel, injured 47+.',
    failure: 'Friend-or-foe confusion during concurrent friendly drone return.',
    scale: 'narrow',
  },
  {
    year: '2025',
    place: 'Punjab Border',
    country: 'India',
    what: '272 drones intercepted; 367 kg contraband & 200 firearms recovered.',
    failure: 'Destruction destroys evidence; forced intact recovery required.',
    scale: 'wide',
  },
];

export const STAGES = [
  {
    id: 'detection',
    stage: 'C',
    name: 'Object detection',
    kicker: 'Frequency-domain super-resolution + teacher→student distillation',
    status: 'working',
    statusNote: 'Trained end-to-end on Pascal VOC 2007. Student matches teacher accuracy from 16× fewer input pixels.',
    body: [
      {
        q: 'Frequency-domain SR (MRU)',
        a: 'A conv encoder predicts amplitude, frequency and phase maps; their cosine-wave sum reconstructs high-frequency detail no bicubic upsample can recover.',
      },
      {
        q: 'Teacher → student distillation',
        a: 'Student detector weights are initialized from the frozen HR teacher, then trained with a frequency-domain loss distilled from teacher backbone/FPN features.',
      },
    ],
    caveat: {
      title: 'Not a held-out benchmark',
      text: 'mAP is evaluated on the VOC2007 trainval split, not a held-out test split — an internal teacher/student consistency check, not a paper-comparable number.',
    },
    tech: ['PyTorch', 'torchvision Faster R-CNN', 'ResNet-18 + FPN', 'DFT frequency loss', 'Teacher→Student KD'],
  },
  {
    id: 'specfinder',
    stage: 'D',
    name: 'Spec Finder',
    kicker: 'Track history to a filtered flight state',
    status: 'simulated',
    statusNote: 'Validated against ground truth in simulation.',
    body: [
      {
        q: 'IMM-EKF core',
        a: 'Constant-velocity, constant-acceleration and coordinated-turn models run at once; the filter weights whichever fits.',
      },
      {
        q: 'Longer look, tighter state',
        a: 'Radar range plus camera bearing resolves the scale one camera cannot. A longer window shrinks the error bars.',
      },
      {
        q: 'Sensor-agnostic, database-free',
        a: 'Any timestamped track will do. No drone database is required, so an unknown airframe still gets an envelope.',
      },
    ],
    tech: ['NumPy', 'SciPy', 'FilterPy UKF/IMM', 'Matplotlib'],
  },
  {
    id: 'reachability',
    stage: 'E',
    name: 'Hamilton-Jacobi reachability',
    kicker: 'Every place the drone can still reach',
    status: 'designed',
    statusNote: 'Closed-form tier runs live on this deck.',
    body: [
      {
        q: 'The set, not a guess',
        a: 'Not a prediction. Every point the drone could occupy at t+N, from its measured speed and turn limits.',
      },
      {
        q: 'Outside means safe',
        a: 'An outer bound, so nothing reachable is missed. Anything outside it is safe for that horizon.',
      },
      {
        q: 'Flags are geometry',
        a: 'An asset is flagged because it geometrically falls inside the set. Nothing here is drawn by hand.',
      },
    ],
    correction: {
      title: 'The name',
      text: 'Hamilton-Jacobi reachability: level sets from game theory, not Jacobian linearisation. Different methods.',
    },
    caveat: {
      title: 'What runs here',
      text: 'The live figure is the closed-form Dubins tier, exact for that model. The guaranteed 3D set needs a grid solver, still on the roadmap.',
    },
    tech: ['NumPy', 'SciPy', 'hj_reachability (JAX)', 'Shapely'],
  },
  {
    id: 'radio',
    stage: 'A',
    name: 'RF spectrum monitoring',
    kicker: 'One added signal on a confirmed track',
    status: 'mocked',
    statusNote: 'Live toggle in UI; backend requires SDR hardware.',
    body: [
      {
        q: 'Wideband survey',
        a: 'A 300 MHz to 6 GHz sweep baselines the station and flags deviations: new emitters, hop patterns.',
      },
      {
        q: 'Link classification',
        a: 'One coarse attribute on the track: ISM, non-ISM, hopping or silent. No model identification needed.',
      },
      {
        q: 'Directional cue',
        a: 'A coherent array gives bearing. Without it you only know something is emitting somewhere.',
      },
    ],
    legal:
      'Receiving is passive and lawful. Transmitting is WPC-restricted and lives behind operator authorisation.',
    tech: ['KrakenSDR DF Array', 'GNU Radio', 'DroneRF', 'scikit-learn'],
  },
  {
    id: 'twin',
    stage: 'F',
    name: 'Digital twin',
    kicker: 'Geofenced asset risk analysis',
    status: 'designed',
    statusNote: 'Base asset registry active; Cesium 3D visualizer next.',
    body: [
      {
        q: 'Asset Registry & Weights',
        a: 'Geofenced volumes for runway, apron, fuel, munitions and C2, each with a commander-set criticality weight.',
      },
      {
        q: 'Point-in-Polygon Containment',
        a: 'Real-time intersection of the reachable set against every asset volume.',
      },
      {
        q: 'Air-Gapped C2 Pipeline',
        a: 'Cesium quantised mesh and 3D Tiles, pushed over a WebSocket in under 100 ms.',
      },
    ],
    security: {
      title: 'Classification Notice',
      text: 'Notional layout. Real ones are built on-site by cleared personnel and never leave the station network.',
    },
    tech: ['CesiumJS', 'FastAPI WebSockets', 'Shapely', 'CGAL', '3D Tiles'],
  },
  {
    id: 'decision',
    stage: 'G',
    name: 'Fusion and decision',
    kicker: 'Cost-optimal effector allocation',
    status: 'designed',
    statusNote: 'Scoring & allocation logic specified.',
    body: [
      {
        q: 'Multi-Channel Scoring',
        a: 'Four channels summed: classification, payload, link type, and urgency-weighted asset overlap.',
      },
      {
        q: 'Uncertainty Propagation',
        a: 'Sensor noise and filter covariance combine into one calibrated confidence.',
      },
      {
        q: 'HOLD & GATHER Safeguard',
        a: 'Below the gate the system refuses to recommend a tier and orders a longer look instead.',
      },
    ],
    tech: ['Hungarian Algorithm', 'FastAPI', 'Calibrated Scoring', 'Audit Logging'],
  },
];

export const TIERS = [
  { tier: 1, action: 'Monitor & Track', reversible: true, cost: '~ ₹0', trigger: 'Low score or low confidence.' },
  {
    tier: 2,
    action: 'RF Soft-Kill (Jam / Spoof)',
    reversible: true,
    cost: '₹5,000',
    trigger: 'ISM link, no immediate critical asset threat.',
  },
  {
    tier: 3,
    action: 'Physical Soft-Kill (Net / Interceptor)',
    reversible: true,
    cost: '₹1.5L to 3L',
    trigger: 'Jamming ineffective or intact recovery required.',
  },
  {
    tier: 4,
    action: 'Hard-Kill (Kinetic / Missile)',
    reversible: false,
    cost: '₹ Crores',
    trigger: 'High score, high confidence, critical asset at risk.',
  },
];

export const LINK_CLASSES = [
  {
    id: 'ism',
    label: 'ISM',
    band: '2.4 / 5.8 GHz',
    meaning: 'Commercial platform (OcuSync / Wi-Fi).',
    implication: 'High jamming susceptibility; Tier 2 soft-kill first.',
    risk: 0.18,
    tier: 2,
    marks: [2400, 5800],
  },
  {
    id: 'non_ism',
    label: 'Non-ISM',
    band: '1,180 MHz',
    meaning: 'Hardened or military telemetry link.',
    implication: 'Jamming ineffective; escalate to Tier 3/4.',
    risk: 0.55,
    tier: 3,
    marks: [1180],
  },
  {
    id: 'hopping',
    label: 'Frequency Hopping',
    band: '480 hops/sec',
    meaning: 'Anti-jamming spread spectrum design.',
    implication: 'Narrowband jamming fails; wideband required.',
    risk: 0.72,
    tier: 3,
    marks: [900, 1400, 2000, 2600, 3300, 4100, 4900, 5600],
  },
  {
    id: 'silent',
    label: 'RF Silent',
    band: 'No Emission',
    meaning: 'Autonomous, pre-programmed, or fiber-guided.',
    implication: 'RF jamming useless; immediate physical escalation.',
    risk: 0.9,
    tier: 4,
    marks: [],
  },
];

export const LATENCY = [
  { step: 'Radar track confirmation', lo: 1.5, hi: 3.0, note: 'Multi-scan verification.' },
  { step: 'Turret slew to cue', lo: 0.5, hi: 1.5, note: 'High-speed PTZ slew.' },
  { step: 'Object detection & classification', lo: 0.1, hi: 0.3, note: 'Edge GPU cropped SAHI.' },
  {
    step: 'Spec Finder observation window',
    lo: 4.0,
    hi: 8.0,
    note: 'Dominant window for track history.',
    dominant: true,
  },
  { step: 'HJ reachability computation', lo: 0.1, hi: 0.3, note: 'GPU-parallelized grid solver.' },
  { step: 'Digital twin intersection', lo: 0.01, hi: 0.05, note: 'Point-in-polygon test.' },
  { step: 'Decision scoring & allocation', lo: 0.01, hi: 0.05, note: 'Real-time assignment.' },
];

export const LATENCY_CHECK = {
  budgetLo: 6,
  budgetHi: 13,
  cases: [
    {
      label: 'Fixed wing at 30 m/s (5 km range)',
      flight: 167,
      margin: '13:1 to 28:1',
      note: 'Target travels 180 to 390 m during system decision cycle.',
    },
    {
      label: 'Fast target at 50 m/s (3 km range)',
      flight: 60,
      margin: '4.6:1 margin',
      note: 'Comfortable decision buffer for worst-case threat.',
    },
  ],
};

/**
 * The cost model, from `Knowledge base/cost analysis/`.
 *
 * Every figure here is computed in that folder's Python model, not asserted.
 * `05_JATAYU_Cost_Analysis.md` carries the derivations, the assumptions
 * register, and the stress cases; the numbers below are the outputs.
 */
export const COST = {
  /* Capital cost of a Configuration B station: detect, decide, soft-kill.
     These lines are the §5.1 and §5.2 tables, grouped for legibility. They
     sum to the ₹13.66 Cr headline exactly, so the chart and the total agree. */
  stack: [
    { label: 'Radar, 3 units', cr: 5.4, group: 'sensing' },
    { label: 'Soft-kill effectors', cr: 3.63, group: 'effectors' },
    { label: 'EO and IR turrets, 6', cr: 1.92, group: 'sensing' },
    { label: 'Network and C2', cr: 0.64, group: 'infra' },
    { label: 'RF sensing and DF', cr: 0.64, group: 'sensing' },
    { label: 'Masts, power, civil', cr: 0.45, group: 'infra' },
    { label: 'Integration and SAT', cr: 0.4, group: 'infra' },
    { label: 'Edge GPU pair', cr: 0.22, group: 'jatayu' },
    { label: 'Digital twin build', cr: 0.18, group: 'jatayu' },
    { label: 'Acoustic arrays, 6', cr: 0.18, group: 'sensing' },
  ],
  station: 13.66,

  /* Jatayu's own marginal cost at a station already buying a counter-UAS
     suite. §7. Everything else in the stack is hardware the IAF is procuring
     regardless of whether this project exists. */
  marginal: {
    total: 0.72,
    pctOfStation: 5.3,
    lines: [
      { label: 'Edge GPU inference pair', cr: 0.22 },
      { label: 'Digital twin build', cr: 0.18 },
      { label: 'Integration share', cr: 0.2 },
      { label: 'Site licence and config', cr: 0.12 },
    ],
    opexPerYear: 0.25,
  },

  /* Four savings channels, three scenarios. §8. Each is modelled separately so
     any one can be discounted without collapsing the case. */
  channels: [
    { key: 'effector', label: 'Effector right-sizing' },
    { key: 'asset', label: 'Asset loss avoided' },
    { key: 'downtime', label: 'Downtime avoided' },
    { key: 'manpower', label: 'Task-saturation relief' },
  ],
  scenarios: [
    {
      id: 'conservative',
      label: 'Conservative',
      tracks: 20,
      note: 'Interior station, peacetime',
      effector: 0.22,
      asset: 0.2,
      downtime: 0.48,
      manpower: 0.12,
      total: 1.02,
      paybackMonths: 11.2,
    },
    {
      id: 'base',
      label: 'Base',
      tracks: 40,
      note: 'Forward station, normal conditions',
      effector: 4.04,
      asset: 0.6,
      downtime: 1.44,
      manpower: 0.36,
      total: 6.44,
      paybackMonths: 1.4,
      reference: true,
    },
    {
      id: 'high',
      label: 'High threat',
      tracks: 90,
      note: 'Border station, Operation Sindoor tempo',
      effector: 12.07,
      asset: 2.6,
      downtime: 3.84,
      manpower: 0.6,
      total: 19.11,
      paybackMonths: 0.5,
    },
  ],

  /* §9.4. The model run with the benefit assumptions stripped almost to zero.
     This is the honest lower bound and it is still defensible. */
  stressFloor: { label: 'Stress floor', total: 0.4, paybackMonths: 57.6, note: 'One engagement downgraded a year, nothing else' },

  /* §9.5. The cleanest statement of the case. */
  breakEven: {
    firstYearCost: 0.97,
    hardKillsPerYear: 2.4,
    blendedHardKill: 0.4,
    vshorad: 1.2,
  },

  /* §6.3 and §9.2. The programme, not the station. */
  programme: {
    development: 9.92,
    rollout: 21.6,
    total: 31.52,
    stations: 30,
    fleetAnnualBase: 185.61,
    paybackMonthsBase: 2.0,
    tenYearSaving: 1857,
    returnMultiple: 59,
  },

  /* §9.6. The base case leans on one weak assumption, so it is swept. */
  hardKillSweep: [
    { label: 'Micro-missile only', unit: 0.05, total: 2.94, paybackMonths: 3.2 },
    { label: 'Blended mix', unit: 0.4, total: 6.44, paybackMonths: 1.4, base: true },
    { label: 'VSHORAD missile', unit: 1.2, total: 14.44, paybackMonths: 0.6 },
  ],

  /* §10. The estimate reconciles with an independent market band. */
  validation: { band: [8, 15], source: 'Motilal Oswal, India C-UAS addressable market' },
};

export const FRAMING =
  'Detection is commoditised. Jatayu spends its engineering on the decision layer, because that is where real incidents have gone wrong.';

/**
 * Frequency-domain low-resolution object detector. From-scratch re-implementation
 * of the paper cited below, condensed for the deck: see
 * `object detection details/object detection details.md` (write-up) and
 * `main.pdf` (source paper) for the full material this is drawn from.
 */
export const DETECTION = {
  paper: {
    title: 'Enhancing object detection in low-resolution images via frequency domain learning',
    authors: 'Gao, S., Chen, Y., Cui, N., & Qin, W.',
    venue: 'Array, 22, 100342 (Elsevier, 2024)',
    doi: '10.1016/j.array.2024.100342',
    quote:
      'Due to the lack of details and frequency information, even state-of-the-art detection methods face challenges in accurately identifying objects.',
  },
  dataset: { name: 'Pascal VOC 2007', images: 5011, classes: 20, split: 'trainval' },
  example: { sample: 'voc_0626', class: 'bird', confidence: 1.0 },
  paths: [
    {
      id: 'teacher',
      label: 'Teacher',
      icon: 'teacher',
      input: '256×256 HR',
      sr: '1× enhance',
      note: 'Detail enhancement only — establishes the upper bound.',
    },
    {
      id: 'student',
      label: 'Student',
      icon: 'student',
      input: '64×64 LR',
      sr: '4× reconstruct',
      note: 'Init. from frozen teacher weights, then distilled.',
    },
  ],
  detector: 'ResNet-18 + FPN Faster R-CNN',
  distill: {
    formula: 'loss = L_det + 0.1 · L_EHR + 0.1 · L_KD',
    note: 'Frequency-domain (DFT) loss aligns enhanced images and backbone/FPN features.',
  },
  results: [
    { who: 'Teacher', input: '256×256 HR', map: 90.44 },
    { who: 'Student', input: '64×64 LR', map: 91.51 },
  ],
  weights: { total: 148, shared: 80, changed: 68 },
  stats: [
    { value: '16×', label: 'fewer input pixels' },
    { value: '+1.08', label: 'pt mAP, student ahead' },
    { value: '80/148', label: 'layers byte-identical' },
  ],
};

export const PLACEHOLDER = {
  team: {
    institution: 'SIH 2026',
    problemId: 'JATAYU Counter-UAS',
    round: 'Final Presentation',
  },
};

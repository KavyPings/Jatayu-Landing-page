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
        a: 'Runs constant-velocity, constant-acceleration and coordinated-turn models at once, estimating which best explains the track and filtering it into a physical state.',
      },
      {
        q: 'Longer look, tighter state',
        a: 'Fusing radar range with camera bearing resolves the scale a single camera cannot, and a longer observation window shrinks the uncertainty on the estimate.',
      },
      {
        q: 'Sensor-agnostic, database-free',
        a: 'Consumes a generic timestamped track — radar, EO/IR or synthetic — and needs no drone database; a reference envelope only enriches it, so unknown airframes still flow through.',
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
        a: 'We do not predict where the drone goes. We bound every place it could reach in the next N seconds, from its measured speed and turn limits.',
      },
      {
        q: 'Outside means safe',
        a: 'The set is an outer bound: nothing reachable is missed, so an asset outside it is safe for that horizon. Arrival times fall out of the same sweep.',
      },
      {
        q: 'Flags are geometry',
        a: 'An asset is flagged only because it sits inside the set. Move the turn radius and the flags change on their own; nothing is drawn by hand.',
      },
    ],
    correction: {
      title: 'The name',
      text: 'This is Hamilton-Jacobi reachability: level sets from game theory, not Jacobian linearization. The two get confused, but they are different methods.',
    },
    caveat: {
      title: 'What runs here',
      text: 'The live figure is the closed-form Dubins tier: flat, and exact for that model. The guaranteed 3D set needs a grid solver, still on the roadmap, because a grid costs exponentially more with each added dimension. So the fast tier is what runs today.',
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
        a: 'A 300 MHz–6 GHz sweep baselines normal RF activity and flags deviations: new emitters, unusual patterns, and frequency-hopping behaviour.',
      },
      {
        q: 'Link classification',
        a: 'RF behaviour becomes a coarse attribute of the track — ISM, non-ISM, hopping, or RF-silent — without needing to identify an exact drone model from its signal.',
      },
      {
        q: 'Directional cue',
        a: 'A coherent antenna array estimates the bearing of an emitter, letting RF activity be correlated with a physically detected track.',
      },
    ],
    legal:
      'Receive-only monitoring is passive and lawful. Active RF jamming/spoofing is restricted under WPC rules and executed only via authorized effectors.',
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
        a: 'Geofenced 3D volumes for runways, hangars, fuel depots, and C2 nodes with commander-assigned criticality weights.',
      },
      {
        q: 'Point-in-Polygon Containment',
        a: 'Evaluates dynamic 3D intersection between computed reachable sets and base assets in real time.',
      },
      {
        q: 'Air-Gapped C2 Pipeline',
        a: 'CesiumJS quantized mesh + 3D Tiles pushed via FastAPI WebSockets at < 100 ms updates.',
      },
    ],
    security: {
      title: 'Classification Notice',
      text: 'Base layout is notional. Deployed twins are generated on-site within air-gapped networks.',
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
        a: 'Fuses detector confidence, payload risk, RF link profile, and urgency-weighted asset criticality.',
      },
      {
        q: 'Uncertainty Propagation',
        a: 'Combines sensor noise and filter covariances into calibrated confidence intervals.',
      },
      {
        q: 'HOLD & GATHER Safeguard',
        a: 'Below confidence threshold, system refuses commit and orders continued observation & Spec Finder refinement.',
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
    cost: '₹1.5L – 3L',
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
      note: 'Target travels 180–390 m during system decision cycle.',
    },
    {
      label: 'Fast target at 50 m/s (3 km range)',
      flight: 60,
      margin: '4.6:1 margin',
      note: 'Comfortable decision buffer for worst-case threat.',
    },
  ],
};

export const COSTS = [
  { label: 'RF Jammer / Spoofer', sub: 'marginal cost per engagement', inr: 5e3, side: 'defender' },
  { label: 'Net / Interceptor Drone', sub: 'reusable soft-kill option', inr: 2.25e5, side: 'defender' },
  { label: 'Commercial Quadcopter', sub: 'typical threat vehicle', inr: 1.7e5, side: 'threat' },
  { label: 'Shahed-Class Attack Drone', sub: 'heavy threat vehicle', inr: 3.15e6, side: 'threat' },
  { label: 'PAC-3 Missile Interceptor', sub: 'cost-prohibitive hard kill', inr: 3.5e8, side: 'defender' },
];

export const TRIAGE = [
  { label: '10 annual intrusions, all hard-kill missiles', crore: 350 },
  { label: 'Same 10, triaged (7 jam, 2 net, 1 missile)', crore: 35.05 },
];

export const PROOF = {
  built: [
    { stage: 'C', name: 'Object detection', how: 'Live image inference.', backing: 'Working YOLOv11 engine.' },
    { stage: 'E', name: 'Reachability', how: 'Live Dubins solver.', backing: 'IEEE CDC control theory.' },
    { stage: 'F', name: 'Digital twin', how: 'Base asset registry.', backing: 'Notional station map.' },
    { stage: 'G', name: 'Fusion & decision', how: 'Live scoring matrix.', backing: 'Multi-criteria engine.' },
  ],
  asserted: [
    { stage: 'A', name: 'RF classification', how: 'Live UI toggle.', backing: 'SDR RF fingerprinting.' },
    { stage: 'B', name: 'Tracking', how: 'Synthetic track feed.', backing: 'Standard radar telemetry.' },
    { stage: 'D', name: 'Spec Finder', how: 'Simulated tracks.', backing: 'UKF/IMM radar+EO fusion.' },
  ],
};

export const FRAMING =
  'Detection is commoditized. Jatayu focuses engineering on the decision layer — where incidents fail and cost escalates.';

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

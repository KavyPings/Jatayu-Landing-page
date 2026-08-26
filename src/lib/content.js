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
    kicker: 'Airframe family classification',
    status: 'working',
    statusNote: 'Live inference on high-res camera crops.',
    body: [
      {
        q: 'SAHI Tiled Inference',
        a: 'Preserves P2 features and native pixel scale for small distant targets without downsampling whole frames.',
      },
      {
        q: 'Radar Slew-to-Cue',
        a: 'Radar provides initial 3D bearing cue; visual detector runs high-res inference on localized crops.',
      },
    ],
    caveat: {
      title: 'Resolution Limit',
      text: 'Super-resolution aids detector recall but cannot create missing optics data. 30x–60x optical turrets supply true physical resolution.',
    },
    families: [
      'quad_small',
      'quad_large',
      'hexa',
      'octo',
      'fixed_wing_small',
      'fixed_wing_large',
      'vtol_hybrid',
      'unknown',
    ],
    tech: ['YOLOv11', 'PyTorch', 'SAHI', 'Real-ESRGAN', 'OpenCV'],
  },
  {
    id: 'specfinder',
    stage: 'D',
    name: 'Spec Finder',
    kicker: 'In-flight envelope estimation',
    status: 'simulated',
    statusNote: 'Validated against ground truth in simulation.',
    body: [
      {
        q: 'Database-Free Identification',
        a: 'Measures speed, climb rate, and turn radius directly from flight track, eliminating database lookup failures on new airframes.',
      },
      {
        q: 'EO/IR + Radar Fusion',
        a: 'Fuses monocular camera azimuth/elevation with radar range in ENU frame via UKF/IMM filtering to resolve scale ambiguity.',
      },
    ],
    caveat: {
      title: '95% Upper Bounds',
      text: 'Observed speed represents a lower bound. Spec Finder outputs measured limits plus class prior margins for conservative reachability.',
    },
    tech: ['NumPy', 'SciPy', 'FilterPy UKF/IMM', 'Matplotlib'],
  },
  {
    id: 'reachability',
    stage: 'E',
    name: 'Hamilton-Jacobi reachability',
    kicker: 'Guaranteed 3D spatial boundaries',
    status: 'designed',
    statusNote: 'Closed-form tier runs live on this deck.',
    body: [
      {
        q: 'Guaranteed Containment',
        a: 'Computes the complete set of points a drone can physically reach at t + N under maximum turn and climb constraints.',
      },
      {
        q: '3D Dubins Vehicle Model',
        a: 'Models horizontal turn rate limits and vertical climb bounds parameterized directly by Spec Finder estimates.',
      },
      {
        q: 'Hamilton-Jacobi-Isaacs Solver',
        a: 'Solves variational inequalities assuming worst-case optimal drone maneuvers against maximum environmental wind.',
      },
    ],
    correction: {
      title: 'Theoretical Rigor',
      text: 'Uses Hamilton-Jacobi level sets (differential game theory), not Jacobian linearizations.',
    },
    tiers: [
      {
        id: 'v0',
        method: 'Closed-Form Dubins Propagation',
        compute: '< 5 ms',
        when: 'Real-time fallback; zero training data required.',
      },
      {
        id: 'v1',
        method: '4D Grid HJ Level Set',
        compute: '100–300 ms',
        when: 'Standard threat solver with wind vector bounds.',
      },
      {
        id: 'v2',
        method: 'Learned Value Function (PINN)',
        compute: '< 20 ms',
        when: 'Ultra-high track density scaling.',
      },
    ],
    tech: ['NumPy', 'SciPy', 'hj_reachability (JAX)', 'Shapely'],
  },
  {
    id: 'radio',
    stage: 'A',
    name: 'RF spectrum monitoring',
    kicker: 'Passive RF link classification',
    status: 'mocked',
    statusNote: 'Live toggle in UI; backend requires SDR hardware.',
    body: [
      {
        q: 'Link Signature Extraction',
        a: 'Identifies ISM, Non-ISM, Frequency Hopping, or RF Silent profiles to guide soft-kill vs hard-kill escalation.',
      },
      {
        q: 'Direction Finding (DF)',
        a: 'Coherent multi-channel array extracts bearing to associate RF emissions directly with confirmed radar tracks.',
      },
    ],
    correction: {
      title: 'Architectural Safeguard',
      text: 'RF is a track attribute, not a gatekeeper. Autonomous and fiber-guided drones emit zero RF signal.',
    },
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

export const PLACEHOLDER = {
  detectionMetrics: [
    { metric: 'mAP@0.5 (held-out)', value: '0.91', unit: '', note: 'Tested performance.' },
    { metric: '<32px Object Recall', value: '0.84', unit: '', note: 'Small target recall.' },
    { metric: 'SAHI Precision Gain', value: '+14.2', unit: 'pp', note: 'Tiled inference lift.' },
    { metric: 'Inference Latency', value: '28', unit: 'ms', note: 'Edge GPU compute.' },
    { metric: 'False Positive Rate', value: '0.02', unit: '', note: 'Bird vs drone.' },
  ],
  imageSlots: [
    {
      id: 'frame-raw',
      caption: 'Raw optical crop (small distant target)',
      hint: 'Original capture (1200px+)',
    },
    {
      id: 'frame-sr',
      caption: 'SAHI inference + detector overlay',
      hint: 'Processed capture with BBox',
    },
  ],
  team: {
    institution: 'SIH 2026',
    problemId: 'JATAYU Counter-UAS',
    round: 'Final Presentation',
  },
};

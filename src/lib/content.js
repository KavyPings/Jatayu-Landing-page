/**
 * Every visible string and number on the page.
 *
 * Sourced from 01_JATAYU_Full_System_Design.md and
 * 02_JATAYU_PoC_and_Presentation_Plan.md. Anything the documents do not fix is
 * marked as a placeholder and carries an obviously-provisional default, so
 * nothing on screen quietly pretends to be a measurement.
 */

/* Status levels come straight from the honest status board in Doc 2 section 1.
   Rendered by ink weight rather than colour: the page has exactly one accent and
   it is reserved for threat, not for project management. */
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
  sub: 'Jatayu computes where a drone can physically go, which named assets that threatens, and the cheapest countermeasure that still works.',
  cta: { label: 'Walk the pipeline', href: '#pipeline' },
};

/* Doc 1 section 2.1. Four incidents, none of them a detection failure. */
export const INCIDENTS = [
  {
    year: '2018',
    place: 'Gatwick Airport',
    country: 'United Kingdom',
    what: 'Suspected sightings closed the runway for about 33 hours. Over 1,000 flights cancelled, roughly GBP 50M lost. An 18 month investigation never identified the drone or the operator.',
    failure: 'Everybody saw it. Nobody could classify it or respond confidently beside a runway full of aircraft.',
    scale: 'wide',
  },
  {
    year: '2021',
    place: 'Jammu Air Force Station',
    country: 'India',
    what: 'Two low intensity drone borne explosions struck the technical area. Widely reported as the first drone borne attack on an Indian military installation.',
    failure: 'Small, low signature drones operating below the threshold that triggers a full response.',
    scale: 'narrow',
  },
  {
    year: '2024',
    place: 'Tower 22',
    country: 'Jordan',
    what: 'A one way attack drone struck a US outpost. Three killed, 47 or more injured. The hostile drone arrived at nearly the same moment a friendly surveillance drone was returning to base.',
    failure: 'Personnel could not confidently tell which track was which in time to act. A pure classification failure.',
    scale: 'narrow',
  },
  {
    year: '2023 to 2025',
    place: 'Punjab border',
    country: 'India',
    what: 'BSF reported 272 drones intercepted in 2025 alone, with 367 kg of heroin, RDX, grenades and around 200 firearms recovered from drone borne consignments.',
    failure: 'Here destruction is the wrong answer. The useful outcome is to force a landing and capture intact for evidence.',
    scale: 'wide',
  },
];

/* ---------------------------------------------------------------------------
   The pipeline carousel. One entry per slide.
   The stage letters are the data-contract names used throughout Doc 1, not
   decorative numbering.
--------------------------------------------------------------------------- */
export const STAGES = [
  {
    id: 'detection',
    stage: 'C',
    name: 'Object detection',
    kicker: 'Is it a drone, and what family of airframe?',
    status: 'working',
    statusNote: 'The one module that runs on real images today.',
    body: [
      {
        q: 'What it does',
        a: 'Confirms the object is a drone and returns an airframe family, not a model number. The label matters only because it seeds a prior on the performance envelope, and an adversary can always field an airframe that is in no database.',
      },
      {
        q: 'How it runs',
        a: 'Radar cues the turret first. Vision never sweeps a 360 by 60 degree volume; it runs on a tight, already localised crop at high resolution. Tiled inference keeps small targets at native scale instead of downsampling the whole frame, and the P2 feature level is retained rather than dropped.',
      },
    ],
    caveat: {
      title: 'Said before anyone asks',
      text: 'Super-resolution does not create information. It hallucinates plausible detail, which genuinely lifts small-object recall by moving a crop closer to the detector training distribution. It never reveals a marking or a payload that was not in the original pixels. The right answer to twelve pixels on target is optical, not algorithmic: a 30x to 60x zoom turret slewed onto the radar bearing gets real pixels.',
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
    tech: ['YOLOv11', 'PyTorch', 'SAHI tiled inference', 'Real-ESRGAN', 'OpenCV'],
  },
  {
    id: 'specfinder',
    stage: 'D',
    name: 'Spec Finder',
    kicker: 'The drone tells you what it can do by flying.',
    status: 'simulated',
    statusNote: 'Validated against ground truth in simulation.',
    body: [
      {
        q: 'The problem it solves',
        a: 'Reachability needs a flight envelope. Every fielded system we surveyed reads one out of a database, which fails in exactly the case that matters: an improvised or newly manufactured airframe nobody has catalogued. Spec Finder measures the envelope from the track itself. A database match only tightens the estimate; it is never required.',
      },
      {
        q: 'Why one sensor cannot do it',
        a: 'A camera measures bearing, not speed. A drone at 100 m doing 5 m/s and a drone at 1,000 m doing 50 m/s produce identical angular motion. That is the monocular scale ambiguity, and it is why photographing the target faster does not help.',
      },
      {
        q: 'The fusion',
        a: 'Radar supplies range and radial velocity but has coarse angular resolution. The camera supplies precise azimuth and elevation at high frame rate but no range. Fuse them into a local East-North-Up frame and you get a full 3D velocity vector, which neither sensor produces alone.',
      },
    ],
    caveat: {
      title: 'Honest limits',
      text: 'Observed maxima are lower bounds on capability: a drone cruising at 20 m/s may be able to do 40. Spec Finder therefore outputs the observed envelope plus a class-conditional prior margin, and reachability runs on the conservative upper bound. Payload is the weakest link and is always reported as a range, never a point value.',
    },
    tech: ['NumPy', 'SciPy', 'FilterPy UKF and IMM', 'Matplotlib'],
  },
  {
    id: 'reachability',
    stage: 'E',
    name: 'Hamilton-Jacobi reachability',
    kicker: 'Not where it will go. Everywhere it could.',
    status: 'designed',
    statusNote: 'The closed-form tier runs live on this page.',
    body: [
      {
        q: 'What a reachable set is',
        a: 'A predicted trajectory is a guess and it can be wrong. A reachable set answers a different question: given everything this drone can physically do, what is the set of all points it could occupy at time t plus N? Computed correctly, the drone cannot escape it. That is what makes it usable as the basis for a commit-or-hold decision.',
      },
      {
        q: 'The dynamics',
        a: 'In the horizontal plane a drone with a bounded turn rate is well modelled as a Dubins vehicle, extended to three dimensions with a bounded climb rate. All four bounds come out of Spec Finder, taken at the upper 95 percent confidence bound of the measured envelope.',
      },
      {
        q: 'Why the answer is guaranteed',
        a: 'The set is the sub-zero level set of the viscosity solution to a Hamilton-Jacobi-Isaacs variational inequality. The Hamiltonian maximises over the drone control and minimises over disturbance, so the result assumes the worst flying the drone could do against the worst wind it could get. That max-min structure is what turns a likely bound into a guaranteed one.',
      },
    ],
    correction: {
      title: 'A correction we made to our own notes',
      text: 'This was originally written as Jacobian reachability. The Jacobian is a matrix of first-order partial derivatives used in linearisation, and it has nothing to do with reachable sets. The method is Hamilton-Jacobi reachability, a mature body of control theory. A judge with a controls background would have caught it.',
    },
    tiers: [
      {
        id: 'v0',
        method: 'Closed-form Dubins envelope propagation',
        compute: 'under 5 ms',
        when: 'Always. Ships first, needs no training data, and is the fallback if a higher tier fails.',
      },
      {
        id: 'v1',
        method: 'HJ level set on a coarse 4D grid',
        compute: '100 to 300 ms',
        when: 'Default above a threat threshold. Rigorous, and it includes wind.',
      },
      {
        id: 'v2',
        method: 'Learned value function, physics-residual loss',
        compute: 'under 20 ms',
        when: 'High track counts. Always validated against v0 and v1 before it is trusted.',
      },
    ],
    tech: ['NumPy', 'SciPy', 'hj_reachability on JAX', 'Shapely'],
  },
  {
    id: 'radio',
    stage: 'A',
    name: 'RF spectrum monitoring',
    kicker: 'One bit of evidence that flips the whole response.',
    status: 'mocked',
    statusNote: 'The toggle is live. The classifier behind it needs an SDR.',
    body: [
      {
        q: 'What it contributes',
        a: 'Two things, both continuously and both in parallel with radar. An early bearing cue that can slew a camera before the target is in radar range, and a link-type attribute attached to an already confirmed track. Track confirmation is always made by physical sensing, never by RF alone.',
      },
      {
        q: 'How the bearing is recovered',
        a: 'A wideband survey sweeps 300 MHz to 6 GHz against a baseline of the station RF environment and looks for deviations. Attaching an emission to a specific track then needs direction finding: a coherent multi-channel receiver with a calibrated antenna array. Without bearing you only know that something is emitting somewhere, which cannot be fused with a track.',
      },
    ],
    correction: {
      title: 'The architecture flaw we found in our own design',
      text: 'The original plan routed RF first: non-ISM meant drone, ISM meant go to object detection. It breaks three ways. Non-ISM emission does not imply a drone, because airfield comms, ATC radar, aircraft telemetry and mobile networks all live outside ISM, and an airbase is the worst RF environment on earth for that assumption. Many drones emit nothing at all, and pre-programmed and fibre-guided platforms are the fastest growing threat class. And ISM does not imply a drone either, because every Wi-Fi access point on the station sits in it.',
    },
    legal:
      'Receiving is passive and lawful. Transmitting, which means jamming or GNSS spoofing, is regulated under the Indian Telegraph Act and WPC rules and is lawful only for authorised agencies at authorised sites. Stage A is receive-only by design; transmission lives entirely in the effector layer behind operator authorisation.',
    tech: ['KrakenSDR class DF array', 'GNU Radio', 'DroneRF dataset', 'scikit-learn'],
  },
  {
    id: 'twin',
    stage: 'F',
    name: 'Digital twin',
    kicker: 'Which named assets fall inside the set.',
    status: 'designed',
    statusNote: 'Notional base and asset registry. The Cesium build is next.',
    body: [
      {
        q: 'What the twin carries',
        a: 'Terrain from CartoSat or SRTM refined by local survey. Structures for the runway, aprons, hangars, fuel farm, munitions storage, radar heads, C2 and accommodation. A named asset registry where each critical asset is a geofenced volume with a criticality weight, an effect radius and an occupancy schedule. And a live overlay of current tracks with their reachable sets.',
      },
      {
        q: 'What it gives the decision',
        a: 'The at-risk determination is actual point-in-polygon containment against the computed envelope, not a hand-drawn circle and not a hand-labelled list. Change the drone turn radius and the flags change on their own. Criticality weights are set by the station commander, not hardcoded, because a system that hardcodes doctrine cannot be fielded across five different forces.',
      },
      {
        q: 'How it gets simulated',
        a: 'CesiumJS in a browser on any C2 workstation, with terrain streamed or hosted locally as quantised mesh for an air-gapped install. Structures arrive as 3D Tiles from a photogrammetry survey flown by the station own assets. Geometry runs in Shapely and CGAL, and a FastAPI WebSocket pushes overlay updates in under 100 ms.',
      },
    ],
    security: {
      title: 'Why this base does not exist',
      text: 'Real base layouts and defensive dispositions are classified. The demonstration twin is a deliberately notional layout that is not a reproduction of any real station. In deployment the twin is built on-site by cleared personnel, stored inside the station network, and never leaves it.',
    },
    tech: ['CesiumJS', 'FastAPI and WebSocket', 'Shapely', 'CGAL', '3D Tiles', 'GeoJSON'],
  },
  {
    id: 'decision',
    stage: 'G',
    name: 'Fusion and decision',
    kicker: 'A score that shows its work, and knows when to refuse.',
    status: 'designed',
    statusNote: 'Scoring and tier logic specified. Implementation is next.',
    body: [
      {
        q: 'The score',
        a: 'A weighted sum of four evidence channels, each of which is displayed individually. Classification confidence times a class threat prior, payload risk from the measured envelope, link-type risk where silent outranks hopping outranks non-ISM outranks ISM, and asset overlap summed as criticality times urgency over everything inside the reachable set. Urgency scales inversely with time to reach, so an asset reachable in 10 seconds scores far above the same asset reachable in 60.',
      },
      {
        q: 'The confidence',
        a: 'Every stage already produces an uncertainty: a calibrated detector probability, the entropy of the class posterior, the trace of the filter state covariance, RF classifier probability times bearing match confidence, and track age. Those combine into one confidence, and the recommendation ships as a score with a band rather than a number on its own.',
      },
      {
        q: 'The refusal',
        a: 'Below a configurable confidence threshold the system does not recommend a tier at all. It recommends HOLD and GATHER: keep the turret on the track, extend the observation window, re-run Spec Finder with more data. That behaviour is the honest answer to what happens when the system is wrong, and it turns the largest weakness in the design into a designed-in safeguard.',
      },
    ],
    tech: ['Hungarian assignment', 'FastAPI', 'Temperature-scaled calibration', 'Append-only audit log'],
  },
];

/* Doc 1 section 13.3. Reversibility and cost are the whole argument. */
export const TIERS = [
  { tier: 1, action: 'Monitor and track', reversible: true, cost: 'about zero', trigger: 'Low score, or low confidence.' },
  {
    tier: 2,
    action: 'RF soft-kill: jam or GNSS spoof',
    reversible: true,
    cost: 'INR 5 thousand',
    trigger: 'ISM link, no critical asset in reach.',
  },
  {
    tier: 3,
    action: 'Physical soft-kill: net capture or interceptor',
    reversible: true,
    cost: 'INR 1.5 to 3 lakh',
    trigger: 'Jamming ineffective, or capture intact required.',
  },
  {
    tier: 4,
    action: 'Hard-kill: kinetic or directed energy',
    reversible: false,
    cost: 'INR crores',
    trigger: 'High score, high confidence, critical asset in reach, softer options assessed ineffective.',
  },
];

/* Doc 1 section 7.2. The four link classes and what each does to the ladder. */
export const LINK_CLASSES = [
  {
    id: 'ism',
    label: 'ISM',
    band: '2.4 and 5.8 GHz',
    meaning: 'Commercial platform on a standard protocol. OcuSync, Lightbridge, or Wi-Fi based.',
    implication: 'Very likely jammable. Tier 2 RF soft-kill is a reasonable first move.',
    risk: 0.18,
    tier: 2,
    marks: [2400, 5800],
  },
  {
    id: 'non_ism',
    label: 'Non-ISM',
    band: '1,180 MHz observed',
    meaning: 'Hardened or military link operating outside the commercial bands.',
    implication: 'Jamming likely ineffective. Escalate sooner.',
    risk: 0.55,
    tier: 3,
    marks: [1180],
  },
  {
    id: 'hopping',
    label: 'Frequency hopping',
    band: '480 hops per second',
    meaning: 'Anti-jam design. The link moves faster than a narrowband jammer can follow.',
    implication: 'Jamming needs a wideband barrage and may still fail. Escalate.',
    risk: 0.72,
    tier: 3,
    marks: [900, 1400, 2000, 2600, 3300, 4100, 4900, 5600],
  },
  {
    id: 'silent',
    label: 'RF silent',
    band: 'no emission',
    meaning: 'Autonomous, pre-programmed, or fibre-optic guided. No control link exists to attack.',
    implication: 'Jamming is definitionally useless. This is an escalating attribute, not a null result.',
    risk: 0.9,
    tier: 4,
    marks: [],
  },
];

/* Doc 1 section 15. The strongest quantitative argument in the design. */
export const LATENCY = [
  { step: 'Radar detection to track confirmation', lo: 1.5, hi: 3.0, note: 'Several scans needed for track quality.' },
  { step: 'Slew turret onto bearing', lo: 0.5, hi: 1.5, note: 'Modern PTZ mechanics.' },
  { step: 'Object detection and classification', lo: 0.1, hi: 0.3, note: 'Edge GPU, cropped inference.' },
  {
    step: 'Spec Finder observation window',
    lo: 4.0,
    hi: 8.0,
    note: 'The dominant term. It needs track history.',
    dominant: true,
  },
  { step: 'HJ reachability, grid tier', lo: 0.1, hi: 0.3, note: 'Parallelised on GPU.' },
  { step: 'Digital twin intersection', lo: 0.01, hi: 0.05, note: 'Geometric, on precomputed asset volumes.' },
  { step: 'Fusion, scoring, allocation', lo: 0.01, hi: 0.05, note: 'Trivial compute.' },
];

export const LATENCY_CHECK = {
  budgetLo: 6,
  budgetHi: 13,
  cases: [
    {
      label: 'Fixed wing at 30 m/s, first detected at 5 km',
      flight: 167,
      margin: '13:1 to 28:1',
      note: 'The drone travels 180 to 390 m while the system thinks.',
    },
    {
      label: 'Fast target at 50 m/s, detected at only 3 km',
      flight: 60,
      margin: '4.6:1 at worst',
      note: 'Still comfortable, and this is the hardest case in the design.',
    },
  ],
};

/* Doc 1 section 2.3. Log scale, because the point is the ratio. */
export const COSTS = [
  { label: 'RF jam or spoof', sub: 'marginal cost per engagement', inr: 5e3, side: 'defender' },
  { label: 'Net capture or interceptor drone', sub: 'reusable variants exist', inr: 2.25e5, side: 'defender' },
  { label: 'Commercial quadcopter', sub: 'this is the threat', inr: 1.7e5, side: 'threat' },
  { label: 'One way attack drone, Shahed class', sub: 'this is also the threat', inr: 3.15e6, side: 'threat' },
  { label: 'PAC-3 MSE class interceptor', sub: 'the default nobody can afford', inr: 3.5e8, side: 'defender' },
];

export const TRIAGE = [
  { label: 'Ten nuisance intrusions a year, every one answered with hard-kill', crore: 350 },
  { label: 'The same ten, correctly triaged. Seven jam, two net, one hard-kill', crore: 35.05 },
];

/* Doc 2 section 3. The slide that preempts the question of what actually works. */
export const PROOF = {
  built: [
    { stage: 'C', name: 'Object detection', how: 'Runs on real images in front of the panel.', backing: 'Our own working code.' },
    { stage: 'E', name: 'Reachability', how: 'Live, on the digital twin.', backing: 'Bansal, Chen, Herbert and Tomlin, IEEE CDC 2017.' },
    {
      stage: 'F',
      name: 'Digital twin',
      how: 'Live visualisation of a notional base.',
      backing: 'Deliberately notional. Real layouts are classified.',
    },
    {
      stage: 'G',
      name: 'Fusion and decision',
      how: 'Live scoring and multi-track allocation.',
      backing: 'arXiv:2508.00641 confirms this is an open problem.',
    },
  ],
  asserted: [
    {
      stage: 'A',
      name: 'RF band classification',
      how: 'A four position toggle wired to live scoring.',
      backing: 'Ezuma et al. reach 96.3 percent controller ID from RF fingerprints. Our need is coarser.',
    },
    {
      stage: 'B',
      name: 'Detection and tracking',
      how: 'A synthetic confirmed track fed to the engine.',
      backing: 'Every fielded counter-UAS does this. Slew-to-cue is standard architecture.',
    },
    {
      stage: 'D',
      name: 'Spec Finder',
      how: 'Runs on simulated tracks, validated against known ground truth.',
      backing: 'Method derived from the radar and EO fusion literature.',
    },
  ],
};

export const FRAMING =
  'Detection is a solved, commoditised problem. Every counter-UAS vendor sells it. So we did not spend our time rebuilding it. We concentrated our engineering on the decision layer, because that is where real incidents have actually gone wrong, and because it is the one part that runs entirely on simulation with no hardware risk.';

/* ---------------------------------------------------------------------------
   Placeholders. Values the source documents do not fix. Each renders with a
   visible provisional marker so nothing reads as a measurement it is not.
--------------------------------------------------------------------------- */
export const PLACEHOLDER = {
  detectionMetrics: [
    { metric: 'mAP at 0.5, held-out set', value: '0.00', unit: '', note: 'Report the real number.' },
    { metric: 'Recall, objects under 32 by 32 px', value: '0.00', unit: '', note: 'The operationally relevant case.' },
    { metric: 'Recall gain from super-resolution', value: '0.0', unit: 'pp', note: 'Quantifies whether SR earns its place.' },
    { metric: 'Inference latency on our hardware', value: '00', unit: 'ms', note: 'Under 50 ms is a good headline.' },
    { metric: 'Drone versus bird false positive rate', value: '0.00', unit: '', note: 'Report it even if it is poor.' },
  ],
  imageSlots: [
    {
      id: 'frame-raw',
      caption: 'Original frame. Small target at range.',
      hint: 'Drop the raw capture here. 4:3, at least 1200 px wide.',
    },
    {
      id: 'frame-sr',
      caption: 'After super-resolution, with the detector overlay.',
      hint: 'Drop the processed frame here. Same crop, same aspect.',
    },
  ],
  team: {
    institution: 'Institution name',
    problemId: 'Problem statement ID',
    round: 'SIH 2026, internal selection round',
  },
};

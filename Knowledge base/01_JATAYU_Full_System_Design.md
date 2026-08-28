# JATAYU — Full System Design

**A cost-graduated, physics-informed decision engine for counter-drone air defence**

*This document describes the system as it will exist when complete and deployed at an Indian Air Force station, with all sensing hardware installed and operational. It is the target design, not the current build state. For where the project actually stands today and how to present it, see `02_JATAYU_PoC_and_Presentation_Plan.md`.*

---

## Contents

1. [Executive summary](#1-executive-summary)
2. [The problem, and why it is not detection](#2-the-problem-and-why-it-is-not-detection)
3. [What Jatayu is — and what it is not](#3-what-jatayu-is--and-what-it-is-not)
4. [Terminology corrections carried into this design](#4-terminology-corrections-carried-into-this-design)
5. [System architecture](#5-system-architecture)
6. [The sensing layer (Layer 0)](#6-the-sensing-layer-layer-0)
7. [Stage A — RF spectrum monitoring](#7-stage-a--rf-spectrum-monitoring)
8. [Stage B — Detection and track confirmation](#8-stage-b--detection-and-track-confirmation)
9. [Stage C — Object detection and airframe classification](#9-stage-c--object-detection-and-airframe-classification)
10. [Stage D — Spec Finder: measured performance envelope](#10-stage-d--spec-finder-measured-performance-envelope)
11. [Stage E — Hamilton–Jacobi reachability](#11-stage-e--hamiltonjacobi-reachability)
12. [Stage F — Digital twin and asset criticality](#12-stage-f--digital-twin-and-asset-criticality)
13. [Stage G — Threat score, confidence score, decision](#13-stage-g--threat-score-confidence-score-decision)
14. [The effector layer](#14-the-effector-layer)
15. [Latency budget](#15-latency-budget)
16. [Hardware bill of materials and cost analysis](#16-hardware-bill-of-materials-and-cost-analysis)
17. [Deployment at an air force station](#17-deployment-at-an-air-force-station)
18. [Practicality: legal, safety, security, failure modes](#18-practicality-legal-safety-security-failure-modes)
19. [Applicability across forces](#19-applicability-across-forces)
20. [Technology readiness and roadmap](#20-technology-readiness-and-roadmap)
21. [References](#21-references)

---

## 1. Executive summary

Low-cost commercial and improvised drones have made the airspace over every forward air station a contested, ambiguous problem. The bottleneck is **not detection**. Fielded radar and electro-optical systems already separate a drone from a bird reliably, and every major counter-UAS vendor sells multi-sensor detection with AI classification as a commodity.

The bottleneck is what happens in the **six to ten seconds after a track is confirmed**: working out what the object can do, where it can physically go, which named assets are actually at risk, and which of a limited pool of countermeasures should be committed against which track — often with several ambiguous tracks in the air simultaneously.

Jatayu is the decision layer that closes that gap. It takes a confirmed track, measures the drone's actual flight performance from sensor data rather than looking it up in a database, computes a mathematically rigorous set of every place the drone could physically reach in the next N seconds, projects that set onto a live digital twin of the base to determine which named assets fall inside it, and fuses this with link-type and classification evidence into a single **explainable threat score with an attached confidence interval**.

That score drives a **cost-graduated response ladder** — the cheapest reversible countermeasure first, escalating to expensive irreversible force only when the evidence justifies it — and, when multiple tracks are active, allocates the base's limited jammers, net systems and interceptors to the highest-priority tracks first.

The system is named for Jatayu, the sentinel eagle of the Ramayana, whose decisive contribution was not the fight he lost but the intelligence he delivered to the person who had to act.

**Key economic argument:** Jatayu is a software layer that rides on sensors the IAF is already procuring. Its marginal hardware cost at a base already equipped with a counter-UAS suite is close to zero — it needs only edge compute. Its value is measured in interceptors *not* fired.

---

## 2. The problem, and why it is not detection

### 2.1 The four incidents that define the gap

| Year | Incident | What happened | Where it failed |
|---|---|---|---|
| 2018 | **Gatwick Airport, UK** | Suspected drone sightings closed the runway for ~33 hours; 1,000+ flights cancelled; ~£50M cost. An 18-month, five-force investigation never identified the drone or operator. | Everyone saw it. Nobody could classify it or respond confidently near a runway full of aircraft. |
| 2021 | **Jammu Air Force Station, India** | Two low-intensity drone-borne explosions struck the technical area. Widely reported as the first drone-borne attack on an Indian military installation. | Small, low-signature drones operating *below the threshold that triggers a full response*. |
| 2024 | **Tower 22, Jordan** | A one-way attack drone struck a US outpost: 3 killed, 47+ injured. Investigations found the hostile drone arrived at nearly the same moment a friendly surveillance drone was returning to base. | Personnel could not confidently tell which track was which in time to act. A pure classification failure. |
| 2023–25 | **Punjab border, India** | BSF reported 272 drones intercepted in 2025 alone, with 367+ kg of heroin, RDX, grenades and ~200 firearms recovered from drone-borne consignments. | Here destruction is the *wrong* answer — the operationally useful outcome is to force a landing and capture intact for evidence. That decision depends entirely on classification. |

**Not one of these was a detection failure.** Every one was a failure in the classification-to-action step.

### 2.2 The institutional statement of the requirement

This is not our inference. It is stated directly by the institutions dealing with the problem:

- **US Army, *Military Review*, May–June 2024** — "Operators will have seconds to correctly detect, identify, decide, and defeat hostile air tracks." The same article describes Base Defense Operations Center operators facing "task saturation and an increased likelihood of human error when simultaneously contending with multiple UAS attacks," where each operator "must manually interrogate each radar track and manually process each defensive system individually against a hostile target."
- **Maj. B. Scott, *Army Counter-UAS 2021–2028*** — existing defensive systems "are expensive, exist in limited quantities, and often do not disable enemy UAS prior to the transmission of actionable target-acquisition data."
- **CNAS, *Countering the Swarm*** — the DoD must "invest in AI-enabled processing of sensors and AI command and control to speed up C-UAS kill chains."
- **JAPCC (NATO)** — "There is no 'one-size-fits-all' solution to the C-UAS challenge," making the case for graduated, threat-tiered response.
- **CLAWS, India** — India could face "coordinated drone attacks of 1,500–2,000 or more platforms per day during a high-intensity conflict," requiring "an integrated Counter-UAS framework comprising advanced detection systems, kinetic and non-kinetic kill mechanisms, and dedicated Battle Management Command and Control (BMC2) architecture."
- **MP-IDSA, August 2025** — "The increasing use of autonomous drones… has rendered traditional jamming less effective," noting Operation Sindoor saw "over 600 drones" deployed at scale.

### 2.3 The cost asymmetry

| Engagement option | Indicative cost |
|---|---|
| RF jam / spoof (marginal cost per engagement) | ~₹5,000 |
| Net capture / interceptor drone | ~₹1.5–3 lakh |
| Commercial quadcopter (the *threat*) | ~₹1.7 lakh |
| One-way attack drone, Shahed-class (the *threat*) | ₹18–45 lakh |
| PAC-3 MSE-class interceptor | ~₹35 crore |

A defender who reaches for the top of the ladder by default loses the economic exchange **even when every shot hits**. Right-sizing the response is not a nice-to-have; it is the difference between a sustainable defence and an unsustainable one.

---

## 3. What Jatayu is — and what it is not

**Jatayu is:**
- A decision layer that sits between confirmed sensor tracks and the operator's engagement choice
- A physics engine that computes *where a drone can go*, not where it is
- An explainability layer — every recommendation shows the evidence that produced it
- A resource allocator for multiple simultaneous tracks against limited effectors
- Force-configurable: one engine, different response ceilings per user

**Jatayu is not:**
- A radar, a camera, or a jammer. It consumes sensor output; it does not replace sensors.
- An autonomous weapon. Every engagement recommendation requires human confirmation.
- A replacement for IACCS or IPSS. It is a specialised low-altitude, small-target decision module that plugs into them.

---

## 4. Terminology corrections carried into this design

Three corrections from the original working notes. These matter because a technically literate jury will catch them.

### 4.1 "Jacobian reachability" → **Hamilton–Jacobi reachability**

The **Jacobian** is a matrix of first-order partial derivatives of a vector-valued function. It is used in linearisation, not in reachability set computation.

**Hamilton–Jacobi (HJ) reachability** is the correct name for the method: it computes reachable sets as level sets of the viscosity solution to a Hamilton–Jacobi–Isaacs partial differential equation. This is a mature, rigorous body of control theory (Bansal, Chen, Herbert & Tomlin, IEEE CDC 2017). Always use the full name or "HJ reachability."

### 4.2 RF is not a serial gate — it is a parallel evidence channel

The original design routes RF first: *non-ISM band → directly a drone; ISM → go to object detection*. This has three failure modes:

1. **Non-ISM emission does not imply a drone.** Airfield comms, ATC radar, aircraft telemetry, mobile networks and ground radios all emit outside ISM. Declaring a drone on that basis alone produces constant false positives at exactly the site type that has the most RF clutter.
2. **Many drones emit nothing at all.** Pre-programmed GPS-waypoint drones and fibre-optic-guided drones fly with no RF link. This is the fastest-growing threat class and precisely the class that matters most. An RF-first gate misses them entirely.
3. **ISM emission does not imply a drone either.** Every Wi-Fi access point on the station lives in the ISM band.

**Corrected architecture:** RF monitoring runs **continuously and in parallel** with radar. It contributes two things:
- **An early cue** — an RF bearing that can slew a camera before the target is in radar range
- **A link-type attribute** attached to an already-confirmed track: `ISM` / `non-ISM` / `frequency-hopping` / `RF-silent`

Track confirmation is always made by **physical sensing** (radar + EO/IR), never by RF alone. Crucially, `RF-silent` becomes an **escalating** attribute rather than a null result: it indicates an autonomous platform against which jamming will not work.

To attach an RF emission to a *specific* track you need **direction finding** — a coherent multi-channel receiver with a calibrated antenna array (KrakenSDR-class for development, a hardened DF array in deployment). Without bearing, you only know "something is emitting somewhere," which cannot be fused with a track.

### 4.3 Super-resolution does not create information

The original notes describe "converting normal images to HD images." The correct term is **super-resolution (SR)**, and its honest characterisation matters:

SR is a learned prior. It hallucinates *plausible* detail; it does not recover detail the sensor never captured. It can genuinely improve small-object detector recall — by bringing a low-resolution crop closer to the distribution the detector was trained on — and there is published work supporting this (Gao et al., *Array*, 2024, reaching 21.3% AP at 64×64 on COCO via super-resolution plus frequency-domain knowledge distillation). But you must **never** claim SR reveals markings, payloads or serial numbers that were not in the original pixels. A jury will ask, and the honest answer is a strength, not a weakness.

**The right answer to "the drone is only 12 pixels across" is optical, not algorithmic.** Cue a 30–60× optical zoom PTZ turret onto the radar bearing and get *real* pixels on target. SR and tiled inference are fallbacks for when the target is outside optical reach or the turret is already tasked.

---

## 5. System architecture

### 5.1 The pipeline

```
                      ┌──────────────────────────────────────────┐
   RF SPECTRUM ──────►│  Stage A: RF Monitoring (continuous)      │
   (SDR + DF array)   │  → bearing cue + link-type attribute      │
                      └──────────────┬───────────────────────────┘
                                     │ cue / attribute
                                     ▼
   RADAR ────────────►┌──────────────────────────────────────────┐
   (3D, 360°, X/Ku)   │  Stage B: Detection & Track Confirmation  │
                      │  kinematic gate → slew-to-cue → confirm   │
   EO/IR PTZ ────────►│  → confirmed track (r, az, el, ṙ, t)      │
                      └──────────────┬───────────────────────────┘
                                     ▼
                      ┌──────────────────────────────────────────┐
                      │  Stage C: Object Detection & Class        │
                      │  → is it a drone? which airframe family?  │
                      └──────────────┬───────────────────────────┘
                                     ▼
                      ┌──────────────────────────────────────────┐
                      │  Stage D: SPEC FINDER                     │
                      │  timestamped image seq + radar fusion     │
                      │  → MEASURED performance envelope          │
                      │    {v_max, a_lat, R_min, climb, size}     │
                      └──────────────┬───────────────────────────┘
                                     ▼
                      ┌──────────────────────────────────────────┐
                      │  Stage E: HJ REACHABILITY                 │
                      │  → set of all reachable points at t+N     │
                      └──────────────┬───────────────────────────┘
                                     ▼
                      ┌──────────────────────────────────────────┐
                      │  Stage F: DIGITAL TWIN                    │
                      │  intersect reachable set × asset registry │
                      │  → named assets at risk + criticality     │
                      └──────────────┬───────────────────────────┘
                                     ▼
                      ┌──────────────────────────────────────────┐
                      │  Stage G: FUSION & DECISION               │
                      │  threat score ± confidence                │
                      │  → tiered recommendation                  │
                      │  → multi-track asset allocation           │
                      └──────────────┬───────────────────────────┘
                                     ▼
                          HUMAN OPERATOR CONFIRMS
                                     ▼
                              EFFECTOR LAYER
```

### 5.2 Mapping to the OODA loop

| OODA phase | Stages | Who |
|---|---|---|
| **Observe** | Layer 0, A, B | Sensors |
| **Orient** | C, D, E, F | **Jatayu** |
| **Decide** | G | **Jatayu** proposes, human disposes |
| **Act** | Effector layer | Operator + hardware |

Jatayu's entire purpose is to compress **Orient** and **Decide** from minutes of manual interrogation to seconds of automated, auditable reasoning.

### 5.3 Data contracts between stages

Defining these precisely is what makes the system buildable by a team working in parallel.

```jsonc
// Stage B output — ConfirmedTrack
{
  "track_id": "TRK-0041",
  "t": 1755782411.204,              // UTC epoch seconds
  "range_m": 2140.5,
  "azimuth_deg": 47.2,
  "elevation_deg": 6.4,
  "radial_velocity_ms": -22.1,      // negative = closing
  "rcs_dbsm": -19.4,
  "position_enu_m": [1572.1, 1450.3, 238.6],
  "covariance": [[...]],            // 6x6 state covariance from the tracker
  "track_age_s": 4.2,
  "sensor_sources": ["radar_01", "eo_ir_03"]
}

// Stage A output — RFAttribute (attached to a track by bearing correlation)
{
  "track_id": "TRK-0041",
  "link_class": "non_ism",          // ism | non_ism | hopping | silent
  "centre_freq_mhz": 1180.0,
  "bandwidth_mhz": 12.0,
  "hop_rate_hz": 480,
  "df_bearing_deg": 46.8,
  "bearing_match_confidence": 0.91,
  "classifier_confidence": 0.87
}

// Stage C output — AirframeClass
{
  "track_id": "TRK-0041",
  "is_drone": true,
  "detector_confidence": 0.94,
  "class_family": "fixed_wing_small",   // quad | hexa | fixed_wing_small | ...
  "class_posterior": {"fixed_wing_small": 0.81, "quad_large": 0.12, "...": 0.07},
  "known_model": null,                  // populated only on a database match
  "best_frame_ref": "cam03/1755782411.204.jpg"
}

// Stage D output — PerformanceEnvelope  (MEASURED, not looked up)
{
  "track_id": "TRK-0041",
  "v_max_ms": 31.4,        "v_max_sigma": 1.8,
  "a_lat_max_ms2": 4.6,    "a_lat_sigma": 0.9,
  "turn_radius_min_m": 214.0,
  "climb_rate_max_ms": 3.1,
  "span_m": 1.85,          "span_sigma": 0.22,
  "payload_estimate_kg": 2.4,           // from size + kinematics, wide error bars
  "endurance_estimate_s": 1800,
  "source": "measured",                 // measured | database | prior
  "observation_window_s": 6.1
}

// Stage E output — ReachableSet
{
  "track_id": "TRK-0041",
  "horizons_s": [10, 20, 30, 60],
  "method": "hj_grid",                  // dubins_closedform | hj_grid | learned
  "sets": [ { "horizon_s": 30,
              "boundary_enu": [[x,y,z], ...],
              "conservatism": "upper_ci_95" } ],
  "compute_ms": 143
}

// Stage F output — AssetsAtRisk
{
  "track_id": "TRK-0041",
  "at_risk": [
    {"asset_id": "MUN-01", "name": "Munitions Store",
     "criticality": 0.95, "first_reachable_s": 22.4, "min_standoff_m": 0}
  ],
  "clear": ["APR-01", "FUEL-01", "RAD-01", "RWY-01"]
}

// Stage G output — Recommendation
{
  "track_id": "TRK-0041",
  "threat_score": 1.55,
  "confidence": 0.83,
  "tier": 4,
  "tier_label": "hard_kill",
  "contributions": {
    "classification": 0.34, "payload": 0.36,
    "rf_band": 0.40, "asset_overlap": 0.45
  },
  "assigned_effector": "HK-01",
  "rationale": "Non-ISM frequency-hopping link; munitions store enters reachable set at t+22s; jamming assessed ineffective.",
  "requires_human_confirm": true,
  "expires_at": 1755782421.204
}
```

---

## 6. The sensing layer (Layer 0)

A deployed Jatayu installation requires four physically dissimilar sensing modalities. The principle — borrowed from the IAF's Integrated Perimeter Security System (IPSS) concept — is that **no single spoof or blind spot should compromise the whole picture**.

| Modality | What it provides | Strength | Limitation |
|---|---|---|---|
| **3D drone-detection radar** (X or Ku band, FMCW/pulse-Doppler, 360°) | Range, bearing, elevation, radial velocity, RCS, micro-Doppler | Works day/night, all weather; gives the **range** that makes metric speed estimation possible | Small RCS targets are hard; ground clutter; birds |
| **EO/IR PTZ turret** (30–60× optical zoom, cooled MWIR + HD visible) | High-resolution imagery on a cued bearing | Only modality that can *visually confirm* a drone and read airframe geometry | Narrow field of view; needs cueing; degraded in fog/rain |
| **RF spectrum sensor + DF array** | Link presence, band, modulation, hop pattern, bearing | Can detect before radar; identifies controller type; gives the jammability attribute | Blind to RF-silent drones; heavy clutter at an airbase |
| **Acoustic array** (optional, short range) | Rotor blade-pass frequency signature | Cheap; works in visual clutter; detects low-flying targets under radar horizon | Very short range (~300–500 m); useless in high ambient noise |

**Micro-Doppler** deserves specific mention: rotating propeller blades produce characteristic sidebands around the main Doppler return. This separates rotorcraft from fixed-wing from birds and gives an independent estimate of rotor count and blade rate. Published work also links micro-Doppler signatures to payload weight estimation — a direct input to Stage D.

---

## 7. Stage A — RF spectrum monitoring

**Status in target system:** fully deployed hardware
**Purpose:** early cue + jammability attribute

### 7.1 What it does

Two continuous processes:

1. **Wideband survey.** Sweep 300 MHz – 6 GHz, maintaining a baseline of the station's normal RF environment. Detect *deviations* from baseline — new emitters, unusual hop patterns, signals with drone-characteristic burst timing.
2. **Direction finding.** A coherent multi-channel receiver with a calibrated antenna array estimates bearing to each emitter of interest, enabling correlation with radar tracks.

### 7.2 Classification output

The classifier does not need to identify the drone model. It needs one coarse attribute that flips the entire response logic:

| Link class | Meaning | Response implication |
|---|---|---|
| **ISM** (2.4 / 5.8 GHz) | Commercial platform, standard protocol (OcuSync, Lightbridge, WiFi-based) | Very likely jammable. Tier 2 RF soft-kill is a reasonable first move. |
| **Non-ISM** | Hardened or military link | Jamming likely ineffective. Escalate sooner. |
| **Frequency-hopping** | Anti-jam design | Jamming will need wideband barrage; may be ineffective. Escalate. |
| **RF-silent** | Autonomous, pre-programmed, or fibre-guided | **Jamming is definitionally useless.** Escalate. This is not a null result. |

### 7.3 Why this is achievable

Passive RF fingerprinting already identifies a drone's *controller model* at up to 96.3% accuracy using lightweight classifiers (Ezuma et al., arXiv:1901.07703). Our requirement — coarse ISM vs. non-ISM vs. hopping vs. silent — is a strictly easier version of a solved problem. The labelled DroneRF dataset (Allahham et al.) provides real RF captures across multiple drone types for training.

### 7.4 Legal note

**Receiving** is passive and lawful. **Transmitting** — jamming or spoofing — is tightly regulated in India under the Indian Telegraph Act and WPC rules and is lawful only for authorised government agencies at authorised sites. This distinction is designed into the system: Stage A is receive-only; transmission lives entirely in the effector layer behind operator authorisation.

---

## 8. Stage B — Detection and track confirmation

**Status in target system:** fully deployed hardware
**Purpose:** produce a confirmed, kinematically tracked object

### 8.1 The slew-to-cue architecture

Running high-resolution computer vision continuously across a full 360° × 60° volume is computationally absurd and unnecessary. The standard and correct architecture is:

1. **Cheap continuous gate.** Radar runs continuously. A kinematic filter admits candidates by range, radial velocity, RCS band, altitude and track smoothness. Birds are rejected here by their erratic track and characteristic micro-Doppler.
2. **Expensive confirmation on cue.** A positive radar cue slews the EO/IR turret onto that exact bearing, at optical zoom appropriate to the range. Only then does the vision stack run — on a tight crop, at high resolution, on a target that is already localised.

This is documented industry and academic practice, not an invention of this project. It cuts vision compute by three to four orders of magnitude versus continuous wide-area processing.

### 8.2 Multi-sensor fusion and tracking

Tracks are maintained by an **Extended or Unscented Kalman Filter** with an Interacting Multiple Model (IMM) bank — typically constant-velocity, constant-acceleration, and coordinated-turn models running in parallel with the filter weighting whichever fits. Association across sensors uses Global Nearest Neighbour or Joint Probabilistic Data Association when tracks are dense.

The filter's **state covariance** is not discarded. It flows forward into Stage D and ultimately into the confidence score.

---

## 9. Stage C — Object detection and airframe classification

**Status in target system:** deployed; **this is the module closest to working today**
**Purpose:** confirm the object is a drone; determine its airframe family

### 9.1 Detection

A single-stage detector (YOLO family) fine-tuned on drone imagery, run on the cued crop. Key engineering decisions:

- **Tiled / sliced inference (SAHI-style)** for small targets — divide the frame into overlapping tiles at native resolution rather than downscaling the whole frame
- **P2-level feature maps retained** — most detectors drop the highest-resolution feature level; small-object detection needs it
- **Super-resolution as fallback only** — applied when optical zoom cannot bring the target above the detector's minimum pixel footprint, with the caveat from §4.3 explicit in the UI

### 9.2 Classification

The classifier outputs an **airframe family**, not a model number:

`quad_small` · `quad_large` · `hexa` · `octo` · `fixed_wing_small` · `fixed_wing_large` · `vtol_hybrid` · `unknown`

**Why family and not model:** the label matters only because it seeds a prior on the performance envelope. Fine model-level identification of hostile airframes has a genuine data-scarcity problem — no large public dataset of hostile drones at operational range exists. And critically, **an adversary can field an airframe that is not in any database**. Stage D is designed so that a database match is a *bonus*, not a requirement.

### 9.3 Training data

| Dataset | Content | Use |
|---|---|---|
| dasmehdix/drone-dataset | ~1,400 images, single class, MIT licensed | Base detector |
| Drone-vs-Bird Detection Challenge | 8 named drone models, 77+14 videos | Family labels; bird discrimination |
| SynDroneVision | 131k synthetic images, 13 modelled drones, Unreal Engine 5 | Augmentation, rare-pose coverage |
| Kaggle 3-class DJI set | Model-level DJI imagery | Bootstrap |
| FGVC-Aircraft | 100 fine-grained aircraft variants | Pretrain fine-grained discrimination if drone data proves insufficient |

In deployment this is supplemented by imagery captured by the station's own turrets, which is the only way to get true operational-domain data.

---

## 10. Stage D — Spec Finder: measured performance envelope

**Status in target system:** deployed
**This is one of the two modules carrying the project's genuine innovation.**

### 10.1 The problem it solves

Reachability computation needs a flight envelope: maximum speed, maximum lateral acceleration, minimum turn radius, maximum climb rate. The obvious approach is a lookup table — identify the model, read its published specs.

That approach breaks in exactly the case that matters. **Adversaries field improvised and newly manufactured airframes that are in no database.** A lookup-table system either fails closed (no envelope, no reachability, no recommendation) or fails dangerously (uses a wrong prior).

Spec Finder **measures the envelope from the track itself**. A database match, when available, is used only as a prior to tighten the estimate.

### 10.2 The physics — why one sensor is not enough

**A monocular camera cannot measure speed.** This is the central technical point and it must be stated correctly.

A camera measures **bearing** — azimuth and elevation — and hence angular rate. A drone at 100 m moving at 5 m/s and a drone at 1000 m moving at 50 m/s produce *identical* angular motion. This is the classic scale ambiguity: monocular vision recovers structure and motion only **up to an unknown scale factor**.

Resolving it requires one of:

| Method | How it resolves scale | Practicality here |
|---|---|---|
| **Radar range** | Directly measures *r* | **This is our method.** Radar is present anyway. |
| Stereo baseline | Triangulation between two cameras | Needs a baseline comparable to range — impractical at km distances |
| Known object size | If wingspan is known, angular size gives range | Circular — requires the identification we are trying to avoid depending on |
| Laser rangefinder | Direct range on a bearing | Viable supplement; narrow beam, needs precise pointing |

### 10.3 The fusion

Given, at each timestep:
- **Radar:** range $r$, radial velocity $\dot r$ (Doppler), coarse bearing
- **Camera:** precise azimuth $\alpha$ and elevation $\varepsilon$ at high frame rate, with hardware timestamps

Convert to a local East–North–Up Cartesian frame:

$$
x = r\cos\varepsilon\sin\alpha, \qquad
y = r\cos\varepsilon\cos\alpha, \qquad
z = r\sin\varepsilon
$$

The camera supplies angular precision far exceeding the radar's; the radar supplies the range the camera cannot. **Fusing them yields a full 3D position at high rate — and therefore a full 3D velocity vector, which neither sensor gives alone.**

State vector, propagated by an Unscented Kalman Filter with an IMM bank:

$$
\mathbf{s} = [x, y, z, \dot x, \dot y, \dot z, \ddot x, \ddot y, \ddot z]^\top
$$

### 10.4 What is extracted

Over an observation window (typically 4–8 seconds), from the filtered track:

| Quantity | Derivation |
|---|---|
| $v_{\max}$ | Peak of $\lVert\dot{\mathbf{r}}\rVert$ over the window, upper 95% confidence bound |
| $a_{\text{lat},\max}$ | Peak component of acceleration perpendicular to velocity |
| $R_{\min}$ | $v^2 / a_{\text{lat},\max}$ — minimum turn radius |
| Climb rate | Peak $\dot z$ |
| Physical span | Angular span in the image × range: $s = 2r\tan(\theta/2)$ |
| Payload estimate | From span + observed acceleration + micro-Doppler blade loading; **wide error bars, always reported as a range** |
| Endurance proxy | Time observed on station; a lower bound only |

### 10.5 Honest limits

State these before a judge does:

- **Observed maxima are lower bounds on capability.** A drone cruising at 20 m/s may be capable of 40. Spec Finder therefore outputs the observed envelope *plus a class-conditional prior margin*, and the reachability stage uses the conservative upper bound.
- **A short observation window gives a loose estimate.** Precision improves with track duration — there is a real accuracy-vs-latency tradeoff, and the confidence score must reflect it.
- **Payload estimation is the weakest link.** It should be presented as a bounded range, never a point value, and weighted accordingly in the threat score.

### 10.6 Why this is the innovation

Every fielded system we surveyed treats classification as a lookup. Spec Finder inverts it: **the drone tells you what it can do by flying**, and the system reasons from measurement rather than from a database it may not have. That is what allows Jatayu to produce a defensible reachable set for an airframe nobody has ever seen.

---

## 11. Stage E — Hamilton–Jacobi reachability

**Status in target system:** deployed
**This is the second module carrying the project's genuine innovation.**

### 11.1 What a reachable set is

Not a predicted path. Not a guess about intent. A **reachable set** is the mathematically complete answer to:

> *Given everything this drone can physically do, what is the set of all points it could occupy at time $t + N$?*

A predicted trajectory is a guess and can be wrong. A reachable set, computed correctly, **cannot be escaped** — the drone is somewhere inside it, guaranteed, subject only to the accuracy of the envelope. That distinction is what makes it usable as the basis for a commit-or-hold decision.

### 11.2 The dynamics model

A drone in the horizontal plane with bounded turn rate is well modelled as a **Dubins vehicle**:

$$
\dot x = v\cos\theta, \qquad
\dot y = v\sin\theta, \qquad
\dot\theta = u, \quad |u| \le \frac{v}{R_{\min}}
$$

Extended to three dimensions with a bounded climb rate:

$$
\dot z = w, \qquad |w| \le w_{\max}
$$

All four bounds — $v$, $R_{\min}$, $w_{\max}$, and endurance — come directly from Stage D.

### 11.3 The HJ formulation

Let $\mathcal{T}$ be a target set (for example, the volume around a critical asset) and let $l(\mathbf{x})$ be its signed distance function, negative inside. The **backward reachable tube** is the sub-zero level set of the viscosity solution $V(\mathbf{x}, t)$ of the Hamilton–Jacobi–Isaacs variational inequality:

$$
\frac{\partial V}{\partial t} + \min\left\{0,\; H(\mathbf{x}, \nabla V)\right\} = 0,
\qquad V(\mathbf{x}, 0) = l(\mathbf{x})
$$

with the Hamiltonian

$$
H(\mathbf{x}, \mathbf{p}) = \max_{u \in \mathcal{U}} \; \min_{d \in \mathcal{D}} \; \mathbf{p} \cdot f(\mathbf{x}, u, d)
$$

Here $u$ is the drone's control (which we treat adversarially — it does the worst thing for us) and $d$ is disturbance (wind). The $\max_u \min_d$ structure is what makes the result a **guaranteed** bound rather than a likely one.

**In plain language for a briefing:** we solve a PDE that propagates, backwards in time, the boundary between "the drone can still reach this point" and "it cannot." The answer accounts for the worst-case flying the drone could do *and* the worst-case wind.

### 11.4 Three implementation tiers

HJ on a dense grid suffers the curse of dimensionality — practical to roughly 5–6 state dimensions. The deployed system therefore runs a tiered solver:

| Tier | Method | Compute | When used |
|---|---|---|---|
| **v0** | Closed-form Dubins envelope propagation | < 5 ms | Always. Ships first, needs no training data, provides the fallback if higher tiers fail. |
| **v1** | HJ on a coarse grid over the reduced 4D model $(x,y,\theta,z)$, level-set method | 100–300 ms | Default for tracks above a threat threshold. Rigorous, includes wind. |
| **v2** | Learned value function (physics-informed neural network / DeepReach-style), trained offline on simulated trajectories with a physics-residual loss | < 20 ms inference | High track counts, or higher-dimensional models where grid HJ is intractable. **Always validated against v0/v1 before being trusted.** |

**On terminology honesty:** we do not over-claim the "physics-informed neural network" label. Reachability is a mature classical field. The build leads with classical computation and brings learning in only where it earns its place — batch-generating envelopes faster than repeated PDE solving once track volume matters. "Physics-informed" here describes a residual loss that enforces the actual equations of motion, not a buzzword substituting for a plain kinematic calculation.

### 11.5 Handling uncertainty

Stage D outputs envelope parameters *with covariance*. Reachability is computed at the **upper 95% confidence bound** of the envelope, giving a conservative set. The system may additionally render a nominal set (at the mean estimate) so the operator sees both "likely reach" and "worst-case reach."

---

## 12. Stage F — Digital twin and asset criticality

**Status in target system:** deployed, built on-site per base

### 12.1 What the twin is

A georeferenced 3D model of the air force station and its immediate surroundings, carrying:

- **Terrain** — DEM from CartoSat / SRTM, refined by local survey
- **Structures** — runway, aprons, hangars, fuel farm, munitions storage, radar heads, C2 buildings, accommodation, perimeter
- **A named asset registry** — each critical asset as a geofenced volume with a criticality weight, an effect radius, and an occupancy schedule
- **Live track overlay** — current tracks and their reachable sets, rendered in real time

### 12.2 Technology

| Layer | Choice | Rationale |
|---|---|---|
| Rendering | **CesiumJS** | Native georeferencing, terrain streaming, runs in a browser on any C2 workstation, open source |
| Terrain | Cesium World Terrain or locally hosted quantised-mesh from CartoSat DEM | Offline-capable for an air-gapped installation |
| Structures | Photogrammetry (drone survey by the station's own assets) or existing base CAD converted to 3D Tiles | Accuracy where it matters |
| Geometry ops | CGAL / Shapely + custom 3D intersection | Reachable-set × asset-volume intersection |
| Backend | FastAPI + WebSocket push | Sub-100 ms overlay updates |

Higher-fidelity alternatives (Unreal Engine, NVIDIA Omniverse) are viable where photorealism aids operator training, but they are heavier and unnecessary for the decision function.

### 12.3 Asset criticality

Criticality is **configured by the station commander**, not hardcoded. An indicative schema:

| Asset class | Weight | Rationale |
|---|---|---|
| Munitions storage | 0.95 | Catastrophic secondary effects |
| Fuel farm | 0.90 | Catastrophic secondary effects |
| Aircraft on apron | 0.85 | Extremely high value, immobile |
| Radar head / C2 | 0.80 | Loss blinds the station |
| Runway surface | 0.70 | Denies operations even without casualties |
| Accommodation | 0.75 | Life safety |
| Perimeter / open ground | 0.20 | Low consequence |

The weights, the horizons, and the tier thresholds are all deployment configuration. This is deliberate: a system that hardcodes doctrine cannot be fielded across five different forces.

### 12.4 Security note — important

**Real base layouts and defensive dispositions are classified.** The development and demonstration twin is a *notional* base — a hand-authored, non-classified representative layout that is deliberately not a reproduction of any real station. In deployment the twin is built on-site by cleared personnel, stored inside the station's network, and never leaves it. This is stated explicitly because a jury or a mentor will and should ask.

---

## 13. Stage G — Threat score, confidence score, decision

### 13.1 The threat score

A weighted sum of four evidence channels, each individually displayed:

$$
S = w_1 C_{\text{class}} + w_2 P_{\text{payload}} + w_3 L_{\text{link}} + w_4 A_{\text{overlap}}
$$

| Term | Source | Meaning |
|---|---|---|
| $C_{\text{class}}$ | Stage C | Classification confidence × class threat prior |
| $P_{\text{payload}}$ | Stage D | Payload/size risk from the measured envelope |
| $L_{\text{link}}$ | Stage A | Link-type risk (silent > hopping > non-ISM > ISM) |
| $A_{\text{overlap}}$ | Stage F | $\sum$ (criticality × urgency) over assets in the reachable set |

Weights $w_i$ are configurable per deployment. The urgency factor inside $A_{\text{overlap}}$ scales inversely with time-to-reach, so an asset reachable in 10 s scores far higher than the same asset reachable in 60 s.

**The score is never shown alone.** The UI always renders its four contributions as a stacked bar, so a commander can see *which evidence* drove the tier and override on that basis. This is the difference between a decision aid and an oracle.

### 13.2 The confidence score — yes, it can be built

The original notes flag uncertainty about whether a confidence score is addable. It is, and it is one of the strongest features to build. Every stage already produces an uncertainty:

| Source | Uncertainty measure |
|---|---|
| Detection | Calibrated detector probability (temperature-scaled, not raw softmax) |
| Classification | Entropy of the class posterior |
| Kinematics | Trace of the UKF state covariance from Stage D |
| RF | Classifier probability × bearing-match confidence |
| Track quality | Track age, sensor count, association gaps |

These combine into a single confidence $\kappa \in [0,1]$, and the recommendation becomes a **score with a band**:

$$
S = 1.55 \pm 0.18 \quad (\kappa = 0.83)
$$

**Confidence gates action.** Below a configurable threshold the system does not recommend a tier at all — it recommends `HOLD / GATHER`: keep the turret on the track, extend the observation window, re-run Stage D with more data. That single behaviour is the honest answer to "what if your system is wrong," and it converts the biggest weakness into a designed-in safeguard.

### 13.3 The response ladder

| Tier | Action | Reversible | Cost | Typical trigger |
|---|---|---|---|---|
| **1** | Monitor and track | Yes | ~0 | Low score, or low confidence |
| **2** | RF soft-kill — jam / GNSS spoof | Yes | ~₹5k | ISM link, no critical asset in reach |
| **3** | Physical soft-kill — net capture, interceptor drone | Yes | ₹1.5–3 L | Jamming ineffective or capture-intact required |
| **4** | Hard-kill — kinetic or directed energy | **No** | ₹Cr | High score, high confidence, critical asset in reach, softer options assessed ineffective |

**Default is the cheapest reversible option that is assessed as effective.** Escalation must be *justified by evidence*, and the justification is rendered on screen.

### 13.4 Multi-track allocation

When several tracks are active simultaneously — the CLAWS scenario, and the exact failure described in the US Army *Military Review* article — the system solves an assignment problem:

- **Objective:** maximise total expected threat reduction
- **Decision variables:** which effector engages which track
- **Constraints:** each effector's coverage envelope, reload/cooldown time, minimum safe engagement geometry, per-force tier ceiling, and effector count

For the track counts realistic at a single station (tens), this is a **Hungarian / linear-sum assignment** problem solved in milliseconds. At swarm scale (hundreds to thousands) it becomes a sequential decision problem under resource constraints — the subject of active research (arXiv:2508.00641, 2025, applies reinforcement learning to exactly this prioritisation question). The deployed system uses the deterministic solver with a documented upgrade path.

The practical effect: **a jammer is never wasted on a low-priority track while a genuine threat goes unaddressed.**

---

## 14. The effector layer

Jatayu *recommends*; it does not fire. Every engagement passes through an operator.

| Effector | Mechanism | Tier | Notes |
|---|---|---|---|
| **RF jammer** (directional) | Barrage or protocol-aware jamming of the control/video link | 2 | Legally restricted; effective only against RF-linked drones |
| **GNSS spoofer** | Synthesises false satellite signals to induce a controlled landing or return-to-home | 2 | Preferred for BSF-type capture-intact missions |
| **Net capture** (gun or interceptor drone) | Physical entanglement | 3 | Recovers the airframe intact — critical for forensics and attribution |
| **Interceptor drone** | Kinetic collision or net deployment | 3 | Reusable variants exist; good cost profile |
| **Gun-based CIWS / micro-missile** | Kinetic | 4 | Indian options in this class exist and are maturing |
| **Directed energy (laser)** | Thermal destruction | 4 | Very low cost per shot; high capital cost; weather-limited |

**Safety interlocks enforced by the system, not by the operator's memory:**
- No kinetic engagement with a bearing that intersects a populated area, the runway with aircraft present, or a friendly track
- No engagement of a track flagged as friendly/cooperative by ADS-B, Remote ID or the station's own UAS flight log
- Hard-kill inhibited entirely below a configurable confidence threshold
- All recommendations, overrides and engagements written to an immutable audit log

That last point is not bureaucratic. The Tower 22 failure was a friend/foe discrimination failure — a system that cannot prove *why* it recommended an engagement cannot be trusted with one.

---

## 15. Latency budget

The US Army statement is that operators have *seconds*. Here is the accounting, and it is the strongest quantitative argument in the entire design.

| Step | Time | Notes |
|---|---|---|
| Radar detection → track confirmation | 1.5–3.0 s | Several scans needed for track quality |
| Slew-to-cue turret onto bearing | 0.5–1.5 s | Modern PTZ mechanics |
| Object detection + classification | 0.1–0.3 s | Edge GPU, cropped inference |
| **Spec Finder observation window** | **4.0–8.0 s** | **The dominant term — needs track history** |
| HJ reachability (v1 grid) | 0.1–0.3 s | Parallelised on GPU |
| Digital twin intersection | < 0.05 s | Geometric, precomputed asset volumes |
| Fusion, scoring, allocation | < 0.05 s | Trivial compute |
| **Total: first detection → recommendation** | **≈ 6–13 s** | |

**Now the operational check.** A fixed-wing drone at 30 m/s first detected at 5 km has approximately **167 seconds** before it reaches the perimeter. Jatayu consumes 6–13 s of that. The drone travels 180–390 m while the system thinks.

**The margin is between 13:1 and 28:1.** Even against a 50 m/s target detected at only 3 km — 60 s of flight time — the margin is still 4.6:1 at worst.

The design consequence is clear: **Spec Finder's observation window is the thing to optimise**, and it trades directly against estimate quality. This is exactly the tradeoff the confidence score is built to expose — a 3-second window produces a recommendation with low $\kappa$; the operator sees that and can choose to wait.

---

## 16. Hardware bill of materials and cost analysis

### 16.1 Reference deployment

One air force station. Reported IAF modernisation programmes describe the Integrated Perimeter Security System covering roughly **12 km of perimeter** per station from a centralised command post across approximately 30 airbases. We size to that.

Coverage requirement: 360° azimuth, 0–60° elevation, effective drone detection to ~5 km, with overlapping fields so no single sensor failure opens a corridor.

### 16.2 Indicative bill of materials

*All figures are indicative planning estimates in Indian rupees, derived from published commercial specifications and Indian government procurement anchors (see §16.4). Actual pricing is contract- and configuration-specific.*

| # | Item | Qty | Unit (₹) | Total (₹) |
|---|---|---:|---:|---:|
| 1 | 3D drone-detection radar, 360°, ~5 km, X/Ku band | 3 | 1.8 Cr | **5.40 Cr** |
| 2 | EO/IR PTZ turret — cooled MWIR + HD visible, 30–60× optical | 6 | 32 L | **1.92 Cr** |
| 3 | RF spectrum sensor node (wideband receiver) | 4 | 9 L | **36 L** |
| 4 | Coherent DF antenna array + mast | 2 | 14 L | **28 L** |
| 5 | Acoustic array node (short-range gap filler) | 6 | 3 L | **18 L** |
| 6 | Edge compute — GPU inference server, redundant pair | 2 | 11 L | **22 L** |
| 7 | C2 workstation, video wall, operator consoles | 1 set | 26 L | **26 L** |
| 8 | Network — fibre ring, ruggedised switching, PTP time sync | 1 set | 38 L | **38 L** |
| 9 | Masts, towers, foundations, power, UPS, lightning protection | 1 set | 45 L | **45 L** |
| 10 | Digital twin build — survey, photogrammetry, asset registry | 1 | 18 L | **18 L** |
| 11 | Integration, site acceptance testing, IACCS interface | 1 | 40 L | **40 L** |
| | **Sensing + decision layer subtotal** | | | **≈ ₹10.03 Cr** |
| 12 | Directional RF jammer | 3 | 65 L | **1.95 Cr** |
| 13 | GNSS spoofer | 2 | 40 L | **80 L** |
| 14 | Net-capture interceptor drone system (with spares) | 4 | 22 L | **88 L** |
| | **Soft-kill + capture effectors subtotal** | | | **≈ ₹3.63 Cr** |
| | **TOTAL — detect, decide, soft-kill** | | | **≈ ₹13.7 Cr per station** |
| 15 | *Optional:* gun-based / micro-missile hard-kill | 2 | 6 Cr | *12 Cr* |
| 16 | *Optional:* directed-energy (laser) effector | 1 | 25 Cr | *25 Cr* |

### 16.3 Recurring cost

| Item | Annual (₹) |
|---|---|
| AMC — sensors and effectors (~8% of capex) | ≈ 1.10 Cr |
| Software maintenance, model retraining, twin updates | ≈ 25 L |
| Operator training and currency | ≈ 15 L |
| Spares and consumables | ≈ 30 L |
| **Total recurring** | **≈ ₹1.80 Cr / station / year** |

### 16.4 Sanity-checking against real procurement

- The **Airports Authority of India** budgeted approximately **₹9.9 crore for two counter-drone systems** in FY 2022–23 — roughly **₹5 crore per system** for a civil airport-grade multi-sensor detect-track-identify-neutralise suite. Our ₹10 Cr sensing figure is roughly double that, which is consistent: a military airfield has ~4× the perimeter of a civil terminal area and requires overlapping coverage and hardening.
- **Punjab** has separately moved to procure nine anti-drone systems for border districts.
- **Zen Technologies** received a contract reported at approximately **$32.5M (₹270 Cr)** for anti-drone upgrades in late 2025.
- The **DRDO/BEL D4 system** — integrating radar, RF sensors, EO/IR, jammers and a laser DEW — is in series induction. Public pricing is not disclosed, but the configuration maps closely to lines 1–3, 12 and 16 above.

These anchors put a fully-effectored military installation in the **₹25–40 crore** band and a detect-decide-soft-kill installation in the **₹12–16 crore** band. Our estimate sits inside that.

### 16.5 The economic argument for Jatayu specifically

This is the number that matters.

**Jatayu's own marginal cost, at a station already procuring a counter-UAS suite, is line 6 plus line 10 plus part of line 11 — roughly ₹50–70 lakh, under 5% of the installation.** Everything else is sensor hardware the IAF is buying regardless.

Against that, a single avoided hard-kill engagement — one crore-class interceptor not fired at a ₹1.7-lakh quadcopter that a ₹5,000 jam would have stopped — pays for the decision layer several times over.

| Scenario | Cost |
|---|---|
| 10 nuisance intrusions/year, all answered with hard-kill | ₹350 Cr |
| Same 10, correctly triaged: 7 jam, 2 net, 1 hard-kill | ₹35.05 Cr |
| **Annual saving from correct triage alone** | **≈ ₹315 Cr** |

Even discounting that scenario heavily for realism, the decision layer is the highest-leverage rupee in the entire installation. **You are not paying for detection. You are paying to not waste the effectors you already bought.**

### 16.6 Scaling to 30 stations

| Configuration | Per station | × 30 stations |
|---|---|---|
| Detect + decide + soft-kill | ₹13.7 Cr | **₹411 Cr** |
| Recurring | ₹1.80 Cr/yr | **₹54 Cr/yr** |
| Jatayu software layer only (retrofit to existing suites) | ₹0.6 Cr | **₹18 Cr** |

That last row is the procurement pitch: **₹18 crore retrofits the decision layer across all 30 stations** if the sensing suites are already in place.

---

## 17. Deployment at an air force station

### 17.1 Sensor siting

- **Radars** — three units at 120° spacing on the perimeter, mast-mounted above local clutter, with overlapping 5 km coverage so a single failure never opens a sector
- **EO/IR turrets** — six units, sited to give at least two independent viewing angles on every approach corridor and on each critical asset. Two angles matter: they defeat single-camera occlusion and give a geometric cross-check on Stage D
- **RF nodes** — four, at the perimeter corners, sited away from the station's own high-power emitters. The DF arrays need clean ground planes and separation from metal structures
- **Acoustic** — six, on the low-altitude approach corridors where terrain masking creates radar shadow

### 17.2 Integration with existing IAF architecture

Jatayu is designed to plug into, not replace:

- **IPSS (Integrated Perimeter Security System)** — the layered sensor architecture (smart power fence, CCTV analytics, long-range radar, fibre-optic vibration sensing, thermal PTZ). Jatayu consumes IPSS's aerial-layer output rather than duplicating its sensors.
- **IACCS (Integrated Air Command and Control System)** — BEL's automated C2 network fusing ground radar, AWACS/AEW&C, civil radar and fighter sensors into one live air picture, built explicitly to shorten the OODA loop through central control and decentralised action. Jatayu publishes its tracks and recommendations northward into IACCS as a specialised low-altitude, small-target feed, and consumes IACCS's friendly-air picture for friend/foe deconfliction.

The IACCS friendly-air feed is not optional. **It is the direct countermeasure to the Tower 22 failure mode** — a friendly drone returning to base should be positively identified as friendly by the C2 network before Jatayu ever scores it as a threat.

### 17.3 Operating modes

| Mode | Behaviour | When |
|---|---|---|
| **Peacetime** | Full ladder available; conservative thresholds; hard-kill requires two-person authorisation | Normal operations |
| **Heightened alert** | Thresholds lowered; jammers pre-authorised for ISM tracks | Intelligence warning |
| **Active engagement** | Multi-track allocation prioritised; batch recommendations; audit continues | Saturation attack |
| **Degraded** | Any sensor lost → confidence scores drop automatically; system flags reduced coverage sectors on the twin | Sensor failure or jamming of own sensors |

The degraded mode matters. A system that silently loses a radar and keeps producing confident recommendations is more dangerous than no system.

---

## 18. Practicality: legal, safety, security, failure modes

### 18.1 Legal

| Issue | Position |
|---|---|
| RF reception | Passive, lawful |
| RF jamming / GNSS spoofing | Regulated under the Indian Telegraph Act and WPC rules; lawful only for authorised agencies at authorised sites. Effector layer is authorisation-gated in software. |
| Kinetic engagement over/near civilian areas | Governed by rules of engagement, not by the system. Jatayu enforces geometry interlocks but never substitutes for ROE. |
| Drone Rules 2021 / Remote ID | Cooperative drones broadcasting Remote ID should be auto-deconflicted before scoring |
| Evidence chain | Capture-intact (Tier 3) preserves forensic value; the audit log is designed to be admissible |

### 18.2 Security

- Base layout, asset registry and criticality weights are **classified data held on-station**. The system is designed to run air-gapped.
- Model weights and configuration are signed; the system refuses unsigned updates.
- The audit log is append-only and cryptographically chained.
- **Adversarial ML is a real risk:** an adversary who knows the detector could design an airframe or paint scheme to evade it. Mitigations: dissimilar-sensor fusion (radar does not care about paint), micro-Doppler cross-check, and periodic red-teaming of the vision stack.

### 18.3 Failure modes and mitigations

| Failure | Consequence | Mitigation |
|---|---|---|
| Radar fails | No range → Stage D cannot resolve scale | Second radar overlap; laser rangefinder fallback; confidence drops and system says so |
| EO/IR fogged / night-degraded | No visual confirmation | Cooled MWIR works in darkness; radar micro-Doppler provides independent class evidence |
| RF sensor saturated by own emitters | Link attribute unavailable | Attribute degrades to `unknown`, weighted out of the score, confidence drops |
| Drone is RF-silent | No link evidence at all | By design: `silent` is an escalating attribute, not a gap |
| Spec Finder window too short | Loose envelope | Conservative upper bound used; confidence low; system recommends `HOLD / GATHER` |
| HJ solver times out | No rigorous set | Automatic fallback to closed-form Dubins v0 |
| Digital twin stale after construction on base | Wrong asset geometry | Scheduled twin revalidation; change-control on the asset registry |
| Operator over-trust ("automation bias") | Rubber-stamping recommendations | Contributions always shown; confidence always shown; periodic drills with injected wrong recommendations |

### 18.4 The one risk to declare up front

**Scoring weights.** Until the system has run against real sensor noise at a real station, the weights $w_1..w_4$ are set by engineering judgement rather than empirically tuned.

The mitigation is threefold and should be stated before anyone asks:
1. A **weight-sensitivity analysis** demonstrating that the recommended tier is stable across a wide range of plausible weightings — the recommendation should not hinge on a knife-edge parameter choice
2. Weighting logic grounded explicitly in the published cost-asymmetry literature rather than presented as arbitrary
3. A human override on every single call, with the override logged and used as training signal for later tuning

---

## 19. Applicability across forces

The engine's core — classify, measure, project reach, decide what to commit — does not change across users. Only the **response menu and its legal/proportionality ceiling** change.

| User | Primary threat context | Response emphasis | Tier ceiling |
|---|---|---|---|
| **IAF** — airbases | Intrusion near aircraft, fuel, munitions | Full ladder | 4 |
| **Army** — forward posts, convoys | Loitering munitions, ISR drones near troops | RF soft-kill first; fast friend/foe is critical (the Tower 22 lesson) | 4 |
| **Navy** — ships, harbours | Small-craft-launched and swarm drones | RF/physical soft-kill; hard-kill reserved for missile-class threats | 4, restricted |
| **BSF / paramilitary** — borders | Smuggling drones (arms, narcotics) | GNSS spoof / net capture over destruction, to force a landing for evidence | 3 |
| **Police / civil** — airports, events | Nuisance, privacy, terror-adjacent drones over crowds | RF soft-kill and net capture only | 3 |

This is the procurement argument: **one engine, five configurations**, cutting duplicated development, training and maintenance across the services.

---

## 20. Technology readiness and roadmap

| Stage | Current TRL | Target TRL | Gap to close |
|---|---|---|---|
| A — RF monitoring | 2 | 7 | SDR hardware, DF array, field spectrum captures |
| B — Detection & tracking | 3 | 8 | Radar hardware; the algorithms are mature COTS |
| C — Object detection | **4** | 8 | Operational-domain imagery at range |
| D — Spec Finder | 2 | 7 | Radar + camera time-synchronised fusion; validation against a drone of known specification |
| E — HJ reachability | 3 | 7 | Solver implementation and validation; v0 is straightforward, v1 is the real work |
| F — Digital twin | 2 | 7 | Twin build tooling; on-site survey workflow |
| G — Fusion & decision | 3 | 7 | Weight tuning against real data; UI/UX with operators |

**Phasing:**

- **Phase 1 — Simulation (now).** Full pipeline on synthetic data with a notional base. Validates the decision logic without any hardware risk. *This is where the project currently is.*
- **Phase 2 — Bench.** Single camera + single radar + SDR on a rooftop; fly a known drone; validate Spec Finder against ground truth specifications. This is the first phase that proves rather than asserts.
- **Phase 3 — Pilot.** One representative site, full sensor suite, no effectors. Run in shadow mode alongside existing procedures; compare recommendations against what operators actually did.
- **Phase 4 — Operational.** Effectors integrated, IACCS interface live, two-person authorisation for Tier 4.

---

## 21. References

**Method and physics**

1. Bansal, Chen, Herbert & Tomlin — *Hamilton–Jacobi Reachability: A Brief Overview and Recent Advances*, IEEE CDC 2017, arXiv:1709.07523
2. Perrusquía et al. — *Uncovering drone intentions using control physics-informed machine learning*, Nature Communications Engineering, 2024
3. *Reinforcement Learning for Decision-Level Interception Prioritization in Drone Swarm Defense*, arXiv:2508.00641, 2025
4. Ezuma et al. — *Micro-UAV Detection and Classification from RF Fingerprints Using Machine Learning Techniques*, arXiv:1901.07703
5. Gao S., Chen Y., Cui N., Qin W. — *Enhancing object detection in low-resolution images via frequency domain learning*, Array (Elsevier) 22:100342, 2024
6. *Multi-Frequency Radar Micro-Doppler Based Classification of Micro-Drone Payload Weight*, Frontiers in Signal Processing, 2021
7. *Standardized Evaluation of Counter-Drone Systems: Methods, Technologies, and Performance Metrics*, Drones (MDPI) 9(5):354, 2025

**Datasets**

8. dasmehdix/drone-dataset — ~1,400 images, MIT licensed
9. Coluccia et al. — *Drone vs. Bird Detection: Deep Learning Algorithms and Results from a Grand Challenge*, Sensors (MDPI) 21(8):2824, 2021
10. *SynDroneVision*, arXiv:2411.05633, 2024
11. Allahham et al. — *DroneRF* dataset, Data in Brief / Mendeley Data, 2019
12. Maji et al. — *Fine-Grained Visual Classification of Aircraft*, arXiv:1306.5151, 2013

**Doctrine and requirement**

13. US Army, *Military Review* — *Advancing the U.S. Army's Counter-UAS Mission Command Systems to Keep Pace with Modern Warfare*, May–June 2024
14. Scott, B. (Maj., US Army) — *Army Counter-UAS 2021–2028*, Military Review, 2021
15. Center for a New American Security — *Countering the Swarm*
16. Joint Air Power Competence Centre — *A Comprehensive Approach to Countering Unmanned Aircraft Systems*
17. Centre for Land Warfare Studies (CLAWS) — *A Qualitative and Quantitative Assessment of the Drone Threat to India*
18. MP-IDSA — *Counter Drone Systems: A Primer*, August 2025

**Incidents**

19. CNN — *Drone that killed US soldiers in Jordan followed American drone onto base, causing confusion*, 29 Jan 2024
20. News on Air — *BSF seizes 272 drones, over 367 kg heroin along Punjab border in 2025*

**Industry and procurement**

21. DroneShield — CUxS Capabilities
22. DRDO / BEL D4 Anti-Drone System — BEL product page
23. Grene Robotics — Indrajaal
24. Robin Radar Systems — ELVIRA and IRIS product datasheets
25. Deccan Herald / Tribune India — *AAI likely to procure two counter-drone systems worth ₹9.9 crore in 2022–23*
26. The Defense Post — *India Awards $32.5M to Zen Technologies for Advanced Anti-Drone Upgrades*, Nov 2025

---

*Document 1 of 2. Companion: `02_JATAYU_PoC_and_Presentation_Plan.md`*

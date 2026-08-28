# JATAYU — Proof of Concept and Presentation Plan

**For the SIH internal / college selection round**

*This document covers where the project actually stands, what can be honestly demonstrated at the current stage, how to build each proof, and how to run the presentation. For the target system design, see `01_JATAYU_Full_System_Design.md`.*

---

## Contents

1. [The honest status board](#1-the-honest-status-board)
2. [The strategy: prove the hard part, cite the easy part](#2-the-strategy-prove-the-hard-part-cite-the-easy-part)
3. [What we prove vs. what we assert](#3-what-we-prove-vs-what-we-assert)
4. [PoC 1 — Object detection](#4-poc-1--object-detection)
5. [PoC 2 — Spec Finder](#5-poc-2--spec-finder)
6. [PoC 3 — Hamilton–Jacobi reachability](#6-poc-3--hamiltonjacobi-reachability)
7. [PoC 4 — RF band classification](#7-poc-4--rf-band-classification)
8. [PoC 5 — Digital twin](#8-poc-5--digital-twin)
9. [The integrated demo](#9-the-integrated-demo)
10. [Build order and time budget](#10-build-order-and-time-budget)
11. [Presentation flow](#11-presentation-flow)
12. [Q&A preparation — the hard questions](#12-qa-preparation--the-hard-questions)
13. [Things that will lose you the round](#13-things-that-will-lose-you-the-round)
14. [Division of work](#14-division-of-work)

---

## 1. The honest status board

Print this. Put it on the wall. Update it weekly.

| Stage | Module | Status | What exists | What is missing |
|---|---|---|---|---|
| A | RF band classification | 🔴 **Not started** | Concept only | Everything — dataset, classifier, any hardware |
| B | Detection & track confirmation | 🟡 **Assumed input** | Nothing built | Radar; deliberately out of scope |
| C | Object detection | 🟢 **Working** | Detector runs on images; SR preprocessing pipeline | Range performance, operational-domain data, family classification |
| D | Spec Finder | 🔴 **Not started** | Concept, no method decided | The whole method — this doc proposes one |
| E | HJ reachability | 🟡 **Designed, not coded** | Math understood | Implementation |
| F | Digital twin | 🔴 **Not started** | Nothing | Base map, asset registry, renderer |
| G | Fusion & decision | 🟡 **Designed, not coded** | Scoring formula, tier logic | Implementation, confidence score |

**Reality check:** one of seven modules works. That is *completely fine* for an internal round — but only if you frame it correctly. Read §2 before building anything.

---

## 2. The strategy: prove the hard part, cite the easy part

### 2.1 The trap

The instinct is to build a little bit of everything so the demo "covers the whole pipeline." **Do not do this.** You will produce seven half-working modules, master none, and a judge who probes any one of them will find the bottom in thirty seconds.

### 2.2 The strategy

Apply three filters to decide where the remaining time goes:

1. **Does it carry the actual innovation?**
2. **Can it be demonstrated convincingly without hardware we do not have?**
3. **Does it avoid depending on field data we cannot obtain?**

All three point at **Stage E (reachability)** and **Stage G (fusion and decision)**, with **Stage D (Spec Finder)** as the conceptual bridge that makes them defensible.

All three point *away* from radar, SDR and effectors.

### 2.3 The framing sentence

Have this memorised. It is the single most important sentence in the presentation:

> "Detection is a solved, commoditised problem — every C-UAS vendor sells it. So we did not spend our time rebuilding it. We concentrated our engineering on the decision layer, because that is where real incidents have actually gone wrong, and because it is the one part that runs entirely on simulation with no hardware risk."

This converts "we only built one piece" from a weakness into a **deliberate engineering choice** — which is exactly what it is.

### 2.4 Why this is more credible, not less

A team that claims a full working counter-drone system in an internal round is not believed. A team that says *"here is precisely what we built, here is precisely what we mocked, and here is the published paper proving each mocked part is already solvable"* is believed — and demonstrates engineering maturity, which is itself scored.

---

## 3. What we prove vs. what we assert

Make this table a slide. It preempts the single most dangerous question ("so what actually works?") by answering it before it is asked.

| Stage | Level | How it appears in the demo | Evidence backing the claim |
|---|---|---|---|
| A — RF band | **Mocked input** | A toggle: ISM / non-ISM / hopping / silent | Ezuma et al. — 96.3% controller ID from RF fingerprints. Our need is coarser. |
| B — Detection | **Assumed input** | Synthetic track fed to the engine | Every fielded C-UAS does this; slew-to-cue is standard architecture |
| C — Object detection | **Live demo** ✅ | Runs on real images in front of the judges | Our own working code |
| D — Spec Finder | **Simulated + validated** | Runs on simulated tracks; validated against known ground truth | Method derived from radar/EO fusion literature |
| E — Reachability | **Built to depth** ✅ | Live, on the digital twin | Bansal et al. 2017 — mature control theory |
| F — Digital twin | **Built, notional base** ✅ | Live 3D visualisation | Deliberately notional; real layouts are classified |
| G — Fusion & decision | **Built to depth** ✅ | Live scoring and allocation | arXiv:2508.00641 confirms this is an open problem |

Four green ticks in a first-round internal presentation is strong.

---

## 4. PoC 1 — Object detection

**Status: working. Do not over-invest here — polish it and move on.**

### 4.1 What to show

A short live sequence:

1. Original frame with a small, low-resolution drone in the sky
2. The same frame after super-resolution preprocessing
3. Detection output with bounding box and confidence
4. A side-by-side: detector confidence before vs. after SR

Then a metrics slide.

### 4.2 What to measure and report

| Metric | Why it matters | Target to state |
|---|---|---|
| mAP@0.5 on a held-out set | Standard, comparable | Report the real number |
| Recall at small object sizes (< 32² px) | This is the operationally relevant case | Report honestly |
| Recall with vs. without SR | Quantifies whether SR earns its place | Even a modest gain is a real result |
| Inference latency (ms) on your hardware | Proves it is real-time capable | < 50 ms is a good headline |
| Drone-vs-bird false positive rate | The classic C-UAS failure | Report even if poor |

**Report the honest numbers.** A judge who sees mAP 0.62 with a clear explanation of the failure cases trusts you far more than one who sees 0.98 and suspects a leaked test set.

### 4.3 The super-resolution caveat — say it before you are asked

> "Super-resolution does not create information — it hallucinates plausible detail. What it genuinely does is bring a low-resolution crop closer to the distribution our detector was trained on, which improves recall. We measured that: recall on small objects went from X to Y. But we would never claim SR reveals a payload or a marking that was not in the original pixels. In the deployed system the right answer to 'too few pixels' is optical — a 30–60× zoom turret slewed onto the radar bearing gets you *real* pixels. SR is our fallback for when the target is beyond optical reach."

Saying this unprompted is worth more than the demo itself. It signals you understand your own tool's limits.

### 4.4 Tech to name on the slide

`YOLOv8/v11` · `PyTorch` · `Real-ESRGAN` (or your SR model) · `OpenCV` · `SAHI` (tiled inference for small objects) · datasets from §9 of Doc 1

---

## 5. PoC 2 — Spec Finder

**Status: method not decided. This section decides it.**

This is the module where the working notes said "how? what? need to be decided." Here is the answer.

### 5.1 The core insight to lead with

> **A camera alone cannot measure speed.**

A camera measures *bearing* — angles. A drone at 100 m doing 5 m/s and a drone at 1 km doing 50 m/s produce **identical** angular motion in the image. This is the monocular scale ambiguity, and it is why "take lots of fast photos and compute speed" does not work on its own.

**Radar resolves it.** Radar gives range $r$ and radial velocity $\dot r$ but has coarse angular resolution. Camera gives precise angles but no range.

**Fuse them and you get what neither gives alone: a full 3D velocity vector.**

That single insight, delivered clearly, is worth more than any code you could write for this module. It shows you understand the *physics* rather than just wiring libraries together.

### 5.2 The method

**Inputs, time-synchronised:**
- Radar: $r$, $\dot r$, coarse bearing, at ~10–20 Hz
- Camera: azimuth $\alpha$, elevation $\varepsilon$, at 60–120 fps, with **hardware timestamps**

**Step 1 — Convert to Cartesian (East–North–Up):**

$$
x = r\cos\varepsilon\sin\alpha, \qquad
y = r\cos\varepsilon\cos\alpha, \qquad
z = r\sin\varepsilon
$$

**Step 2 — Filter.** Unscented Kalman Filter over the state

$$
\mathbf{s} = [x, y, z, \dot x, \dot y, \dot z, \ddot x, \ddot y, \ddot z]^\top
$$

with an Interacting Multiple Model bank — constant-velocity, constant-acceleration and coordinated-turn models running in parallel, weighted by fit. The UKF handles the nonlinear spherical-to-Cartesian transform properly; a plain EKF linearises it and degrades at high elevation angles.

**Step 3 — Extract the envelope** over a 4–8 s window:

| Quantity | Formula / derivation |
|---|---|
| $v_{\max}$ | peak $\lVert\dot{\mathbf{r}}\rVert$, taken at the upper 95% confidence bound |
| $a_{\text{lat},\max}$ | peak acceleration component ⊥ to velocity |
| $R_{\min}$ | $v^2 / a_{\text{lat},\max}$ |
| climb rate | peak $\dot z$ |
| physical span | $s = 2r\tan(\theta/2)$, from angular span $\theta$ in the image and range $r$ |
| payload estimate | from span + acceleration + (in deployment) micro-Doppler blade loading — **always a range, never a point value** |

**Step 4 — Output** the `PerformanceEnvelope` contract from Doc 1 §5.3, with covariances attached.

### 5.3 How to demo it without radar

You cannot fly a drone with a radar. You can do something better for a first round: **prove the estimator is correct in simulation, with ground truth.**

1. Simulate a drone flying a known trajectory with a **known** envelope: $v_{\max} = 30$ m/s, $R_{\min} = 210$ m, climb 3 m/s
2. Generate synthetic sensor measurements from that truth: radar range at 15 Hz with realistic noise (σ ≈ 5 m) plus bearing at 60 Hz with realistic noise (σ ≈ 0.05°)
3. Run your UKF/IMM estimator on the noisy measurements
4. **Plot estimated envelope vs. ground truth over the observation window**

That plot — estimate converging on truth as the window grows, with shrinking error bars — **is** the proof. It shows the method works and it quantifies the accuracy-vs-latency tradeoff that drives the confidence score.

Add a second panel: **monocular-only estimation**, showing the estimate wandering because scale is unobservable. Side by side with the fused version, this is the most persuasive single figure in the whole presentation.

### 5.4 The claim to make

> "Every fielded system we surveyed treats classification as a database lookup. That fails exactly when it matters — against an improvised or newly-manufactured airframe that is in no database. Spec Finder measures the envelope from the track itself. **The drone tells us what it can do by flying.** A database match is a bonus that tightens our estimate; it is never a requirement."

### 5.5 Tech to name

`NumPy` · `SciPy` · `FilterPy` (UKF/IMM) · `Matplotlib` for the validation plots

---

## 6. PoC 3 — Hamilton–Jacobi reachability

**Status: designed, not coded. Highest priority to build.**

### 6.1 Name it correctly

**Hamilton–Jacobi reachability**, not "Jacobian reachability." See Doc 1 §4.1. Getting this wrong in front of a judge with a control-theory background is an unforced error.

### 6.2 The one-sentence explanation for a non-specialist

> "We are not predicting where the drone *will* go — that is a guess and it can be wrong. We are computing the set of every place it *could* go, given the physics. The drone cannot escape that set. That is what lets a commander decide whether to commit an asset."

### 6.3 What to build — v0 first, and v0 may be enough

**v0 — Closed-form Dubins envelope (build this first, in a day).**

Dynamics:

$$
\dot x = v\cos\theta, \quad \dot y = v\sin\theta, \quad \dot\theta = u, \quad |u| \le v/R_{\min}
$$

Numerical construction that is simple and defensible:
1. Sample many admissible control sequences (piecewise-constant curvature within bounds)
2. Integrate each forward for horizon $T$
3. Take the outer boundary of the resulting endpoint cloud

This is fast, needs no training data, produces the correct shape, and gives you a **reference to validate every later tier against.** For a college round, v0 rendered on the twin is genuinely impressive.

**v1 — HJ level-set on a grid (build if time allows).**

Solve the Hamilton–Jacobi–Isaacs variational inequality

$$
\frac{\partial V}{\partial t} + \min\left\{0,\; H(\mathbf{x}, \nabla V)\right\} = 0, \qquad V(\mathbf{x},0) = l(\mathbf{x})
$$

$$
H(\mathbf{x}, \mathbf{p}) = \max_u \min_d \; \mathbf{p}\cdot f(\mathbf{x},u,d)
$$

on a coarse 4D grid $(x, y, \theta, z)$. The $\max_u \min_d$ is what makes the set **guaranteed** — worst-case drone behaviour against worst-case wind.

Use an existing toolbox rather than writing a PDE solver from scratch: `hj_reachability` (JAX), `optimized_dp` (Python), or `helperOC`/`ToolboxLS` (MATLAB).

**v2 — Learned value function.** Out of scope for this round. Mention it as roadmap only.

### 6.4 What to show

- The envelope **growing over time** — t+10 s, t+20 s, t+30 s as nested regions
- Assets **lighting up red** as they enter the set, with a countdown to first-reachable
- A comparison panel: **a fast drone with a tight turn radius vs. a slow one with a wide radius** producing visibly different envelopes from the *same* starting position

That last comparison is what makes it click for a non-technical judge: *the shape is determined by physics, not by us drawing a circle.*

### 6.5 The killer detail

Have the "at risk / clear" determination computed by **actual point-in-polygon containment** against the envelope, not hand-labelled. Then say so:

> "Nothing here is hand-drawn. The munitions store is flagged at risk because it geometrically falls inside the computed set. The fuel farm is clear because it does not. If I change the drone's turn radius, the flags change automatically."

Then **change a parameter live and let them watch the flags update.** That is the moment the demo lands.

### 6.6 Tech to name

`NumPy` · `SciPy` · `hj_reachability` (JAX) or `optimized_dp` · `Shapely` for geometry

---

## 7. PoC 4 — RF band classification

**Status: not started. Lowest build priority — mock it and cite the literature.**

### 7.1 Why to mock it, and how to say so

> "A live RF demonstration needs SDR hardware and spectrum captures at an operational site. That is an integration exercise, not a contribution — and the underlying problem is already solved in the literature at 96.3% accuracy for controller identification, which is a *harder* problem than the coarse band classification we need. So we feed the engine a mocked link-type flag. We kept the switch in the demo because that single bit flips the entire recommendation, which makes the decision logic vivid."

### 7.2 The architecture correction to present

This is worth a slide in itself, because it demonstrates you found and fixed a flaw in your own design.

**Original plan:** RF first — non-ISM → declare drone; ISM → go to object detection.

**Why that breaks:**
1. Non-ISM emission ≠ drone. Airfield comms, ATC radar, aircraft telemetry and mobile networks all emit outside ISM. An airbase is the *worst possible* RF environment for this assumption.
2. Many drones emit nothing. Pre-programmed GPS-waypoint and fibre-guided drones have no link. This is the fastest-growing threat class — and RF-first gating misses it completely.
3. ISM ≠ drone either. Every Wi-Fi access point on the station is in the ISM band.

**Corrected design:** RF runs **in parallel**, not as a gate. It contributes an early bearing cue and a link-type *attribute* on an already-confirmed track. Confirmation always comes from physical sensing. And `RF-silent` becomes an **escalating** attribute — it means autonomous, which means jamming is useless.

Presenting a self-identified and corrected architectural flaw is a strong signal of engineering rigour. Judges notice it.

### 7.3 What to show in the demo

A four-position toggle — `ISM` / `non-ISM` / `hopping` / `silent` — wired to the live scoring. Flip it and watch the recommendation change from Tier 2 jam to Tier 4. Ten seconds, and it makes the whole cost-graduation argument concrete.

### 7.4 If you get an SDR later

An RTL-SDR is roughly ₹3,000 and a HackRF roughly ₹25,000. Even a rooftop capture showing a DJI controller's 2.4 GHz hopping signature against background — no classification, just the waterfall plot — would upgrade this from "mocked" to "demonstrated in principle." Worth doing if there is time and budget, but **do not let it displace Stage E.**

---

## 8. PoC 5 — Digital twin

**Status: not started. Build a minimum viable version — it carries the demo visually.**

### 8.1 Scope discipline

You do **not** need a photorealistic 3D base. You need:

- A georeferenced map of a **notional** airbase
- Named asset polygons with criticality weights
- Live rendering of tracks and reachable sets
- Automatic intersection → "at risk / clear"

A 2.5D top-down view with extruded asset volumes is sufficient and far less risky than full 3D.

### 8.2 Build path

| Option | Effort | Recommendation |
|---|---|---|
| **CesiumJS** in a browser | Medium | **Recommended.** Real georeferencing, terrain, looks professional, and it is the actual deployment technology — so the demo is not a throwaway. |
| Matplotlib / Plotly 2D | Low | Fine as a fallback if Cesium eats too much time. Less impressive. |
| Unreal / Blender | High | **Do not.** Photorealism buys nothing for a decision demo and will consume your entire schedule. |

### 8.3 The notional base

Author a fictional layout with the assets that matter:

```
runway · aircraft apron · fuel farm · munitions storage
radar head · C2 tower · perimeter fence
```

**Say explicitly that it is notional and why:**

> "This is a deliberately notional base. Real defensive layouts are classified information, and reproducing one would be inappropriate. In deployment the twin is built on-site by cleared personnel and never leaves the station's network."

That sentence tells the panel you have thought about operational security. Very few teams will say it.

### 8.4 The asset registry

A simple config file — and show it on screen, because it proves nothing is hardcoded:

```yaml
assets:
  - id: MUN-01
    name: Munitions Storage
    criticality: 0.95
    polygon: [[x1,y1], [x2,y2], ...]
    height_m: 8
  - id: FUEL-01
    name: Fuel Farm
    criticality: 0.90
    ...
```

### 8.5 Tech to name

`CesiumJS` · `FastAPI` + WebSocket · `Shapely` · `GeoJSON`

---

## 9. The integrated demo

### 9.1 The scenario to script

Rehearse this until it runs without you touching anything unexpected.

**Beat 1 — Single track, low threat.**
A small quadcopter appears at the perimeter. ISM link. Spec Finder measures a modest envelope. The reachable set expands — no critical asset falls inside. Score **0.65**, confidence 0.88 → **Tier 2, RF jam.**
*Say:* "Cheapest option. Reversible. We have not spent anything meaningful."

**Beat 2 — Change one variable.**
Flip the RF toggle to `non-ISM hopping`. Nothing else changes.
Score jumps to **1.12** → **Tier 3.**
*Say:* "One bit of evidence changed and you can see exactly which bar grew. That is what explainable means here."

**Beat 3 — A second, faster track.**
A fixed-wing appears with a higher measured $v_{\max}$ and a tighter turn radius. Its envelope is visibly different in shape. The munitions store enters it at t+22 s and lights red.
Score **1.55**, confidence 0.83 → **Tier 4, hard-kill.**

**Beat 4 — A third track, and the allocation.**
Three tracks active, limited assets. The allocator assigns hard-kill to Track B, net to Track C, jammer to Track A.
*Say:* "This is the case the US Army specifically documents operators failing — task saturation across multiple simultaneous tracks. No jammer is wasted on the low-priority track."

**Beat 5 — The confidence gate.**
Shorten the Spec Finder observation window. Confidence drops to 0.41. The system **refuses to recommend a tier** and says `HOLD / GATHER`.
*Say:* "When the system does not know enough, it says so instead of guessing. That is the single most important behaviour in the whole design."

Beat 5 is the one that wins rounds. Almost no student project demonstrates its system *declining to act*.

### 9.2 Demo hygiene

- **Record a video backup.** Live demos fail. Have an MP4 ready and switch to it without apologising.
- **No internet dependency.** Assume the venue Wi-Fi is broken, because it will be.
- **Pre-warm everything.** No model loading on stage.
- **One laptop, one browser tab.** Alt-tabbing between five windows reads as chaos.
- **Big fonts in the UI.** Judges are three metres away.

---

## 10. Build order and time budget

Strictly prioritised. If you run out of time, you stop at whatever line you have reached and everything above it still demos.

| # | Task | Est. | Why this order |
|---|---|---|---|
| 1 | **Dubins reachable set (v0)** + validation plot | 2 days | The core innovation. Nothing else matters if this is absent. |
| 2 | **Notional base + asset registry + containment test** | 2 days | Gives Stage E something to be *about*. |
| 3 | **Scoring, tiers, contribution bars** | 2 days | Turns geometry into a decision. |
| 4 | **CesiumJS twin with live overlay** | 3 days | Carries the demo visually. Fall back to 2D if it slips. |
| 5 | **Spec Finder simulation + ground-truth validation plot** | 3 days | The figure that proves the physics. |
| 6 | **Multi-track allocation (Hungarian)** | 1 day | High impact for low effort. |
| 7 | **Confidence score + HOLD/GATHER behaviour** | 2 days | The beat that wins the round. |
| 8 | **Polish object detection metrics + SR comparison** | 1 day | Already works; just measure and present it. |
| 9 | **Mock RF toggle wired to scoring** | 0.5 day | Trivial, high demo value. |
| 10 | **Integration + demo script + rehearsal** | 2 days | Do not skip. Under-rehearsed demos fail. |
| 11 | *Stretch:* HJ grid solver (v1) | 4 days | Only if 1–10 are genuinely done. |
| 12 | *Stretch:* SDR rooftop capture | 2 days | Only if hardware appears. |

**Total to a complete demo: ≈ 18–19 working days.** Items 11–12 are explicitly optional.

**If you have only one week:** items 1, 2, 3, 9, 10. That still gives a live physics-driven decision demo, which beats most of the field.

---

## 11. Presentation flow

Assume 8–10 minutes plus Q&A. Adjust proportionally.

| # | Beat | Time | Content | Goal |
|---|---|---|---|---|
| 1 | **The hook** | 30 s | "Detection is already solved. Deciding what to do about it, in the ten seconds that follow, is not." | Differentiate immediately |
| 2 | **The four incidents** | 90 s | Gatwick, Jammu, Tower 22, Punjab — walk the timeline. Land: *not one was a detection failure* | Prove the problem is real and correctly identified |
| 3 | **What Jatayu is** | 45 s | The decision layer. One line on the name. | Clarity |
| 4 | **The pipeline** | 60 s | Five stages; explicitly flag which are built deep and which are mocked | **Honesty as credibility** |
| 5 | **Spec Finder physics** | 90 s | The camera-cannot-measure-speed insight + the validation plot | Show depth of understanding |
| 6 | **LIVE DEMO** | 3 min | The five beats from §9.1 | The whole case |
| 7 | **Cost asymmetry** | 45 s | ₹1.7 L drone vs ₹35 Cr interceptor; why graduated response is the point | The economic argument |
| 8 | **Feasibility + the one risk** | 45 s | No hardware dependency; the weights risk stated *before* they ask | Maturity |
| 9 | **Roadmap** | 30 s | Phase 1 sim → bench → pilot → operational | Show you know what comes next |

### Delivery notes

- **Beat 4 is where you win or lose.** Say plainly: "Stages 1 to 3 are mocked. Stages 4 and 5 are built. Here is a published paper for each mocked stage proving it is already solvable." Confidence in stating your own limits reads as strength.
- **Beat 5 is where technical judges start paying attention.** The scale-ambiguity insight is not something a shallow team would know.
- **Do not read the slides.** The deck carries graphics; you carry the argument.
- **Assign one speaker per beat** and rehearse handoffs. Fumbled handoffs cost more marks than weak content.

---

## 12. Q&A preparation — the hard questions

Rehearse these out loud. The answer quality matters less than answering without hesitation.

**"So what actually works right now?"**
> Object detection runs live — you saw it. The reachability engine and the decision layer run live on simulated tracks. Radar, RF and effectors are mocked inputs, deliberately, because they are hardware integration rather than contribution, and each is backed by published work showing it is already solved.

**"Isn't this just what DRDO's D4 already does?"**
> D4 does detect-classify-jam-then-lase, and it does it well. What no publicly documented system shows — not D4, not DroneShield, not Dedrone, not Indrajaal — is three specific things together: an explainable per-track score where the commander sees which evidence drove the tier, a physics-computed reachable set intersected with *named* assets before committing, and simultaneous multi-track allocation across limited effectors. Our claim is narrow and specific: not "nobody does graduated response," but "nobody publicly shows this decision layer."

**"How do you know your reachable set is correct?"**
> Two ways. First, v0 is a closed-form Dubins construction we can verify analytically against known minimum-time path results. Second, when we build the HJ grid solver, we validate it against v0 before trusting it. We never trust a higher tier that disagrees with the classical baseline.

**"What if the drone is not in your database?"**
> That is the case we designed for. Spec Finder measures the flight envelope from the track itself — the drone tells us what it can do by flying. A database match tightens our estimate; it is never a requirement. This is the specific failure mode of every lookup-based system.

**"Your camera cannot measure speed."**
> Correct, and that is exactly why we fuse it with radar. A camera gives precise bearing but no range — monocular scale ambiguity. Radar gives range and radial velocity but coarse bearing. Together they give a full 3D velocity vector that neither gives alone. Here is the validation plot showing the fused estimator converging on ground truth while the monocular-only estimate does not.

**"What if your AI is wrong?"**
> Three answers. It shows its working, so an operator can audit every recommendation rather than trusting a number. It reports a confidence score, and below threshold it refuses to recommend a tier at all — it says HOLD and GATHER. And there is a human override on every single call, logged. We would rather the system say "I do not know" than be confidently wrong.

**"Your scoring weights are made up."**
> They are currently set by engineering judgement, and that is the biggest open risk in the project — we would flag it even if you had not asked. Three mitigations: a weight-sensitivity analysis showing the recommendation is stable across a wide range of plausible weightings rather than hinging on a knife-edge value; weighting logic grounded in the published cost-asymmetry literature rather than invented; and human override on every call, logged, which becomes the training signal for empirical tuning.

**"Why is your base map fake?"**
> Deliberately. Real defensive layouts are classified, and reproducing one would be inappropriate. In deployment the twin is built on-site by cleared personnel and never leaves the station network.

**"What does this cost?"**
> A full detect-decide-soft-kill installation is roughly ₹13–14 crore per station — which sanity-checks against AAI budgeting ₹9.9 crore for two civil-airport systems. But the relevant number is different: at a station already procuring a C-UAS suite, Jatayu's *marginal* cost is edge compute plus the twin build — roughly ₹50–70 lakh, under 5% of the installation. One avoided crore-class engagement pays for it several times over.

**"Can this handle a swarm of 1,000?"**
> Not with the deterministic allocator, honestly. At tens of tracks the Hungarian assignment runs in milliseconds and is optimal. At swarm scale it becomes a sequential decision problem under resource constraints, which is an open research problem — there is a 2025 preprint applying reinforcement learning to exactly this. Our architecture separates the allocator behind an interface so it can be swapped. What we do provide today at swarm scale is triage: ranking which tracks deserve attention.

**"Why the name Jatayu?"**
> In the Ramayana, Jatayu sees Ravana crossing the sky, intercepts him alone, and — mortally wounded — holds on long enough to tell Rama exactly what he witnessed and where it went. His decisive contribution was not the fight. It was the intelligence he passed to the person who had to act. That is precisely what this system does.

---

## 13. Things that will lose you the round

| Mistake | Why it is fatal | Do instead |
|---|---|---|
| Saying **"Jacobian reachability"** | Instantly signals you do not understand your own method | **Hamilton–Jacobi** — say it out loud until it is automatic |
| Claiming the full pipeline works | One probing question exposes it and everything else becomes suspect | State exactly what is mocked, and why |
| Claiming SR "reveals" hidden detail | Technically false; a vision-literate judge will catch it | "Improves detector recall on small objects — measured" |
| Calling it a "physics-informed neural network" when it is a kinematic calculation | Buzzword inflation, easily punctured | Describe what you actually built |
| A demo that needs internet | It will fail | Local everything, plus a video backup |
| Hand-drawn "at risk" flags | If a judge asks how it was computed and the answer is "we picked them," the whole physics claim collapses | Real point-in-polygon containment, and offer to change a parameter live |
| Dodging "what actually works?" | Evasion reads as dishonesty | Answer it in beat 4, before it is asked |
| Reading the slides aloud | Wastes the only minutes you get | Slides carry graphics; you carry the argument |
| Overrunning the time limit | You get cut off before the demo | Rehearse with a timer. Twice. |

---

## 14. Division of work

Suggested split for a six-person SIH team. Adjust to your actual strengths.

| Role | Owns | Deliverable |
|---|---|---|
| **Physics / reachability lead** | Items 1, 11 | Dubins v0, validation, stretch HJ solver |
| **Estimation lead** | Item 5 | Spec Finder UKF/IMM + ground-truth validation figure |
| **Twin / frontend lead** | Items 2, 4 | CesiumJS twin, asset registry, live overlay |
| **Decision engine lead** | Items 3, 6, 7 | Scoring, tiers, allocation, confidence, HOLD/GATHER |
| **Vision lead** | Item 8 | Detector metrics, SR comparison, live detection demo |
| **Integration + presentation lead** | Items 9, 10 | Wiring, demo script, deck, rehearsal, Q&A drilling |

**Two rules:**
1. **The integration lead is a real role, not a spare person.** Under-integrated projects fail on stage even when every module works in isolation.
2. **Everyone must be able to answer the questions in §12**, not just the person who built that module. Judges ask whoever is nearest.

---

*Document 2 of 2. Companion: `01_JATAYU_Full_System_Design.md`*

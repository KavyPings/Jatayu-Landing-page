# Reachability and SLAM: a technical brief for Jatayu

*Scope: what Hamilton-Jacobi reachability actually is, how it fits Jatayu's
pipeline, and what changes if lidar + SLAM are added to the hardware stack.
Written as background for the design docs and the pitch, so the claims survive
a control-theorist on the panel.*

---

## 0. A terminology correction first

The method Jatayu's reachability stage is built on is **Hamilton-Jacobi (HJ)
reachability**, not "Jacobian reachability." The two sound alike and are
routinely confused, but they are different families and it is worth getting the
name right before a judge does:

- **Hamilton-Jacobi reachability** solves a partial differential equation (the
  Hamilton-Jacobi-Isaacs equation) whose solution *is* the exact reachable set.
  It handles the full nonlinear dynamics and gives a guarantee.
- **Jacobian-based reachability** would mean linearising the dynamics about a
  point using the Jacobian matrix and propagating an ellipsoid or zonotope
  forward (the CORA / Flow* / zonotope school, or covariance propagation in a
  Kalman filter). Fast, but only locally valid and it loses the guarantee the
  moment the dynamics are meaningfully nonlinear — which a turning drone's are.

Jatayu's own source comments already flag this (`ReachabilitySlide.jsx`:
"Hamilton-Jacobi level sets, not Jacobian linearizations"). Keep "Jacobian"
out of the spoken pitch entirely.

---

## 1. What Hamilton-Jacobi reachability is

### 1.1 The question it answers

Given a system whose motion is governed by known dynamics with bounded control
authority and bounded disturbance, HJ reachability computes **the exact set of
states the system can occupy** — either the set it can reach (forward), or the
set from which it can reach a goal / cannot avoid a danger (backward) — over a
finite time horizon. "Exact" here means: up to the numerical grid, it is a
guaranteed set, not a sampled approximation. Every state inside is genuinely
reachable and every state outside is genuinely not, under the modelled dynamics.

For Jatayu the relevant object is the **forward reachable tube (FRT)**: starting
from the drone's measured state now, the union of all positions it could be in
at any instant from now to *t + N*.

### 1.2 The dynamics

The target is modelled as a controlled dynamical system with disturbance:

```
    ẋ = f(x, u, d)
```

- `x` — state (position, heading, flight-path angle, speed …)
- `u` — control input, bounded to a set U (the drone's own steering, within its
  measured turn-rate and climb limits)
- `d` — disturbance, bounded to a set D (wind, model error)

The control bounds `U` and the dynamics `f` are exactly what **Stage D (Spec
Finder)** measures: `v_max`, minimum turn radius `R_min`, max climb rate. Spec
Finder parameterises the reachability model.

### 1.3 The value function and the level-set trick

Rather than track a moving boundary directly (which tears and merges and is a
nightmare numerically), HJ represents the set *implicitly* as a level set of a
scalar **value function** `V(x, t)`. The reachable set at time `t` is:

```
    Reach(t) = { x : V(x, t) ≤ 0 }
```

`V` is initialised as the signed distance to the target set (negative inside,
positive outside) and evolved backward in time. The boundary of the reachable
set is simply the zero level set of `V`. This is the Osher-Sethin level-set
method borrowed from front-propagation / fluid dynamics, which is why the
implementation looks like a fluids solver on a grid.

### 1.4 The Hamilton-Jacobi-Isaacs PDE

`V` satisfies a first-order PDE. In the reach-avoid / game form it is the
**Hamilton-Jacobi-Isaacs (HJI)** equation:

```
    ∂V/∂t  +  H(x, ∇V)  =  0

    H(x, p)  =  max_u  min_d   p · f(x, u, d)
```

The Hamiltonian `H` is where the physics lives. The inner optimisation picks,
at every state, the control that pushes the set outward the fastest and the
disturbance that does the worst thing to us. That `max_u min_d` structure is a
**differential game** (Isaacs, 1965): two players, control versus disturbance,
optimising against each other continuously. This is exactly the phrasing in
Jatayu's content — "worst-case optimal drone manoeuvres against maximum
environmental wind." The result is a set that is robust: it holds even if the
drone flies the most threatening trajectory the wind allows.

### 1.5 How it is solved, and the cost

The PDE is solved numerically on a **grid over the state space**: discretise `x`,
approximate spatial gradients with an upwind (Lax-Friedrichs) scheme, march time
with TVD Runge-Kutta, read off the zero level set at each step. The reference
implementations are Mitchell's *Level Set Toolbox* and *helperOC* (MATLAB), and
the GPU-parallel *optimized_dp* / *hj_reachability* (JAX) libraries — the same
`hj_reachability (JAX)` listed under Jatayu's Stage E tech.

The fatal cost is the **curse of dimensionality**: a grid needs roughly `k^n`
points for `n` state dimensions. Every extra state variable multiplies the work.

| State dimension | Feasibility on a good GPU |
|---|---|
| 2-3D | trivial, milliseconds |
| 4-5D | practical, ~0.1-1 s |
| 6D | the edge of tractable |
| 7D+ | not with a dense grid |

A faithful 3D drone (x, y, z, heading, flight-path angle, speed) is already
~6D — right at the ceiling. This single fact is *why Jatayu has three tiers*
rather than one solver, and it is the honest reason the live demo does not run
the full HJI PDE.

### 1.6 What you also get for free

Once `V(x, t)` is computed, two extra products fall out:

- **Time-to-reach map.** The level sets are already indexed by time, so for any
  point you get the earliest instant the drone can arrive. That is precisely the
  `firstReachableS` quantity Jatayu feeds into urgency-weighted scoring.
- **The worst-case trajectory.** The optimal control is recovered from the
  gradient, `u*(x) = argmax_u ∇V · f`. Follow it and you trace the single most
  threatening path — "the fastest line to the fuel farm" — which is a far more
  convincing thing to show a commander than a static blob.

### 1.7 Beating the curse: learned value functions (the v2 tier)

The modern escape from the grid is to represent `V` as a **neural network**
trained to satisfy the HJI PDE by self-supervision on its own residual — a
physics-informed neural network. **DeepReach** (Bansal & Tomlin, ICRA 2021) is
the canonical version: a sinusoidal MLP whose memory scales with the
*complexity* of the value function, not exponentially with dimension, pushing HJ
reachability to 10-20D. The trade is that the network is an approximation
without a hard guarantee unless you bolt on error bounds (there is follow-up work
on certified / conformal DeepReach). This is Jatayu's **v2 "Learned Value
Function (PINN)"** tier: the expensive solve is done once, offline, and each live
query is a sub-20 ms forward pass — which is what makes it viable under high
track density.

---

## 2. How HJ reachability works in Jatayu specifically

### 2.1 Where it sits in the pipeline

```
  Stage D (Spec Finder)          Stage E (Reachability)         Stage F/G
  measured envelope:      ──►     forward reachable tube    ──►  intersect with
  v_max, R_min, climb,            over [0, t+N] under            asset volumes →
  current state (x,y,z,ψ)         worst-case wind                who is reachable,
                                                                 how soon → threat
                                                                 score + tier
```

Spec Finder supplies the model; reachability turns "what the drone can do" into
"where the drone can be"; the digital twin turns that into "which of *our*
things it can hit, and when"; Stage G turns that into a graded response.

### 2.2 The three tiers, and why there are three

The curse of dimensionality forces a trade between guarantee, fidelity, and
speed. Jatayu resolves it with a ladder, and this is one of the system's better
engineering decisions:

| Tier | Method | Compute | What it buys | What it costs |
|---|---|---|---|---|
| **v0** | Closed-form Dubins propagation | < 5 ms | Runs live, offline, zero training; analytic bang-bang extremals give the exact boundary of a constant-speed Dubins model | Simplified model — constant speed, no genuine wind game, effectively 2D-in-plane |
| **v1** | 4D grid HJI level set | 100-300 ms | The real thing: full differential game, worst-case wind bounds, guaranteed over-approximation | Grid-limited to ~4-5D, needs a GPU, too slow for every track every frame |
| **v2** | Learned value function (PINN / DeepReach) | < 20 ms | Amortises the offline solve; scales to higher dimensions and many simultaneous tracks | Approximate unless certified; large offline training cost |

**v0 is what actually runs on the deck today** (`src/lib/dubins.js`). It builds
the reachable boundary in closed form from the bang-bang extremals of the Dubins
model — the outer edge is a turn-then-straight (CS) family, the inner edge a
turn-then-counter-turn (CC) family, chained into one non-convex crescent. The
code is right to keep it non-convex: a convex hull would *overstate* the threat
and cost you a hard-kill you did not need.

The reason to graduate to v1/v2 in the deployed system is not decoration:

1. **A defensible guarantee.** v1 gives a mathematically worst-case set that is
   robust to bounded wind and control uncertainty. "The drone provably cannot
   reach the munitions store within 30 s" is a sentence you can put in front of a
   general. A hand-tuned or convex-hull blob is not.
2. **Full 3D and real dynamics.** Climb, altitude bands, wind — the closed-form
   v0 cannot represent these; the grid solver can.
3. **The extra products** from §1.6 — time-to-reach and worst-case trajectory —
   come out of the value function directly.

### 2.3 The honest caveat to keep in the pitch

The live demo runs v0 (closed-form Dubins), *not* the HJI PDE. v1 and v2 are
designed and specified, not demonstrated. Jatayu's credibility rests on saying
so — the status slide already does. Do not let "Hamilton-Jacobi" in the slide
title imply the grid solver is running on the night; it is the design target,
and the closed-form tier is the honest real-time stand-in.

---

## 3. Reachability vs SLAM — and lidar in the stack

### 3.1 The framing that matters: they are not competitors

This is the single most important point. Reachability and SLAM answer different
questions and live in different layers of the system:

- **Reachability is prediction.** Given a state estimate and a dynamics model,
  it computes where the target *can go*. It is a planning / forecasting layer.
- **SLAM is perception.** *Simultaneous Localisation and Mapping* builds a map of
  the environment and locates a sensor within it, in real time, from lidar /
  camera / IMU data. It is a state-estimation layer.

You do not choose one *instead of* the other. If anything, good SLAM feeds
reachability: a better map and a better state estimate make the reachable set
tighter and more trustworthy. The real question is therefore not "SLAM or
reachability" but **"what does adding lidar + SLAM to the hardware buy us, and
what does it cost?"**

### 3.2 The static-world assumption — the deep conceptual snag

Classical SLAM assumes the world is **rigid and static**. Its whole optimisation
treats everything the lidar sees as fixed landmarks and solves for the sensor's
motion against them. A drone is a small, fast, *moving* object — so a standard
SLAM front-end will do the opposite of tracking it: it will detect it as a
**dynamic outlier and delete it**. Removing moving objects to keep the map clean
is an entire research subfield ("dynamic object filtering for robust SLAM").

To actually *track* the drone with lidar you need the moving-object counterpart,
usually written **SLAMMOT / DATMO** (Simultaneous Localisation, Mapping *and
Moving Object Tracking*; Wang & Thorpe, and DL-SLOT and similar). The clean
architecture is:

```
  static SLAM / prior survey  →  builds and holds the map of the site
  DATMO + tracking filter     →  tracks the drone as a moving object
                                  (this is Jatayu's existing UKF/IMM, now
                                   with direct lidar range as an input)
```

So SLAM and target-tracking are *complementary*, not one tool. Pitching "lidar
SLAM tracks the drone" would be technically wrong; "lidar SLAM maps the site,
DATMO tracks the drone" is right.

### 3.3 Where lidar genuinely helps Jatayu

There are two real wins, and they are worth having:

1. **It kills the monocular scale-ambiguity problem.** Spec Finder's own
   simulation shows the monocular-only estimate never converges, because scale is
   unobservable from bearing alone (`specfinder.js`). Lidar returns **direct
   metric range** — and a coherent **FMCW lidar returns per-point radial velocity
   (Doppler)** on top. That resolves scale instantly and can *shorten the
   observation window*, which is the dominant latency term in the whole pipeline
   (4-8 s). Lidar's biggest contribution to Jatayu is arguably not mapping at
   all — it is collapsing the Spec Finder bottleneck.
2. **It builds a real digital twin.** Instead of the notional station map, an
   on-site lidar SLAM survey produces an accurate, current, air-gapped 3D model
   of the actual base — buildings, terrain, occlusions. That makes the Stage F
   containment test and *occlusion-aware* reachable sets (a drone cannot fly
   through a hangar) genuinely grounded. This is SLAM used for what SLAM is good
   at.

### 3.4 The tradeoffs, honestly

| Axis | Radar + EO/IR + RF (current) | Adding lidar + SLAM |
|---|---|---|
| **Detection range on small drones** | Radar: hundreds of m to km-scale | Conventional lidar **< ~100 m**; even breakthrough FMCW lidar ~2 km. A 100 m bubble is *seconds* of warning — not enough as a primary cue |
| **All-weather** | Radar works through rain, fog, snow, dust | Lidar badly degraded by fog, rain, snow, even bright sun — a serious liability for a system that must work on the worst night |
| **Line of sight / occlusion** | Radar tolerant; some diffraction at RF | Lidar strictly line-of-sight; a drone behind a building is invisible |
| **Precision / 3D** | Radar coarse in angle; EO high-angle but no range; RF bearing only | Lidar gives dense, precise 3D + (FMCW) direct velocity — its real strength |
| **Moving-target fit** | Radar/EO built for tracking movers | SLAM assumes a static world; needs DATMO layered on to track a drone at all |
| **SWaP-C** | Comparatively light per unit area | Dense point clouds (10^5-10^6 pts/frame), heavy real-time registration (ICP/NDT/pose-graph); sensors expensive, power-hungry, limited FoV → many needed for a large site |
| **Latency** | Dominant cost is the 4-8 s Spec Finder window | Point-cloud processing adds latency, *but* direct range/Doppler can shrink the observation window — a net win is plausible |

### 3.5 Recommended architecture (the defensible answer for the panel)

Do not replace anything with lidar SLAM. Layer it in for what it is good at:

- **Keep radar** as the long-range, all-weather detection and cueing sensor. It
  is the only thing that gives useful warning time.
- **Keep HJ reachability** as the prediction layer. Lidar improves its *inputs*,
  it does not compete with it.
- **Add lidar as a short-range precision terminal sensor** — ideally FMCW for
  Doppler — to resolve monocular scale, sharpen the measured envelope, and thereby
  tighten the reachable set and shorten the decision cycle.
- **Use SLAM offline / periodically** to build the accurate, occlusion-aware
  digital-twin map of the site — not to track the drone.
- **Track the drone with DATMO** on top of that static map, fed by the existing
  UKF/IMM plus lidar range. Never with vanilla SLAM.

Framed this way, lidar is an *augmentation that tightens the numbers*, and the
honest limits (range, weather, cost) are stated up front — which is exactly the
credibility posture the rest of Jatayu already takes.

---

## Sources

- Bansal, Chen, Herbert, Tomlin. *Hamilton-Jacobi Reachability: A Brief Overview
  and Recent Advances.* IEEE CDC 2017. arXiv:1709.07523
- Mitchell, Bayen, Tomlin. *A time-dependent Hamilton-Jacobi formulation of
  reachable sets for continuous dynamic games.* IEEE TAC 2005 (the level-set /
  differential-game foundation).
- Bansal, Tomlin. *DeepReach: A Deep Learning Approach to High-Dimensional
  Reachability.* ICRA 2021. arXiv:2011.02082
- Isaacs. *Differential Games.* 1965 (the max-min game formulation).
- Wang, Thorpe, Thrun et al. *Simultaneous Localization, Mapping and Moving
  Object Tracking* (SLAMMOT) — the DATMO foundation; see also DL-SLOT (2022) and
  reviews of dynamic-object filtering in 3D-lidar SLAM.
- airsight, *LiDAR vs. Radar for drone detection*; UASweekly, *Radar vs LiDAR
  2025*; unmannedairspace, *SiLC FMCW lidar > 2 km* — for the counter-UAS
  range / weather / cost figures.

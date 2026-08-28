# JATAYU — Complete Cost Analysis

**Hardware, capital and recurring cost, savings delivered, and time to justify the investment**

*Companion to `01_JATAYU_Full_System_Design.md` (target system) and `02_JATAYU_PoC_and_Presentation_Plan.md` (current build state). Every figure in this document is computed, not asserted — the underlying model is reproduced in §11 so any assumption can be changed and re-run.*

---

## Contents

1. [Executive summary](#1-executive-summary)
2. [Scope and method](#2-scope-and-method)
3. [Part 1 — Hardware: how many, and why that many](#3-part-1--hardware-how-many-and-why-that-many)
4. [Part 1b — Full specification of each item](#4-part-1b--full-specification-of-each-item)
5. [Part 2 — Capital cost](#5-part-2--capital-cost)
6. [Part 2b — Recurring cost and one-time development](#6-part-2b--recurring-cost-and-one-time-development)
7. [The number that matters: Jatayu's marginal cost](#7-the-number-that-matters-jatayus-marginal-cost)
8. [Part 3 — What the Air Force saves](#8-part-3--what-the-air-force-saves)
9. [Part 4 — Time to justify the cost](#9-part-4--time-to-justify-the-cost)
10. [Independent market validation](#10-independent-market-validation)
11. [Assumptions register and the reproducible model](#11-assumptions-register-and-the-reproducible-model)
12. [What would change the answer](#12-what-would-change-the-answer)
13. [Sources](#13-sources)

---

## 1. Executive summary

| Question | Answer |
|---|---|
| **What does a full installation cost?** | **₹13.66 crore** per air force station — detect, decide and soft-kill. ₹51.76 Cr with hard-kill and directed energy added. |
| **What does Jatayu itself cost?** | **₹0.72 crore per station** — 5.3% of the installation. Everything else is sensor hardware the IAF is procuring regardless. |
| **What does it cost to build, nationally?** | **₹9.92 crore** one-time development. **₹31.52 crore** total programme including rollout to 30 stations. |
| **What does it save?** | **₹6.44 crore per station per year** in the base scenario. ₹1.02 Cr conservative, ₹19.11 Cr under high threat. |
| **How long to justify itself?** | **1.4 months** per station in the base case. **11 months** conservative. **4.8 years** even in an artificial stress case where nothing goes right except one downgraded engagement a year. |
| **Programme-level payback** | **2 months** base case; **16 months** conservative. 10-year fleet saving of **₹1,857 crore** against a ₹31.52 crore programme — a **59× return**. |
| **The break-even test** | Jatayu must prevent **2.4 unnecessary hard-kill engagements per year** — or fewer than **one** if the alternative was a VSHORAD missile. |

**The single sentence:** *You are not paying for detection. You are paying to stop wasting the effectors you already bought.*

![Where the money goes](chart_cost_stack.png)

---

## 2. Scope and method

### 2.1 What is being costed

A **general Indian Air Force station** with a perimeter of approximately **12 km**, consistent with the reported Integrated Perimeter Security System (IPSS) reference of ~12 km per station across roughly 30 airbases. Coverage requirement: 360° azimuth, 0–60° elevation, effective small-drone detection to ~5 km, with overlapping sensor fields so no single failure opens a corridor.

### 2.2 Costing convention

- All figures in **Indian rupees**, 2026 price levels. 1 crore (Cr) = 100 lakh (L) = ₹10 million.
- Figures are **indicative planning estimates** derived from published commercial specifications and cross-checked against Indian government procurement anchors. Actual contract pricing is configuration- and negotiation-specific and is not public for most Indian systems.
- Where a real anchor exists, it is stated and the estimate is reconciled against it (§10).
- **Nothing is rounded in our favour.** The stress test in §9.4 deliberately assumes the project delivers almost none of its claimed benefit.

### 2.3 Three configurations costed

| Configuration | Contents | Use |
|---|---|---|
| **A — Detect + Decide** | All sensing, compute, C2, Jatayu | Where hard-kill is politically or physically impossible (near runways, over populated areas) |
| **B — Base config** | A + soft-kill and capture effectors | **The reference configuration for this analysis** |
| **C — Full config** | B + gun/micro-missile + directed energy + lidar | Forward stations under active threat |

---

## 3. Part 1 — Hardware: how many, and why that many

Quantities are **derived from coverage geometry**, not chosen. This matters: a jury will ask "why three radars and not two?"

### 3.1 Radar count

A 12 km perimeter corresponds to an equivalent base radius of:

$$
r_{\text{base}} = \frac{12}{2\pi} = 1.91\ \text{km}
$$

With three radars sited on the perimeter at 120° spacing, the chord between adjacent units is:

$$
d = 2 \times 1.91 \times \sin(60°) = 3.31\ \text{km}
$$

Each radar has a 5 km instrumented range, so adjacent coverage discs overlap wherever the chord is under 10 km. At 3.31 km the overlap is substantial — **every bearing is covered by at least two radars**, which is the actual design requirement. Two radars would leave a single-point-of-failure sector; four would be redundant at this perimeter.

**→ 3 radars.**

### 3.2 EO/IR turret count

Six turrets at 60° spacing means every approach bearing falls within the field of at least two turrets. Two independent viewing angles are not a luxury — they are what defeats single-camera occlusion and what gives Stage D (Spec Finder) a geometric cross-check on its kinematic estimate.

**→ 6 EO/IR turrets.**

### 3.3 The rest

| Item | Qty | Derivation |
|---|---|---|
| RF spectrum sensor nodes | 4 | One per perimeter quadrant, sited away from the station's own high-power emitters |
| Coherent DF arrays | 2 | Minimum for triangulated bearing; DF is what lets an RF emission be attached to a *specific* radar track |
| Acoustic arrays | 6 | On low-altitude approach corridors where terrain masking creates radar shadow |
| Edge GPU servers | 2 | Redundant pair — a single point of failure in the decision layer is unacceptable |
| C2 workstation set | 1 | Centralised command post per the IPSS model |
| RF jammers | 3 | Matched to radar coverage sectors |
| GNSS spoofers | 2 | Fewer needed; spoofing is used selectively for capture-intact outcomes |
| Net-capture interceptor systems | 4 | Coverage plus reload margin — cooldown is a real constraint in the allocation model |

---

## 4. Part 1b — Full specification of each item

### 4.1 Sensing layer

**1. 3D drone-detection radar × 3**

| Parameter | Requirement |
|---|---|
| Band | X or Ku |
| Type | FMCW or pulse-Doppler with micro-Doppler extraction |
| Coverage | 360° azimuth, 0–60° elevation |
| Instrumented range | ≥ 5 km on a 0.01 m² RCS target |
| Update rate | ≥ 10 Hz |
| Track capacity | ≥ 200 simultaneous |
| Discrimination | Drone vs. bird via micro-Doppler blade-rate signature |
| Reference class | DRDO/BEL D4 sensor suite (~5 km); BEL IDDIS (5–8 km); Robin Radar ELVIRA/IRIS (5 km, 12 km in long-range mode) |

*Why micro-Doppler is a requirement, not a nice-to-have:* rotating propeller blades produce characteristic sidebands around the main Doppler return. This is the independent evidence channel that separates rotorcraft from fixed-wing from birds — and published work links the same signature to payload-weight estimation, which feeds Stage D directly.

**2. EO/IR PTZ turret × 6**

| Parameter | Requirement |
|---|---|
| Visible sensor | ≥ 1080p, 30–60× optical zoom |
| Thermal sensor | Cooled MWIR (3–5 µm), ≥ 640×512 |
| Slew rate | ≥ 60°/s, ≤ 1.5 s to bearing |
| Pointing accuracy | ≤ 0.1° |
| Time sync | Hardware PTP timestamps — **mandatory** for Spec Finder |
| Environmental | IP66, −20 to +55 °C |

*Why cooled MWIR rather than uncooled:* an uncooled microbolometer is roughly a fifth of the price but has neither the sensitivity nor the frame rate to hold a small target at 3–5 km at night. This is a place where saving money defeats the purpose of the system.

*Why the hardware timestamp matters:* Spec Finder fuses camera bearing with radar range. If the two streams are not time-aligned to a few milliseconds, the fused velocity estimate is corrupted. At 30 m/s a 10 ms sync error is 30 cm of position error — tolerable; a 200 ms software-timestamp jitter is 6 m, which is not.

**3. RF wideband spectrum sensor × 4**

| Parameter | Requirement |
|---|---|
| Frequency coverage | 300 MHz – 6 GHz |
| Instantaneous bandwidth | ≥ 40 MHz |
| Sweep rate | Full band ≤ 1 s |
| Function | Baseline the station's normal RF environment; flag deviations, new emitters, hop patterns |
| Mode | **Receive only.** Transmission lives entirely in the effector layer. |

**4. Coherent DF antenna array × 2**

Multi-channel phase-coherent receiver with a calibrated array. Bearing accuracy ≤ 5°. Development-grade equivalent: KrakenSDR-class. This is the component that lets an RF emission be *correlated with a track* rather than merely noted.

**5. Acoustic array × 6** — 4–8 element microphone array, rotor blade-pass frequency detection, effective 300–500 m. Cheap gap-filler for radar shadow.

### 4.2 Compute and command

**6. Edge GPU inference server × 2 (redundant pair)**

| Parameter | Requirement | Why |
|---|---|---|
| GPU | ≥ 24 GB VRAM (RTX A5000 / L4 class) | Detector + SR + reachability solver concurrently |
| CPU | ≥ 16 cores | Tracking filters, fusion, allocation |
| RAM | ≥ 128 GB | Multi-track state, twin geometry |
| Storage | ≥ 8 TB NVMe | 30-day rolling sensor archive for audit |
| Form | Rugged 2U, redundant PSU | Air-gapped operation |

**This line is not optional and it is worth being explicit about why.** The object-detection module in the current build was trained and evaluated on CPU: roughly **3,028 seconds for 5,011 images**, which is **~0.6 s per image**. That is 100× too slow for a system with a 6–13 second decision budget. GPU inference is what converts a working research model into a fieldable one.

**7. C2 workstation, video wall, operator consoles × 1 set** — dual redundant operator positions, large-format situational display rendering the digital twin, immutable audit logging.

### 4.3 Infrastructure

**8. Network** — fibre ring with redundant path, ruggedised switching, **PTP (IEEE 1588) time synchronisation** across all sensors. The PTP requirement flows directly from Spec Finder's fusion maths.

**9. Masts, towers, foundations, power, UPS, lightning protection** — radar masts above local clutter, turret towers, 30-minute UPS hold-up, comprehensive LPS.

**10. Digital twin build** — DGPS survey, photogrammetric capture (by the station's own UAS), asset registry authoring with criticality weights. *Built on-site by cleared personnel; the twin never leaves the station network.*

**11. Integration, site acceptance testing, IACCS/IPSS interface** — including the friendly-air feed from IACCS, which is the direct countermeasure to the Tower 22 friend/foe failure mode.

### 4.4 Effectors

| Item | Qty | Spec | Tier |
|---|---|---|---|
| Directional RF jammer | 3 | 2.4/5.8 GHz + GNSS bands, directional antenna, ≥ 2 km effective | 2 |
| GNSS spoofer | 2 | Controlled-landing / return-to-home induction | 2 |
| Net-capture interceptor drone | 4 | Recovers airframe intact — critical for forensics and attribution | 3 |
| *Optional:* gun / micro-missile mount | 2 | Bhargavastra-class micro-munition, ~2.5 km | 4 |
| *Optional:* directed-energy laser | 1 | 10–12 kW, ~2–3 km (DRDO CHESS class, as integrated in D4) | 4 |
| *Optional:* FMCW lidar terminal sensor | 2 | Direct metric range + per-point Doppler | — |

**On the optional lidar line.** The reachability/SLAM analysis in the knowledge base reaches a specific conclusion worth restating here in cost terms: lidar's most valuable contribution to Jatayu is **not** mapping. It is that direct metric range plus Doppler collapses the monocular scale ambiguity instantly, which shortens the **4–8 second Spec Finder observation window** — the dominant term in the entire latency budget. At ₹1.10 Cr for two units it is the cheapest available purchase of decision speed. But conventional lidar reaches under ~100 m and even FMCW around 2 km, and it degrades badly in fog and rain — so it is an *augmentation to a radar-primary architecture*, never a replacement.

---

## 5. Part 2 — Capital cost

### 5.1 Sensing and decision layer

| # | Item | Qty | Unit (₹) | Total (₹) |
|---|---|---:|---:|---:|
| 1 | 3D drone-detection radar, X/Ku, 360°, 5 km | 3 | 1.80 Cr | **5.40 Cr** |
| 2 | EO/IR PTZ turret, cooled MWIR + HD visible, 30–60× | 6 | 32 L | **1.92 Cr** |
| 3 | RF wideband spectrum sensor node, 300 MHz–6 GHz | 4 | 9 L | **36 L** |
| 4 | Coherent DF antenna array + mast | 2 | 14 L | **28 L** |
| 5 | Acoustic array node | 6 | 3 L | **18 L** |
| 6 | Edge GPU inference server (redundant pair) | 2 | 11 L | **22 L** |
| 7 | C2 workstation, video wall, consoles | 1 set | 26 L | **26 L** |
| 8 | Network: fibre ring, rugged switching, PTP sync | 1 set | 38 L | **38 L** |
| 9 | Masts, towers, foundations, power, UPS, LPS | 1 set | 45 L | **45 L** |
| 10 | Digital twin build: survey, photogrammetry, registry | 1 | 18 L | **18 L** |
| 11 | Integration, SAT, IACCS/IPSS interface | 1 | 40 L | **40 L** |
| | **Subtotal — Configuration A** | | | **₹10.03 Cr** |

### 5.2 Soft-kill and capture effectors

| # | Item | Qty | Unit (₹) | Total (₹) |
|---|---|---:|---:|---:|
| 12 | Directional RF jammer | 3 | 65 L | **1.95 Cr** |
| 13 | GNSS spoofer | 2 | 40 L | **80 L** |
| 14 | Net-capture interceptor drone system | 4 | 22 L | **88 L** |
| | **Subtotal — effectors** | | | **₹3.63 Cr** |

### 5.3 Configuration totals

| Configuration | Total |
|---|---|
| **A — Detect + Decide** | **₹10.03 Cr** |
| **B — Base (detect + decide + soft-kill)** | **₹13.66 Cr** |
| **C — Full (+ hard-kill, DEW, lidar)** | **₹51.76 Cr** |

**Configuration B is the reference for the rest of this analysis.**

---

## 6. Part 2b — Recurring cost and one-time development

### 6.1 Annual recurring, per station

| Item | Annual (₹) | Basis |
|---|---:|---|
| AMC on sensors and effectors | 1.09 Cr | 8% of ₹13.66 Cr capex — standard Indian defence AMC rate |
| Software maintenance, model retraining, twin updates | 25 L | Detector retraining on new operational imagery; twin revalidation after construction on base |
| Operator training and currency | 15 L | Including drills with injected incorrect recommendations to counter automation bias |
| Spares and consumables | 30 L | Net rounds, jammer components, filters |
| **Total recurring** | **₹1.79 Cr / station / year** | |

### 6.2 One-time national development cost

This is what it costs to build Jatayu once, for the whole country — not per station.

| Item | Cost (₹) | Basis |
|---|---:|---|
| Core engineering team | 4.32 Cr | 12 FTE × 2 years × ₹18 L fully loaded |
| Bench and pilot hardware | 2.00 Cr | One radar, two EO/IR turrets, SDR + DF array, compute |
| Field trials, integration, certification, SAT | 3.00 Cr | Phase 2–3 of the roadmap |
| Twin toolchain, datasets, model training infrastructure | 60 L | GPU cluster time, data acquisition |
| **Total one-time development** | **₹9.92 Cr** | |

### 6.3 Programme cost, 30 stations

| Line | Cost (₹) |
|---|---:|
| One-time development | 9.92 Cr |
| Rollout: 30 stations × ₹0.72 Cr | 21.60 Cr |
| **Total programme** | **₹31.52 Cr** |

---

## 7. The number that matters: Jatayu's marginal cost

Every figure above except one describes **sensor hardware the IAF is buying regardless of whether Jatayu exists**. Radars, cameras, RF sensors, masts and jammers are being procured today under the D4, IDDIS and emergency-procurement programmes.

Jatayu's own incremental cost at a station that already has a counter-UAS suite is:

| Line | Cost (₹) |
|---|---:|
| Edge GPU inference server (redundant pair) | 22 L |
| Digital twin build | 18 L |
| Integration share attributable to the decision layer | 20 L |
| Per-site software licence and configuration | 12 L |
| **Jatayu marginal cost per station** | **₹0.72 Cr** |

**That is 5.3% of the installation.**

This is the correct framing for a procurement conversation, and it should be the headline number in any pitch. The Air Force is not being asked to fund a counter-drone system. It is being asked to fund **the 5% that decides what the other 95% actually does.**

---

## 8. Part 3 — What the Air Force saves

Savings arrive through four distinct channels. Each is modelled separately so that any one can be discounted without collapsing the case.

### 8.1 Scenario definitions

| Scenario | Confirmed drone tracks / station / year | Represents |
|---|---:|---|
| **Conservative** | 20 | An interior station, peacetime, low incursion rate |
| **Base** | 40 | A forward station under normal conditions — **the reference case** |
| **High-threat** | 90 | A border station during a period like Operation Sindoor |

For calibration: the BSF reported **272 drones intercepted along the Punjab border in 2025 alone**, and Operation Sindoor saw **over 600 drones** deployed at scale in a single episode. A forward IAF station seeing 40 confirmed tracks a year is not an aggressive assumption.

### 8.2 Per-engagement effector cost

| Tier | Action | Cost per engagement |
|---|---|---:|
| 1 | Monitor and track | ₹0 |
| 2 | RF jam / GNSS spoof | ~₹5,000 (power, duty cycle, wear) |
| 3 | Net capture / interceptor drone | ~₹2 L (partly recoverable) |
| 4 | Hard-kill — micro-missile (low) | ~₹5 L |
| 4 | Hard-kill — blended mix (**base assumption**) | ~₹40 L |
| 4 | Hard-kill — VSHORAD missile (high) | ~₹1.2 Cr |

### 8.3 Channel 1 — Effector right-sizing

The core mechanism. Without a decision layer, operators facing an ambiguous track with seconds to act **escalate defensively**. This is not a criticism of operators; it is the documented institutional default, and the US Army's own *Military Review* describes BDOC operators facing "task saturation and an increased likelihood of human error when simultaneously contending with multiple UAS attacks."

| Scenario | Engagement mix **without** Jatayu | Engagement mix **with** Jatayu | Cost without | Cost with | **Saved** |
|---|---|---|---:|---:|---:|
| Conservative | 6 monitor / 6 jam / 3 net / **5 hard-kill** | 9 / 8 / 2 / **1** | ₹0.31 Cr | ₹0.09 Cr | **₹0.22 Cr** (70%) |
| Base | 10 / 12 / 6 / **12** | 16 / 18 / 4 / **2** | ₹4.93 Cr | ₹0.89 Cr | **₹4.04 Cr** (82%) |
| High-threat | 15 / 25 / 15 / **35** | 32 / 42 / 11 / **5** | ₹14.31 Cr | ₹2.24 Cr | **₹12.07 Cr** (84%) |

The mechanism is precisely the one the system is designed around: an explainable threat score with a physics-computed reachable set gives the operator enough confidence to choose Tier 2 where they would previously have chosen Tier 4.

### 8.4 Channel 2 — Expected asset loss avoided

Faster, better-informed classification reduces the probability that an armed drone reaches a critical asset. This is modelled probabilistically because that is the honest way to model it.

Expected value of a damaged high-value asset at an IAF station: **₹200 Cr** (blended across aircraft on apron, fuel farm, radar head and munitions storage). For scale, a single Su-30MKI costs approximately **₹590 crore**; a Rafale approximately **₹2,500 crore**.

| Scenario | P(successful attack) without | with | **Saved** |
|---|---:|---:|---:|
| Conservative | 0.20% | 0.10% | **₹0.20 Cr/yr** |
| Base | 0.50% | 0.20% | **₹0.60 Cr/yr** |
| High-threat | 2.00% | 0.70% | **₹2.60 Cr/yr** |

**This channel is deliberately understated.** A single successful drone-borne attack on one Su-30MKI would cost ₹590 Cr — 43 times the entire installation. The Jammu Air Force Station attack in 2021 proved this is not hypothetical. We model it at low probability rather than claiming a large expected value, because the honest number is a small probability against a very large consequence.

### 8.5 Channel 3 — Operational downtime avoided

An unclassified contact over an active airfield forces a precautionary stand-down. Gatwick's 33-hour closure cost approximately **£50 million**; a military station pays in lost sorties and readiness rather than ticket refunds.

Assumptions: ₹6 lakh per fighter flying hour; 5 flying hours lost per 4-hour stand-down; 1.6× multiplier for readiness degradation and re-planning.

| Scenario | Stand-downs avoided / yr | **Saved** |
|---|---:|---:|
| Conservative | 1 | **₹0.48 Cr/yr** |
| Base | 3 | **₹1.44 Cr/yr** |
| High-threat | 8 | **₹3.84 Cr/yr** |

### 8.6 Channel 4 — Operator task-saturation relief

Automating the classify-project-recommend loop reduces the number of operators required to hold the same air picture. At ₹12 lakh fully loaded per operator post per year:

| Scenario | Posts released | **Saved** |
|---|---:|---:|
| Conservative | 1 | **₹0.12 Cr/yr** |
| Base | 3 | **₹0.36 Cr/yr** |
| High-threat | 5 | **₹0.60 Cr/yr** |

### 8.7 Total annual saving per station

| Scenario | Effector | Asset loss | Downtime | Manpower | **Total** |
|---|---:|---:|---:|---:|---:|
| **Conservative** | 0.22 | 0.20 | 0.48 | 0.12 | **₹1.02 Cr/yr** |
| **Base** | 4.04 | 0.60 | 1.44 | 0.36 | **₹6.44 Cr/yr** |
| **High-threat** | 12.07 | 2.60 | 3.84 | 0.60 | **₹19.11 Cr/yr** |

---

## 9. Part 4 — Time to justify the cost

![Payback curves](chart_payback.png)

### 9.1 Per-station payback — Jatayu as a retrofit

Against ₹0.72 Cr capex and ₹0.25 Cr/year software opex:

| Scenario | Net annual benefit | **Payback** |
|---|---:|---:|
| Conservative | ₹0.77 Cr/yr | **11.2 months** |
| Base | ₹6.19 Cr/yr | **1.4 months** |
| High-threat | ₹18.86 Cr/yr | **0.5 months** |

### 9.2 Programme payback — development plus 30 stations

Against ₹31.52 Cr total programme cost:

| Scenario | Fleet-wide annual saving | **Programme payback** |
|---|---:|---:|
| Conservative | ₹23.07 Cr/yr | **16.4 months** |
| Base | ₹185.61 Cr/yr | **2.0 months** |
| High-threat | ₹565.85 Cr/yr | **0.7 months** |

**Ten-year view, base scenario:** ₹1,857 crore undiscounted fleet saving against a ₹31.52 crore programme — a **59× return**. Discounted at 8%, the 10-year NPV is **₹1,215 crore**.

### 9.3 Full-system payback

If the whole ₹13.66 Cr suite is charged against these savings rather than just the Jatayu layer:

| Scenario | Net annual | **Payback** |
|---|---:|---:|
| Conservative | ₹−0.77 Cr | Does not self-fund on savings alone |
| Base | ₹4.65 Cr | **2.94 years** |
| High-threat | ₹17.32 Cr | **0.79 years** |

**The conservative row is stated honestly.** At a low-threat interior station, a full counter-UAS installation is justified by *deterrence and risk reduction*, not by measurable savings. That is a legitimate reason to buy one — but it is not a savings argument, and this document does not pretend otherwise. The savings argument is strong specifically for the **decision layer**, which is cheap, and for **forward stations**, which see traffic.

### 9.4 Stress test — what if almost nothing goes right?

The scenarios above could be accused of optimism. So here is the model run with the benefit assumptions stripped almost to zero.

| Stress case | Annual saving | **Payback** |
|---|---:|---:|
| **Absolute floor** — Jatayu downgrades exactly **one** hard-kill to a jam per year, and delivers **zero** asset-loss, downtime or manpower benefit | ₹0.40 Cr | **4.8 years** |
| **Pessimistic** — two engagements downgraded, nothing else | ₹0.80 Cr | **15.7 months** |
| **Low** — three engagements downgraded, one stand-down avoided | ₹1.68 Cr | **6.0 months** |

Even in the absolute-floor case — one avoided engagement a year, no other benefit whatsoever — the system pays for itself inside five years. That is the honest lower bound, and it is still a defensible investment.

### 9.5 The break-even test

The cleanest way to state the case:

> Jatayu costs **₹0.72 Cr** to install and **₹0.25 Cr/year** to run. To clear its first year it must save **₹0.97 crore**.
>
> That is **2.4 unnecessary hard-kill engagements per year** at blended cost — or **fewer than one** if the engagement it prevents would have used a VSHORAD missile.

### 9.6 Sensitivity to the hard-kill cost assumption

The base case assumes ₹40 L per hard-kill engagement. That assumption is doing significant work, so here it is swept:

| Hard-kill unit cost | Effector saving | Total saving | Site payback |
|---|---:|---:|---:|
| ₹5 L (micro-missile only) | ₹0.54 Cr | ₹2.94 Cr/yr | **3.2 months** |
| ₹40 L (blended — base) | ₹4.04 Cr | ₹6.44 Cr/yr | **1.4 months** |
| ₹1.2 Cr (VSHORAD) | ₹12.04 Cr | ₹14.44 Cr/yr | **0.6 months** |

**The conclusion survives across the entire range.** Even if every hard-kill engagement were the cheapest possible micro-missile, payback is under four months.

---

## 10. Independent market validation

### 10.1 Our per-station estimate reconciles with the market

Motilal Oswal estimates India's addressable counter-drone market at approximately **₹12,000 crore over five years**, based on a requirement for roughly **1,200 systems each costing between ₹8 crore and ₹15 crore**, with the segment growing near **28% annually**.

> **Our Configuration B estimate of ₹13.66 crore sits inside that ₹8–15 crore band.**

Secondary anchors:

| Anchor | Figure | Implication |
|---|---|---|
| AAI counter-drone procurement, FY 2022–23 | ₹9.9 Cr for 2 systems (~₹5 Cr each) | Civil airport grade; a military station with ~4× the perimeter and overlapping coverage at ₹13.66 Cr is consistent |
| BEL IDDIS contract, Indian Army Air Defence, May 2025 | ~₹572 Cr order tranche | Confirms scale of ongoing sensor procurement |
| Zen Technologies MoD order | ₹404 Cr (₹332 Cr C-UAS + ₹72 Cr simulators) | Private-tier pricing consistent with the band |
| Zen Technologies hard-kill contract, Oct 2025 | ₹37 Cr | Hard-kill effector pricing |
| Big Bang Boom, Vajra Sentinel, iDEX | > ₹200 Cr | Startup-route C-UAS scale |
| MoD emergency procurement, 2025 | ₹1,981 Cr across 13 contracts | Includes Integrated Drone Detection Systems and Low Level Lightweight Radars |
| DAC in-principle approval, July 2026 | ₹52,000 Cr, tilted heavily to counter-drone and layered air defence | The budget envelope exists |

**Our entire 30-station programme, at ₹31.52 crore, is 0.06% of that ₹52,000 crore clearance — and 0.05 of one Su-30MKI.**

### 10.2 The market is moving toward exactly this layer

This is the most important external finding in the analysis. An independent market intelligence assessment of the Indian C-UAS sector concludes:

> *"India's directed-energy and swarm-defeat layers are maturing faster than its integration layer. The country can build credible individual effectors, but the unsolved problem is stitching radar, RF, EO/IR, jammers and lasers from multiple indigenous vendors into a single national counter-drone grid with one operator picture. **That orchestration gap, not effector performance, is where the next phase of Indian C-UAS spending will concentrate.**"*
>
> — Drone Intelligence, *India Counter-Drone Market 2026 Forecast*, Q2 2026

And, on the buyer side:

> *"For Indian buyers, the constraint shifts from availability to integration, as the challenge becomes stitching multiple indigenous systems into a coherent national counter-drone grid rather than sourcing any single effector."*

**Jatayu is the orchestration layer that assessment describes.** This is independent third-party confirmation that the project is aimed at the part of the market where spending is about to concentrate — not at the commoditised detection layer where it is not.

---

## 11. Assumptions register and the reproducible model

Every number in this document depends on assumptions. They are listed here so a reviewer can attack them directly rather than guessing at them.

| # | Assumption | Value | Confidence | If wrong |
|---|---|---|---|---|
| A1 | Station perimeter | 12 km | **High** — IPSS reference figure | Radar count changes; costs scale roughly linearly with perimeter |
| A2 | Radar unit cost | ₹1.80 Cr | Medium | Largest single line; ±50% moves Configuration B by ±₹2.7 Cr |
| A3 | Cooled MWIR turret cost | ₹32 L | Medium | Uncooled would be ~₹8 L but is not fit for purpose at 5 km at night |
| A4 | Confirmed tracks per year, base | 40 | Medium | Scales Channel 1 nearly linearly |
| A5 | Hard-kill engagement cost, blended | ₹40 L | **Low** | Swept in §9.6 — conclusion survives ₹5 L to ₹1.2 Cr |
| A6 | Engagement mix shift attributable to Jatayu | 12 → 2 hard-kills (base) | **Low** | The core claim. Stress-tested at 1 avoided engagement in §9.4 |
| A7 | Expected damaged-asset value | ₹200 Cr | Medium | Conservative against a ₹590 Cr Su-30MKI |
| A8 | P(successful attack) reduction | 0.5% → 0.2% | **Low** | Contributes only ₹0.60 Cr of ₹6.44 Cr; removing it entirely changes payback from 1.4 to 1.5 months |
| A9 | Fighter flying hour cost | ₹6 L | Medium | Channel 3 only |
| A10 | AMC rate | 8% of capex | High | Standard Indian defence practice |
| A11 | Development team | 12 FTE × 2 yr @ ₹18 L | Medium | One-time; ±50% moves programme payback by weeks |
| A12 | Discount rate | 8% | Standard | NPV only |

**The two weakest assumptions are A5 and A6** — the cost of a hard-kill engagement and how much Jatayu actually shifts the engagement mix. Both are explicitly stress-tested (§9.4, §9.6), and the investment case survives both at their pessimistic bounds. That is the honest way to present a cost model built before the system has field data.

### 11.1 Reproducing the model

The complete model is three short Python scripts:

```
model.py    — coverage geometry → quantities → capex → opex
savings.py  — four savings channels × three scenarios → payback
stress.py   — stress cases, break-even thresholds, NPV, context checks
charts.py   — the two figures in this document
```

Every table above is printed directly by these scripts. To test a different assumption, change the constant and re-run — no figure in this document is hand-typed from a calculation done elsewhere.

---

## 12. What would change the answer

Intellectual honesty requires stating what would break this case.

| Finding | Effect |
|---|---|
| **Operators do not actually over-escalate** | Channel 1 collapses. If real engagement data showed operators already choose optimally, the effector-saving argument disappears and only downtime and manpower remain — payback stretches to roughly 6 months, still viable but far less compelling. **This is the single most important thing to validate in a pilot.** |
| **Hard-kill is much cheaper than assumed** | Swept in §9.6. Even at ₹5 L payback is 3.2 months. Survives. |
| **Confirmed track rate is far lower than 40/yr** | Conservative scenario at 20/yr already covers this — 11 months. Survives. |
| **The decision layer's recommendations are not trusted and are routinely overridden** | The savings never materialise regardless of technical correctness. Mitigation is the explainability design: contributions always shown, confidence always shown, HOLD/GATHER when uncertain. **An adoption risk, not a technical one — and the harder of the two.** |
| **Sensor suites are not already procured** | Then the ₹13.66 Cr full-system payback (§9.3) applies rather than the ₹0.72 Cr marginal case — 2.94 years base case. Still positive, much less dramatic. |
| **Integration with IACCS/IPSS proves harder than costed** | The ₹40 L integration line is the most likely to overrun. A 3× overrun adds ₹80 L per station — roughly doubles Jatayu's marginal cost and pushes base-case payback from 1.4 to ~2.8 months. Survives comfortably. |

---

## 13. Sources

**Indian procurement and market**

1. Drone Intelligence — *India Counter-Drone Market 2026 Forecast*, Q2 2026 — market size, ₹8–15 Cr per system band, the orchestration-gap assessment
2. Deccan Herald — *AAI likely to procure two counter-drone systems worth ₹99 crore in 2022–23*
3. Quwa — *India's ₹52,000 Crore Arms Clearance Leans Heavily on Counter-Drone and Air Defence*
4. News on Air — *Defence Ministry approves ₹1,981 crore emergency procurement*
5. The Defense Post — *India Awards $32.5M to Zen Technologies for Advanced Anti-Drone Upgrades*, Nov 2025
6. Indian Defence Research Wing — *BEL and Indian Army Air Defence sign IDDIS contract*
7. BEL — D4 Anti-Drone System product page
8. Wikipedia / India TV — *Bhargavastra counter-drone system* (2.5 km micro-munition, 6 km radar detection)

**Hardware specification**

9. Robin Radar Systems — ELVIRA and IRIS datasheets (5 km standard, 12 km long-range mode)
10. Echodyne — counter-drone MESA radar
11. Corvus Intelligence — *Drone detection with RF: how software-defined radio systems identify and track UAVs*
12. MDPI *Drones* 10(2):117 — *Wideband Monitoring System of Drone Emissions Based on SDR Technology*

**Asset and operating cost**

13. Eurasian Times / Military Watch — Su-30MKI unit cost (~$62M / ~₹590 Cr)
14. Defence.in — Rafale per-aircraft cost (~₹2,500 Cr)
15. Indian Defence News — Super-30 upgrade programme (₹63,000–66,829 Cr for 84 aircraft)

**Doctrine and incident record**

16. US Army, *Military Review* — *Advancing the U.S. Army's Counter-UAS Mission Command Systems*, May–June 2024
17. Centre for Land Warfare Studies (CLAWS) — drone threat assessment for India
18. MP-IDSA — *Counter Drone Systems: A Primer*, August 2025
19. News on Air — *BSF seizes 272 drones, over 367 kg heroin along Punjab border in 2025*
20. Press Information Bureau — Operation Sindoor

**Internal**

21. `01_JATAYU_Full_System_Design.md` — architecture, latency budget, deployment
22. `03_JATAYU_Reachability_and_SLAM_Analysis.md` — lidar cost/benefit, HJ tiers
23. `object detection details.md` — CPU inference timing that drives the GPU requirement

---

*Document 3 of 3. Companions: `01_JATAYU_Full_System_Design.md`, `02_JATAYU_PoC_and_Presentation_Plan.md`*

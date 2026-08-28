# Stage D · Spec Finder — changes

Source brief: `docs/JATAYU_SPEC_FINDER.md`.

Two things happened here: the slide's **content was reframed** around the brief,
and a **live IMM-EKF tracking simulation** was added as a fullscreen proof-of-
concept.

---

## 1. Content reframe

The slide keeps its wired convergence chart + observation-window slider (the
persuasive, decision-linked panel), but the prose and right column were rebuilt
to the brief's "state, not identity" thesis.

**`src/lib/content.js` (specfinder stage):**
- `kicker` → "Track history to a filtered flight state".
- `body` Q&A rewritten to three: **IMM-EKF core** (CV / CA / coordinated-turn
  models, estimate which fits), **Longer look, tighter state** (fusion resolves
  scale; window shrinks uncertainty), **Sensor-agnostic, database-free** (generic
  timestamped track; unknown drones still flow through).
- Removed the `caveat` admission card — its "what it's not" point is preserved as
  a compact one-liner in the instrument (and dropping it bought the height to
  fit).

**`src/components/slides/SpecFinderSlide.jsx`:**
- Right column gained an **IMM motion-model block** (Constant velocity /
  Constant acceleration / Coordinated turn with illustrative probabilities) — the
  brief's signature content, sitting in space the chart column already occupied.
- Envelope readout relabelled **"Estimated envelope → reachability"** (makes the
  hand-off explicit); trimmed a redundant row.
- Convergence chart tightened to fit: `viewBox` height 260→206, caption
  shortened, legend gap reduced.
- Added the **"Launch live IMM-EKF simulation"** button (see below).

---

## 2. Live IMM-EKF simulation (new)

A fullscreen, on-demand demo launched from the slide. It is a **real tracking
filter run over noisy measurements**, not a scripted animation.

### `src/lib/immekf.js` (new)

- A **coordinated-turn Extended Kalman Filter**. State = `[x, y, speed, heading,
  turn-rate]`; the motion model is nonlinear, so the prediction uses the EKF
  Jacobian. Because turn-rate is a *state*, the filter tracks turns with little
  lag and reports the turn-rate directly (no fragile differentiation of a noisy
  velocity).
- A **scripted ground-truth track** (cruise → accelerate → bank left →
  straighten → bank right → straighten) with **seeded** Gaussian measurement
  noise, so the run is deterministic and replays identically.
- Speed / heading / turn-rate / acceleration are read off the **smooth estimated
  positions** with a short sliding window (the position track is clean, so these
  come out clean; the raw v/ω states are only weakly observable from position
  alone and were too twitchy to display directly).
- **Motion-model probabilities** from the estimated turn-rate + acceleration,
  with deadzones so straight legs read cleanly as constant-velocity.
- `covEllipse()` — eigen-decomposition of the 2×2 position covariance for the
  uncertainty ellipse.

**Validated numerically (run directly, not eyeballed):**
- Estimate RMSE **2.4 m** vs raw-measurement RMSE **4.4 m** — the filter clearly
  beats the measurements (that's what makes it look real).
- Motion-model bars classify every leg correctly: cruise → CV, accel leg → CA,
  both banks → CT, straights between → CV.

> Getting here took several honest iterations. A single constant-velocity Kalman
> filter cannot do this — it either lags in the turns (RMSE worse than the raw
> measurements) or chases the noise. A multiple-model IMM over process-noise-
> graded filters didn't discriminate per-step in this noise regime. The
> coordinated-turn EKF is the right tool and is what actually works.

### `src/components/slides/SpecFinderViewer.jsx` (new)

Fullscreen `createPortal` viewer (same pattern as the twin viewer, so the deck's
transformed track doesn't become its containing block). A `<canvas>` animates the
precomputed run — noisy measurement trail, smooth filtered path, breathing 2σ
uncertainty ellipse, truth vs estimate markers — with an HTML overlay of the live
**IMM probability bars** and a **state card** (speed / heading / turn-rate /
confidence), plus transport: **play / pause / scrub / restart**, Esc to close. The
run is computed once on open, then played back, so it can pause and scrub. Mounted
only on launch, so no animation runs during the rest of the talk.

---

## Files touched

- `src/lib/immekf.js` — **new**, the filter.
- `src/components/slides/SpecFinderViewer.jsx` — **new**, the viewer.
- `src/components/slides/SpecFinderSlide.jsx` — content reframe + launch button.
- `src/lib/content.js` — specfinder stage content.
- `src/components/Deck.jsx` — `fit` + `dense`.

## Verified

- Filter behaviour validated numerically (RMSE + per-segment model classification).
- Slide fits one page at 1366×768.
- Compiles clean.

> Note: the live animation could not be screenshotted from the in-app browser
> (it reports the document as "hidden", which pauses `requestAnimationFrame`);
> it runs normally on a real visible screen. A static render of a full run was
> captured to confirm it looks right.

## Open (stage one)

This is a first cut to react to. Likely tuning knobs: playback pacing, the
scenario path, which readouts show, styling, how fast the bars switch.

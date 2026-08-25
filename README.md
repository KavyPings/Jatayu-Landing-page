# Jatayu landing page

A presentation companion for the SIH internal round. It runs beside the deck: one
panel per pipeline stage, driven by the arrow keys so a speaker can walk it without
looking at the mouse.

Content is drawn from `01_JATAYU_Full_System_Design.md` and
`02_JATAYU_PoC_and_Presentation_Plan.md`. Anything those documents do not fix is
rendered as a visible placeholder rather than an invented number.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
```

## Running it at the venue

Build once, then open the file. No server, no network, no npm on the night.

```bash
npm run build
```

Copy the whole `dist/` folder to the demo laptop and double-click `index.html`.
It has been checked from `file://` with all network requests blocked: it renders,
the fonts are the real ones, and the keyboard navigation works.

Getting that to hold took two things in `vite.config.js`, both commented there.
`base` is `./` so assets resolve relative to the file rather than the drive root,
and the bundle is emitted as a classic deferred script rather than a module,
because browsers refuse to execute `<script type="module">` over `file://` and
fail silently when they do. A default Vite build gives you a blank page with no
error in the console.

## Driving the carousel

| Input | Effect |
|---|---|
| Left and right arrows | Previous and next stage, anywhere on the page |
| Keys 1 to 6 | Jump straight to a stage |
| Home and End | First and last stage |
| Click the stage rail | Jump to a stage |
| The two arrow buttons | Previous and next |
| Drag or swipe the panel | Previous and next |

Arrows and Home and End are handed back to a range slider while one has focus, so
dragging a slider works normally. The number keys keep working throughout, which
matters when you have just let go of a slider mid-sentence.

## The three controls that carry the demo

The stages genuinely feed each other, so a control on one panel moves the numbers
on another. That is the argument, not decoration.

1. **Stage D, observation window.** Sets the measured envelope. Drag it down and
   `v_max`, `R_min`, confidence, the reachable sets on Stage E and the score on
   Stage G all move. Below about 2.8 s the confidence falls under the gate and
   Stage G refuses to recommend a tier at all. That refusal is the beat the PoC
   plan says wins the round.
2. **Stage A, link class.** Four positions. One bit of evidence, and the RF
   contribution to the threat score changes with it.
3. **Stage E, horizon and envelope.** Which named assets fall inside the set, and
   when. The flags are point-in-polygon containment against the computed
   boundary, so changing the turn radius changes the flags on its own.

The page opens on the state the demo script wants: a 6.1 s window, a frequency
hopping link, a t+30 s horizon. That gives score **1.61 +/- 0.18** at confidence
**0.83**, Tier 4, with the munitions store reachable at 17.5 s and accommodation
at 23.5 s. The confidence matches the worked `Recommendation` contract in the
design document exactly, because the estimator is calibrated to it. If a control
gets left somewhere odd mid-rehearsal, reload the page to get back here.

## What is actually computed

Nothing on this page is a drawn approximation of a result.

- **`src/lib/dubins.js`** builds the reachable set boundary in closed form from
  the bang-bang extremals of the Dubins model. The straight-ahead point lands at
  exactly `v * T`. The set is a crescent and genuinely non-convex, which is why
  there is no hull step: a convex hull would overstate the threat.
- **`src/lib/specfinder.js`** runs the estimator figure from a seeded simulation,
  calibrated so a 6.1 s window returns the `v_max_sigma` of 1.8 m/s that the
  `PerformanceEnvelope` contract in the design document reports.
- **`src/lib/scoring.js`** implements the Stage G weighted sum, calibrated against
  the worked `Recommendation` contract.
- **`src/lib/basemap.js`** is a deliberately notional station. Real base layouts
  are classified; this is not a reproduction of one.

The seeds are fixed on purpose. The page must draw the identical figure at
rehearsal and on the night.

## Placeholders to fill before the round

All of these render with a visible provisional marker, so nothing on screen reads
as a measurement it is not.

| Where | What |
|---|---|
| Stage C, two image frames | Your own capture, raw and after super-resolution. Drop them behind the slots in `DetectionSlide.jsx`; the detection overlay is already positioned. |
| Stage C, metrics list | mAP, small-object recall, the SR delta, latency, and the bird false-positive rate. `PLACEHOLDER.detectionMetrics` in `src/lib/content.js`. |
| Footer | Institution, problem statement ID, round. `PLACEHOLDER.team` in the same file. |

## Design

Off-black canvas, white type, one accent. The accent is Signal Red and it means
threat: an asset inside a reachable set, an irreversible tier, the dominant
evidence channel. It is never used for navigation state or for decoration, which
is why build status is carried by ink weight instead.

Tokens live in `src/index.css`. Chart colour follows two patterns only, both
validated against the surface: emphasis (one series in the accent, the rest
neutral) and a single-hue ordinal ramp for genuinely ordered segments. Every
figure ships a table view, so no value is reachable only by hovering.

## Structure

```
src/
  lib/
    content.js      every visible string and number, with sources
    basemap.js      the notional station and its asset registry
    dubins.js       reachable sets, containment, view fitting
    specfinder.js   the estimator simulation
    scoring.js      threat score, confidence gate, tiers
    charts.js       scales, path builders, validated colour
  components/
    Hero.jsx        HeroScope.jsx     the live scope
    Pipeline.jsx    the carousel and all shared stage state
    slides/         one component per stage
    ui/             shared primitives
```

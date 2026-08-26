# Jatayu

A full-screen presentation deck for the SIH internal round. Eleven slides on one
horizontal track over a continuous 3D world, driven by the arrow keys.

Content comes from `01_JATAYU_Full_System_Design.md` and
`02_JATAYU_PoC_and_Presentation_Plan.md`. The visual system comes from
`DESIGN.md`. Anything the documents do not fix renders as a visible placeholder
rather than an invented number.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
```

Press **Present** (top right) for real fullscreen.

## Running it at the venue

Build once, then open the file. No server, no network, no npm on the night.

```bash
npm run build
```

Copy the whole `dist/` folder to the demo laptop and double-click `index.html`.
Checked from `file://` with every network request blocked: it renders, the 3D
runs, the fonts are the real ones, and the keyboard works.

Two things in `vite.config.js` make that hold, both commented there. `base` is
`./` so assets resolve relative to the file rather than the drive root, and the
bundle ships as a classic deferred script rather than a module, because browsers
refuse `<script type="module">` over `file://` and fail silently when they do. A
default Vite build gives you a blank page with nothing in the console.

## Driving the deck

| Input | Effect |
|---|---|
| Left and right arrows | Previous and next slide |
| Space, PageUp, PageDown | Previous and next, so a presenter clicker works |
| Keys 1 to 9, then 0 | Jump straight to a slide |
| Home and End | First and last |
| Click the reel | Jump to any slide |
| Drag or swipe | Previous and next |

Up and down arrows are deliberately left alone so the stage panels, which hold
more than one screen of detail, still scroll. Arrows and Home and End are handed
back to a range slider while one has focus; the number keys keep working
throughout, which matters when you have just let go of a slider mid-sentence.

## The three controls that carry the demo

The stages feed each other, so a control on one slide moves the numbers on
another. That is the argument, not decoration.

1. **Stage D, observation window.** Sets the measured envelope. Drag it and
   `v_max`, `R_min`, confidence, the reachable set on Stage E and the score on
   Stage G all move. Below about 2.8 s confidence falls under the gate and Stage
   G refuses to recommend a tier at all.
2. **Stage A, link class.** Four positions. One bit of evidence, and the RF
   contribution to the threat score changes with it.
3. **Stage E, horizon and envelope.** Which named assets fall inside the set, and
   when. The flags are point-in-polygon containment against the computed
   boundary, so changing the turn radius changes the flags on its own.

The deck opens on the state the demo script wants: a 6.1 s window, a frequency
hopping link, a t+30 s horizon. That gives score **1.61 +/- 0.18** at confidence
**0.83**, Tier 4, with the munitions store reachable at 17.5 s and accommodation
at 23.5 s. Reload to get back here.

## What is actually computed

Nothing is a drawn approximation of a result.

- **`src/lib/dubins.js`** builds the reachable-set boundary in closed form from
  the bang-bang extremals of the Dubins model. The straight-ahead point lands at
  exactly `v * T`. The set stays non-convex; a hull would overstate the threat.
- **`src/lib/specfinder.js`** runs the estimator figure from a seeded simulation,
  calibrated so a 6.1 s window returns the `v_max_sigma` of 1.8 m/s the
  `PerformanceEnvelope` contract reports.
- **`src/lib/scoring.js`** implements the Stage G weighted sum, calibrated
  against the worked `Recommendation` contract.
- **`src/lib/basemap.js`** is a deliberately notional station. Real base layouts
  are classified; this is not a reproduction of one.

Seeds are fixed on purpose. The deck must draw the identical figure at rehearsal
and on the night.

## The 3D

`src/three/` is one continuous scene the camera flies through, not a set of
pictures swapped per slide. Every object is built from primitives in
`models.js`: the quadcopter, the fixed wing, the interceptor, the radar head,
the station extruded from the same asset registry the maths uses, and the
reachable set extruded from the same solver output the slides plot. Nothing is
downloaded, so it works offline.

Framing is solved, not hand-tuned. Each shot in `Backdrop.jsx` says where its
subject should sit on screen in normalised device coordinates, and the pan is
computed each frame from the real camera distance and viewport aspect. That is
what keeps white geometry out of white type at any window size: field slides
frame the subject upper-right because the headline owns the bottom-left, split
slides frame it upper-left because only that third is visible beside the panel.

Atmosphere is real fog in the render, not a CSS gradient. Distance genuinely
fades into the field colour.

## Placeholders to fill before the round

All render with a visible provisional marker.

| Where | What |
|---|---|
| Stage C, two image frames | Your capture, raw and after super-resolution. Drop them behind the slots in `DetectionSlide.jsx`; the detector overlay is already positioned. |
| Stage C, metrics list | mAP, small-object recall, the SR delta, latency, bird false-positive rate. `PLACEHOLDER.detectionMetrics` in `src/lib/content.js`. |
| Close slide | Institution, problem statement ID, round. `PLACEHOLDER.team`. |

## Design

Four colours, from `DESIGN.md`: Cloud `#ffffff`, Onyx `#000000`, Stratosphere
`#716e85`, Jetstream Blue `#001489`. Repetition is the point.

Jetstream is the only chromatic colour and it is outlined-only, never a filled
button, exactly as the doc requires. Every corner is 0px. Nothing casts a shadow.
Headlines are Inter Display at the brand's monumental setting, anchored to the
left edge and never centred. The atmospheric field carries the type; the Cloud
panel carries the instruments.

Chart colour follows two patterns, both validated against the Cloud surface:
emphasis (one series in Jetstream, the rest neutral) and a single-hue
Stratosphere ordinal ramp for ordered segments. Every figure ships a table view,
so no value is reachable only by hovering.

## Structure

```
src/
  lib/
    deck.js         the running order
    content.js      every visible string and number, with sources
    basemap.js      the notional station and its asset registry
    dubins.js       reachable sets, containment, view fitting
    specfinder.js   the estimator simulation
    scoring.js      threat score, confidence gate, tiers
    charts.js       scales, path builders, validated colour
  three/
    models.js       procedural drone, wing, interceptor, radar, station
    Backdrop.jsx    the scene, the shots, the solved framing
  components/
    Deck.jsx        the track, shared stage state, keyboard
    Chrome.jsx      mark, fullscreen, reel, progress
    Slides.jsx      slide bodies and the two layouts
    slides/         one instrument per stage
    ui/             shared primitives
```

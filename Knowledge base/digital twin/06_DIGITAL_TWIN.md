# Stage F · Digital twin — changes

An **interactive 3-D digital twin** was embedded as a fullscreen, on-demand demo,
engineered to run **with no network** (matching the deck's own "venue Wi-Fi will
be broken" constraint in `vite.config.js`).

## Approach (chosen deliberately)

A naive always-live iframe would (a) go blank offline — the twin HTML pulled
three.js and fonts from CDNs, and (b) run a second WebGL context behind the deck's
own 3-D backdrop for the whole talk. So instead: a **clean poster inline + a
"Launch interactive twin" button** that opens the real thing fullscreen, with
three.js **vendored locally**. Bulletproof on stage; the live scene only spins up
on demand.

## Offline twin bundle — `public/twin/`

Ships as static assets (copied verbatim into the build; served identically over
the dev server and the `file://` production build):
- `index.html` — the twin, patched: three.js `src` repointed from the CDN to
  `./three.min.js`, and the Google-Fonts `<link>`s removed (system-font
  fallback) so it needs zero network.
- `three.min.js` — three.js **r128** vendored locally (the version the twin
  targets).
- `poster.png` — a hero frame captured from the live twin (the whole base in 3-D).

## Slide — `src/components/slides/TwinSlide.jsx`

- Left column keeps the analytical plan (criticality + sensor ring); the plan was
  tightened to fit (`VIEW.h` 236→198, legend margins reduced).
- Right column's **YAML config snippet was replaced** with the interactive-twin
  **poster + "Launch interactive twin"** button.
- `TwinViewer` — a fullscreen `createPortal` overlay hosting the twin in an
  `<iframe>` (`{BASE_URL}twin/index.html`), Esc to close. **Mounted only on
  launch**, so the second WebGL context never runs during the rest of the talk.
  Portalled to `document.body` so the deck's transformed track doesn't trap the
  fixed overlay.

## Files touched

- `public/twin/index.html`, `public/twin/three.min.js`, `public/twin/poster.png`
  — **new** (app assets, part of the build — not internal docs).
- `src/components/slides/TwinSlide.jsx`
- `src/components/Deck.jsx` — `fit` + `dense`.

## Verified

- Offline: the twin loads three.js **r128 from the local file** (confirmed
  `THREE.REVISION` inside the iframe) and renders; no CDN needed.
- Launch → fullscreen overlay covers the viewport; Esc closes.
- `npm run build` succeeds; `dist/twin/` gets all three assets; the bundle bakes
  in **relative** paths (`./twin/index.html`, `./twin/poster.png`) → works
  double-clicked over `file://`, no server.
- Slide fits one page at 1366×768.

## Note

Two small editorial calls: the YAML config snippet was dropped to make room, and
the twin's Google-Fonts link was stripped for guaranteed offline render (it now
uses system mono/sans inside the viewer).

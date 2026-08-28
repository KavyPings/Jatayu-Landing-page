# Stage E · Reachability — changes

## What changed

**Layout / fit only — the live instrument is unchanged in behaviour.** The
reachability slide (live closed-form Dubins envelope + controls + containment
list) was clipping at 100 % zoom. It was opted into the shared `fit` mode and its
own instrument was tightened so it fits one page.

**`src/components/slides/ReachabilitySlide.jsx`:**
- SVG `viewBox` height `262`→`194`.
- Instrument grid gap `gap-9`→`gap-4`.
- Legend margin `mt-4`→`mt-3`; containment-result margin `mt-3.5`→`mt-2.5`.

**`src/components/Deck.jsx`:** `fit` + `dense` on the reachability slide.

## Key finding while tightening

The reachability instrument's height is driven by the **controls column**
(sliders + horizon buttons + containment list), **not** the SVG plot. Shrinking
the plot past the controls' height does nothing — the grid row stays as tall as
the controls. So the SVG reduction only helps up to that point; further height
has to come from the controls column or the padding/prose. Worth knowing if this
slide ever needs to be shorter again.

## Files touched

- `src/components/slides/ReachabilitySlide.jsx`
- `src/components/Deck.jsx`

## Verified

Fits one page at 1366×768 (0 overflow); scroll-safe below. All flags/geometry
still computed live and unchanged.

/**
 * The running order.
 *
 * The deck is one horizontal track. `id` also keys the camera shot in the 3D
 * backdrop, so the running order and the film move together: adding a slide
 * here without a matching shot leaves the camera where it was, which is a safe
 * failure rather than a black frame.
 */
export const SLIDES = [
  { id: 'title', reel: 'Jatayu', sub: 'Title', surface: 'field' },
  { id: 'gap', reel: 'The gap', sub: 'Incidents', surface: 'field' },
  { id: 'detection', reel: 'Object detection', sub: 'Stage C', surface: 'split', stage: 'C' },
  { id: 'specfinder', reel: 'Spec Finder', sub: 'Stage D', surface: 'split', stage: 'D' },
  { id: 'reachability', reel: 'Reachability', sub: 'Stage E', surface: 'split', stage: 'E' },
  { id: 'radio', reel: 'RF spectrum', sub: 'Stage A', surface: 'split', stage: 'A' },
  { id: 'twin', reel: 'Digital twin', sub: 'Stage F', surface: 'split', stage: 'F' },
  { id: 'decision', reel: 'Fusion, decision', sub: 'Stage G', surface: 'split', stage: 'G' },
  { id: 'economics', reel: 'Economics', sub: 'Exchange', surface: 'split' },
  { id: 'status', reel: 'Status', sub: 'Evidence', surface: 'field' },
  { id: 'close', reel: 'Jatayu', sub: 'Close', surface: 'field' },
];


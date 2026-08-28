import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LINK_CLASSES } from '../lib/content.js';
import { SLIDES } from '../lib/deck.js';
import { BASE_ASSETS, TRACK, probePoints } from '../lib/basemap.js';
import { firstReachableAll } from '../lib/dubins.js';
import { envelopeAt } from '../lib/specfinder.js';
import { score } from '../lib/scoring.js';
import Backdrop from '../three/Backdrop.jsx';
import { Progress, Reel, TopBar } from './Chrome.jsx';
import { CloseSlide, EconomicsSlide, GapSlide, SplitSlide, StageFooter, TitleSlide, STAGE_BY_ID } from './Slides.jsx';
import DetectionSlide from './slides/DetectionSlide.jsx';
import SpecFinderSlide from './slides/SpecFinderSlide.jsx';
import ReachabilitySlide from './slides/ReachabilitySlide.jsx';
import RadioSlide from './slides/RadioSlide.jsx';
import TwinSlide from './slides/TwinSlide.jsx';
import DecisionSlide from './slides/DecisionSlide.jsx';

/**
 * The deck.
 *
 * One horizontal track of full-viewport slides over a single continuous 3D
 * world. Nothing scrolls at the page level; the deck moves. Arrow keys drive
 * it, so a presenter never has to find the mouse.
 *
 * Every slide stays mounted. Switching mid-presentation must not trigger a
 * chart to compute for the first time, and the state the stages share has to
 * survive navigation, because the whole argument is that they feed each other.
 */

const HORIZONS = [10, 20, 30, 45];

export default function Deck() {
  const [index, setIndex] = useState(0);

  /* Stage D drives everything downstream. */
  const [windowS, setWindowS] = useState(6.1);
  const [horizon, setHorizon] = useState(30);
  /* Stage A: the mocked link class. */
  const [linkId, setLinkId] = useState('hopping');

  /* Stage D measures the envelope; Stage E propagates it. There is no hand
     override any more, so the chain is strictly one-directional. */
  const env = envelopeAt(windowS);
  const vMax = env.vUpper;
  const rMin = env.rMin;
  const link = LINK_CLASSES.find((l) => l.id === linkId);

  const handleWindow = useCallback((v) => setWindowS(v), []);

  const targets = useMemo(() => BASE_ASSETS.map((a) => ({ id: a.id, probes: probePoints(a.polygon) })), []);

  const assets = useMemo(() => {
    const params = { x: TRACK.x, y: TRACK.y, headingRad: TRACK.headingRad, vMax, rMin };
    const times = firstReachableAll(targets, params, { tMax: 60, dt: 0.5 });
    return BASE_ASSETS.map((a) => ({ ...a, firstReachableS: times[a.id] }));
  }, [targets, vMax, rMin]);

  const atRisk = useMemo(() => assets.filter((a) => a.firstReachableS != null && a.firstReachableS <= horizon), [assets, horizon]);

  const result = useMemo(
    () => score({ linkRisk: link.risk, atRisk, confidence: env.confidence, horizonS: horizon }),
    [link.risk, atRisk, env.confidence, horizon],
  );

  const go = useCallback((next) => {
    setIndex((i) => {
      const n = typeof next === 'function' ? next(i) : next;
      return Math.max(0, Math.min(SLIDES.length - 1, n));
    });
  }, []);

  /* ---- Keyboard ---------------------------------------------------------
     Arrows, space and page keys all advance, because a presenter clicker sends
     PageUp and PageDown and nothing else. The guard is per-key: a range slider
     keeps the arrows and Home and End while it has focus, but never the digits,
     so the number shortcuts stay live after a drag. */
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const el = document.activeElement;
      const tag = el?.tagName;
      const isRange = tag === 'INPUT' && el.type === 'range';
      const isTextEntry = (tag === 'INPUT' && !isRange) || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable;
      if (isTextEntry) return;

      // Left and right drive the deck. Up and down are left alone so a panel
      // that scrolls still scrolls, which is the only way the stage detail is
      // reachable from the keyboard.
      const forward = ['ArrowRight', 'PageDown', ' ', 'Spacebar'];
      const back = ['ArrowLeft', 'PageUp'];
      const usesArrows = isRange && ['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key);
      if (usesArrows) return;

      if (forward.includes(e.key)) {
        e.preventDefault();
        go((i) => i + 1);
      } else if (back.includes(e.key)) {
        e.preventDefault();
        go((i) => i - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        go(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        go(SLIDES.length - 1);
      } else if (/^[1-9]$/.test(e.key)) {
        const n = Number(e.key) - 1;
        if (n < SLIDES.length) {
          e.preventDefault();
          go(n);
        }
      } else if (e.key === '0') {
        e.preventDefault();
        go(9);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  /* ---- Pointer drag ----------------------------------------------------- */
  const drag = useRef(null);
  const onPointerDown = (e) => {
    if (e.target.closest('input, button, a, [role="button"], table')) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
    go((i) => i + (dx < 0 ? 1 : -1));
  };

  const stage = (id) => STAGE_BY_ID[id];

  const bodies = {
    title: <TitleSlide onAdvance={() => go(1)} />,
    gap: <GapSlide />,
    detection: (
      <SplitSlide stage={stage('detection')} footer={<StageFooter stage={stage('detection')} />}>
        <DetectionSlide />
      </SplitSlide>
    ),
    specfinder: (
      <SplitSlide note="A camera measures bearing, not speed. Radar supplies the range that resolves the scale." stage={stage('specfinder')} footer={<StageFooter stage={stage('specfinder')} />}>
        <SpecFinderSlide windowS={windowS} onWindowChange={handleWindow} />
      </SplitSlide>
    ),
    reachability: (
      <SplitSlide note="Hamilton-Jacobi, not Jacobian. The live tier is closed-form Dubins; the guaranteed 3D set needs a grid solver." stage={stage('reachability')} footer={<StageFooter stage={stage('reachability')} />}>
        <ReachabilitySlide
          vMax={vMax}
          rMin={rMin}
          horizon={horizon}
          horizons={HORIZONS}
          assets={assets}
          onHorizon={setHorizon}
        />
      </SplitSlide>
    ),
    radio: (
      <SplitSlide note="RF never confirms the drone. It attaches one attribute to a track physical sensing has already confirmed." stage={stage('radio')} footer={<StageFooter stage={stage('radio')} />}>
        <RadioSlide link={link} onLink={setLinkId} stage={stage('radio')} />
      </SplitSlide>
    ),
    twin: (
      <SplitSlide note="Notional layout. Real ones are built on-site by cleared personnel and never leave the station network." stage={stage('twin')} footer={<StageFooter stage={stage('twin')} />}>
        <TwinSlide />
      </SplitSlide>
    ),
    decision: (
      <SplitSlide note="Below the confidence gate the system refuses to recommend a tier at all." stage={stage('decision')} footer={<StageFooter stage={stage('decision')} />}>
        <DecisionSlide result={result} link={link} atRisk={atRisk} windowS={windowS} />
      </SplitSlide>
    ),
    economics: <EconomicsSlide />,
    close: <CloseSlide />,
  };

  return (
    <div id="deck" className="relative h-full w-full overflow-hidden" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
      <Backdrop slideId={SLIDES[index].id} />

      <div
        className="relative z-10 flex h-full transition-transform duration-[900ms] ease-deck"
        style={{ width: `${SLIDES.length * 100}%`, transform: `translate3d(-${(index * 100) / SLIDES.length}%, 0, 0)` }}
      >
        {SLIDES.map((s, i) => (
          <section
            key={s.id}
            data-current={i === index}
            aria-hidden={i !== index}
            inert={i !== index}
            aria-label={`${s.sub}, ${s.reel}`}
            className="h-[calc(100%-var(--reel-h))] min-w-0 shrink-0"
            style={{ width: `${100 / SLIDES.length}%` }}
          >
            {bodies[s.id]}
          </section>
        ))}
      </div>

      <Progress index={index} />
      <TopBar />
      <Reel index={index} onSelect={go} onPrev={() => go((i) => i - 1)} onNext={() => go((i) => i + 1)} />
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react';
import { FRAMING, LINK_CLASSES, STAGES } from '../lib/content.js';
import { BASE_ASSETS, TRACK, probePoints } from '../lib/basemap.js';
import { firstReachableAll } from '../lib/dubins.js';
import { envelopeAt } from '../lib/specfinder.js';
import { score } from '../lib/scoring.js';
import { Admission, Meta, Rule, Shell, StatusChip, TagRow } from './ui/Primitives.jsx';
import DetectionSlide from './slides/DetectionSlide.jsx';
import SpecFinderSlide from './slides/SpecFinderSlide.jsx';
import ReachabilitySlide from './slides/ReachabilitySlide.jsx';
import RadioSlide from './slides/RadioSlide.jsx';
import TwinSlide from './slides/TwinSlide.jsx';
import DecisionSlide from './slides/DecisionSlide.jsx';

/**
 * The pipeline carousel. This is the spine of the talk: one panel per stage,
 * driven by arrow keys so a presenter can walk it without looking at the mouse.
 *
 * Every panel stays mounted. Switching slides mid-presentation must not trigger
 * a chart to compute for the first time, and state carried between stages (the
 * observation window, the link class, the horizon) has to survive navigation.
 *
 * State lives here rather than in the slides because the stages genuinely feed
 * each other. Stage D sets the envelope Stage E propagates. Stage A sets the
 * link risk Stage G scores. Dragging a control on one panel moves the numbers
 * on another, which is the entire argument the demo is making.
 */

const HORIZONS = [10, 20, 30, 45];

export default function Pipeline() {
  const [index, setIndex] = useState(0);

  /* Stage D: the observation window drives everything downstream. */
  const [windowS, setWindowS] = useState(6.1);
  /* Stage E: null until the presenter overrides the measured envelope by hand. */
  const [override, setOverride] = useState(null);
  const [horizon, setHorizon] = useState(30);
  /* Stage A: the mocked link class. */
  const [linkId, setLinkId] = useState('hopping');

  const env = envelopeAt(windowS);
  const vMax = override?.vMax ?? env.vUpper;
  const rMin = override?.rMin ?? env.rMin;
  const link = LINK_CLASSES.find((l) => l.id === linkId);

  /* Changing the window re-measures the envelope, so a manual override is
     discarded. Stage D is upstream of Stage E, and the page should behave that
     way rather than silently keeping a stale hand-set radius. */
  const handleWindow = useCallback((v) => {
    setWindowS(v);
    setOverride(null);
  }, []);

  const targets = useMemo(() => BASE_ASSETS.map((a) => ({ id: a.id, probes: probePoints(a.polygon) })), []);

  const assets = useMemo(() => {
    const params = { x: TRACK.x, y: TRACK.y, headingRad: TRACK.headingRad, vMax, rMin };
    const times = firstReachableAll(targets, params, { tMax: 60, dt: 0.5 });
    return BASE_ASSETS.map((a) => ({ ...a, firstReachableS: times[a.id] }));
  }, [targets, vMax, rMin]);

  const atRisk = useMemo(
    () => assets.filter((a) => a.firstReachableS != null && a.firstReachableS <= horizon),
    [assets, horizon],
  );

  const result = useMemo(
    () => score({ linkRisk: link.risk, atRisk, confidence: env.confidence, horizonS: horizon }),
    [link.risk, atRisk, env.confidence, horizon],
  );

  const go = useCallback((next) => {
    setIndex((i) => {
      const n = typeof next === 'function' ? next(i) : next;
      return Math.max(0, Math.min(STAGES.length - 1, n));
    });
  }, []);

  /* ---- Keyboard -------------------------------------------------------
     Left and right arrows are captured for the whole document. They do not
     scroll a page vertically, so nothing is taken away, and a presenter can
     drive the deck without first clicking into it. Up, down, page keys and
     space all keep their normal behaviour.

     The guard is per-key rather than per-element. A range slider consumes the
     arrow keys and Home and End, so those are left alone while one has focus;
     it does not consume digits, so the number shortcuts keep working. Without
     that distinction a presenter who has just dragged a slider finds the
     shortcuts dead until they click somewhere else, which is exactly the sort
     of thing that goes wrong on stage. */
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const el = document.activeElement;
      const tag = el?.tagName;
      const isRange = tag === 'INPUT' && el.type === 'range';
      const isTextEntry = (tag === 'INPUT' && !isRange) || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable;

      if (isTextEntry) return;

      const arrowish = e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End';
      if (isRange && arrowish) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        go((i) => i + (e.key === 'ArrowRight' ? 1 : -1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        go(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        go(STAGES.length - 1);
      } else if (/^[1-9]$/.test(e.key)) {
        const n = Number(e.key) - 1;
        if (n < STAGES.length) {
          e.preventDefault();
          go(n);
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  /* ---- Pointer drag ---------------------------------------------------- */
  const drag = useRef(null);
  const onPointerDown = (e) => {
    if (e.target.closest('input, button, a, [role="button"], svg[role="img"]')) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy)) return;
    go((i) => i + (dx < 0 ? 1 : -1));
  };

  const stage = STAGES[index];

  const panels = [
    <DetectionSlide key="detection" stage={STAGES[0]} />,
    <SpecFinderSlide key="specfinder" windowS={windowS} onWindowChange={handleWindow} />,
    <ReachabilitySlide
      key="reachability"
      vMax={vMax}
      rMin={rMin}
      horizon={horizon}
      horizons={HORIZONS}
      assets={assets}
      onVMax={(v) => setOverride({ vMax: v, rMin })}
      onRMin={(r) => setOverride({ vMax, rMin: r })}
      onHorizon={setHorizon}
    />,
    <RadioSlide key="radio" link={link} onLink={setLinkId} stage={STAGES[3]} />,
    <TwinSlide key="twin" />,
    <DecisionSlide key="decision" result={result} link={link} atRisk={atRisk} windowS={windowS} />,
  ];

  return (
    <section id="pipeline" className="scroll-mt-[64px] border-t border-line py-20 lg:py-28">
      <Shell>
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-12">
          <h2
            className="font-sans font-normal leading-[1.04] tracking-[-0.03em] text-ink lg:col-span-5"
            style={{ fontSize: 'clamp(1.9rem, 4vw, 3.1rem)' }}
          >
            Seven stages.
            <br />
            <span className="text-ink-2">Four of them are ours.</span>
          </h2>
          <p className="max-w-[62ch] self-end text-[14.5px] leading-relaxed text-ink-2 lg:col-span-6 lg:col-start-7">{FRAMING}</p>
        </div>
      </Shell>

      {/* Stage rail. Doubles as navigation and as the map of where we are. */}
      <Shell className="mt-14">
        <Rule />
        <div className="no-scrollbar -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <ol className="flex min-w-max sm:grid sm:min-w-0 sm:grid-cols-6">
            {STAGES.map((s, i) => {
              const on = i === index;
              return (
                <li key={s.id} className={i === 0 ? '' : 'sm:border-l sm:border-line'}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={on ? 'step' : undefined}
                    className={`group flex h-full w-[168px] flex-col items-start gap-1.5 px-4 py-4 text-left transition-colors duration-300 sm:w-full ${
                      on ? 'text-ink' : 'text-ink-3 hover:text-ink-2'
                    }`}
                  >
                    <span className={`font-mono text-[10.5px] uppercase tracking-[0.2em] ${on ? 'text-signal' : ''}`}>
                      Stage {s.stage}
                    </span>
                    <span className="text-[13px] leading-tight">{s.name}</span>
                  </button>
                  <div className={`h-px w-full transition-colors duration-300 ${on ? 'bg-signal' : 'bg-transparent'}`} />
                </li>
              );
            })}
          </ol>
        </div>
        <Rule />
      </Shell>

      {/* The viewport. */}
      <Shell className="mt-12">
        <div
          className="overflow-hidden"
          role="group"
          aria-roledescription="carousel"
          aria-label="Pipeline stages"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          <div
            className="grid transition-transform duration-[650ms] ease-page"
            style={{
              gridTemplateColumns: `repeat(${STAGES.length}, 100%)`,
              transform: `translate3d(-${index * 100}%, 0, 0)`,
            }}
          >
            {STAGES.map((s, i) => (
              <div
                key={s.id}
                role="tabpanel"
                aria-label={`Stage ${s.stage}, ${s.name}`}
                aria-hidden={i !== index}
                inert={i !== index}
                className={`min-w-0 transition-opacity duration-500 ease-page ${i === index ? 'opacity-100' : 'opacity-0'}`}
              >
                <header className="flex flex-col items-start justify-between gap-x-8 gap-y-5 sm:flex-row">
                  <div className="min-w-0">
                    <h3
                      className="font-sans font-normal leading-[1.05] tracking-[-0.03em] text-ink"
                      style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)' }}
                    >
                      {s.name}
                    </h3>
                    <p className="mt-2.5 max-w-[52ch] font-display text-[20px] font-light italic leading-[1.25] text-ink-2">{s.kicker}</p>
                  </div>
                  <div className="shrink-0 sm:text-right">
                    <StatusChip status={s.status} />
                    <p className="mt-2 max-w-[32ch] text-[12px] leading-snug text-ink-3">{s.statusNote}</p>
                  </div>
                </header>

                <div className="mt-10">{panels[i]}</div>

                <Rule className="mt-12" />

                {/* Supporting prose. A different layout family from the graphic
                    above it, so the panel does not read as one uniform block. */}
                <div className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
                  {s.body.map((b) => (
                    <div key={b.q}>
                      <h4 className="text-[13px] font-medium tracking-tight text-ink">{b.q}</h4>
                      <p className="mt-2 max-w-[46ch] text-[13.5px] leading-relaxed text-ink-2">{b.a}</p>
                    </div>
                  ))}
                </div>

                {(s.caveat || s.correction || s.security) && (
                  <div className="mt-9 grid gap-8 md:grid-cols-2">
                    {s.correction ? <Admission kind="correction" title={s.correction.title} text={s.correction.text} /> : null}
                    {s.caveat ? <Admission title={s.caveat.title} text={s.caveat.text} /> : null}
                    {s.security ? <Admission title={s.security.title} text={s.security.text} /> : null}
                  </div>
                )}

                {s.tiers ? (
                  <div className="mt-9">
                    <Meta>Solver tiers</Meta>
                    <div className="mt-3 grid gap-6 md:grid-cols-3">
                      {s.tiers.map((t) => (
                        <div key={t.id} className="border-t border-line-strong pt-3">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="font-mono text-[12px] text-ink">{t.id}</span>
                            <span className="tnum font-mono text-[11.5px] text-ink-3">{t.compute}</span>
                          </div>
                          <p className="mt-2 text-[13px] leading-snug text-ink-2">{t.method}</p>
                          <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-3">{t.when}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="mt-9">
                  <TagRow items={s.tech} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Shell>

      {/* Controls, under the panel where a presenter's hand already is. */}
      <Shell className="mt-12">
        <Rule />
        <div className="flex items-center justify-between gap-6 pt-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go((i) => i - 1)}
              disabled={index === 0}
              aria-label="Previous stage"
              className="flex h-11 w-11 items-center justify-center border border-line text-ink transition-colors duration-300 hover:border-line-strong disabled:cursor-not-allowed disabled:text-ink-3 disabled:hover:border-line"
            >
              <ArrowLeft size={16} weight="light" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go((i) => i + 1)}
              disabled={index === STAGES.length - 1}
              aria-label="Next stage"
              className="flex h-11 w-11 items-center justify-center border border-line text-ink transition-colors duration-300 hover:border-line-strong disabled:cursor-not-allowed disabled:text-ink-3 disabled:hover:border-line"
            >
              <ArrowRight size={16} weight="light" aria-hidden="true" />
            </button>
            <p className="ml-3 hidden font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-3 sm:block">
              Arrow keys, or 1 to {STAGES.length}
            </p>
          </div>

          <p aria-live="polite" aria-label="Current stage" className="tnum font-mono text-[12px] text-ink-2">
            <span className="text-ink">{String(index + 1).padStart(2, '0')}</span>
            <span className="text-ink-3"> / {String(STAGES.length).padStart(2, '0')}</span>
            <span className="ml-3 hidden text-ink-3 md:inline">Stage {stage.stage}</span>
          </p>
        </div>
      </Shell>
    </section>
  );
}

import { ArrowRight } from '@phosphor-icons/react';
import { COST, FRAMING, HERO, INCIDENTS, LATENCY_CHECK, PLACEHOLDER, STAGES } from '../lib/content.js';
import { ACCENT, NEUTRAL, RAMP_4, linear } from '../lib/charts.js';
import { Figure, Inset, Meta, Panel, Rule, StatusChip, TagRow } from './ui/Primitives.jsx';
import { useBoxSize } from '../hooks/useBoxSize.js';

/**
 * Slide bodies.
 *
 * Two layouts only, per the layout grammar in DESIGN.md: a full-bleed
 * atmospheric field where the type is the whole composition, and a split where
 * the headline stays on the field and a Cloud panel carries the instrument.
 * Nothing is centred; headlines anchor to the left edge.
 */

/* Display scale. The doc asks for 156px and means it, but a deck has to hold
   the line on a laptop as well as a projector, so the clamp tops out at the
   brand size and comes down proportionally rather than switching to a
   different, smaller idea. */
const DISPLAY = 'clamp(2.9rem, 8.2vw, 9.75rem)';
const DISPLAY_SM = 'clamp(2rem, 4.2vw, 3.9rem)';
/* Split slides give the headline a third of the width, so it takes a step down
   from the field setting to stay inside two lines. */
const DISPLAY_SPLIT = 'clamp(1.75rem, 2.9vw, 2.9rem)';

export function FieldSlide({ children, className = '' }) {
  return <div className={`flex h-full w-full flex-col justify-end pb-20 pt-28 sm:pt-32 overflow-y-auto ${className}`}>{children}</div>;
}

/**
 * Headline on the field, instrument on a Cloud panel beside it.
 *
 * The panel is a flex column that fills the slide and never scrolls. Slides
 * hand it content sized to fit the shortest projector we care about, and the
 * content distributes itself into whatever height it is given: an instrument
 * marked `flex-1` grows on a tall screen instead of leaving a gap under it, and
 * compresses on a short one instead of pushing a scrollbar.
 *
 * That is why every figure on a split slide is height-responsive. A fixed-height
 * chart in a variable-height box can only ever be wrong at one end: it clips at
 * 1366x768 or floats in dead space at 1080p. Both were happening here.
 *
 * `note` is one short line of the stage's own caveat, kept on the field beside
 * the headline rather than inside the panel, so the instrument stays uncrowded.
 */
export function SplitSlide({ stage, kicker, children, footer, note }) {
  return (
    <div className="grid h-full w-full grid-cols-1 items-stretch lg:grid-cols-12">
      <div className="flex min-h-0 flex-col justify-end overflow-hidden px-6 pb-8 pt-24 sm:px-10 lg:col-span-4 lg:px-[40px]">
        {stage ? (
          <p className="rise label mb-4 font-medium text-cloud/85 shadow-subheading">
            Stage {stage.stage}
            <span className="mx-2 text-cloud/40">/</span>
            {stage.status === 'working' ? 'Working today' : stage.status === 'mocked' ? 'Mocked input' : 'Built to depth'}
          </p>
        ) : null}
        <h2 className="rise display text-cloud shadow-heading drop-shadow-lg" style={{ fontSize: DISPLAY_SPLIT }}>
          {stage ? stage.name : kicker}
        </h2>
        {stage ? (
          <p className="rise mt-4 max-w-[34ch] text-[16px] font-medium leading-[1.3] tracking-[-0.01em] text-cloud shadow-subheading drop-shadow-md">
            {stage.kicker}
          </p>
        ) : null}
        {note ? <p className="rise mt-4 max-w-[36ch] text-[12.5px] leading-snug text-cloud/75">{note}</p> : null}
        {footer ? <div className="rise mt-6">{footer}</div> : null}
      </div>

      <Panel className="panel-pad flex min-h-0 flex-col overflow-hidden px-6 py-6 sm:px-10 lg:col-span-8 lg:px-12 lg:py-12">
        <div className="rise mx-auto flex min-h-0 w-full max-w-[1180px] flex-1 flex-col">{children}</div>
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ title */

export function TitleSlide({ onAdvance }) {
  return (
    <FieldSlide>
      <Inset>
        <p className="rise label mb-8 text-cloud/90 font-semibold tracking-widest drop-shadow-sm">Simulation phase</p>

        <h1 className="rise display text-cloud drop-shadow-md" style={{ fontSize: DISPLAY, letterSpacing: '-0.03em' }}>
          {HERO.wordmark}
        </h1>

        <div className="mt-9 grid gap-8 lg:grid-cols-12">
          <p className="rise max-w-[40ch] text-[19px] font-semibold leading-[1.3] tracking-[-0.01em] text-cloud drop-shadow-sm lg:col-span-5">
            {HERO.headlineTop} {HERO.headlineBottom}
          </p>
          <div className="rise lg:col-span-5 lg:col-start-7">
            <p className="max-w-[46ch] text-[16px] leading-[1.4] text-cloud/95 drop-shadow-sm">{HERO.sub}</p>
            <button type="button" onClick={onAdvance} className="ghost-cloud group mt-7 inline-flex items-center gap-4 px-5 py-3.5">
              <span className="text-[14px] font-medium tracking-[-0.01em]">Walk the pipeline</span>
              <ArrowRight size={15} weight="light" aria-hidden="true" className="transition-transform duration-500 ease-deck group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </Inset>
    </FieldSlide>
  );
}

/* -------------------------------------------------------------------- gap */

export function GapSlide() {
  return (
    <FieldSlide>
      <Inset>
        <h2 className="rise display max-w-[13ch] text-cloud drop-shadow-md" style={{ fontSize: DISPLAY_SM }}>
          Not one was a detection failure.
        </h2>

        <ol className="rise mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 xl:grid-cols-4">
          {INCIDENTS.map((inc) => (
            <li key={inc.place} className="rounded-none p-4 border border-cloud/30 bg-transparent">
              <Rule tone="cloud" />
              <p className="tnum mt-4 font-mono text-[12px] tracking-[0.08em] text-peach font-medium">{inc.year}</p>
              <h3 className="mt-1.5 text-[20px] font-semibold leading-tight tracking-[-0.01em] text-cloud">{inc.place}</h3>
              <p className="mt-3 max-w-[34ch] text-[13.5px] leading-relaxed text-cloud/90">{inc.failure}</p>
            </li>
          ))}
        </ol>
      </Inset>
    </FieldSlide>
  );
}

/* --------------------------------------------------------------- economics */

/**
 * The cost case, from `Knowledge base/cost analysis/`.
 *
 * Four moves, in the order a procurement reader needs them:
 *   1. what the installation costs, and how little of it is Jatayu
 *   2. where the saving actually comes from, by channel and by scenario
 *   3. how long the layer takes to pay for itself, including a stress floor
 *   4. the break-even test, stated as a number of avoided engagements
 *
 * Every figure is an output of that folder's model rather than an assertion,
 * and the assumption doing the most work is swept rather than hidden.
 */

const CR = (v, d = 2) => `${v.toFixed(d)} Cr`;

/** Horizontal cost stack. One bar per capital line, Jatayu's share picked out. */
function CostStack() {
  const max = Math.max(...COST.stack.map((r) => r.cr));
  return (
    <Figure
      title={`Where the ${CR(COST.station)} goes`}
      caption="One station: detect, decide, soft-kill. Only the accented lines are Jatayu; the rest is hardware the force buys regardless."
    >
      <div className="flex flex-col gap-[5px]">
        {COST.stack.map((r) => {
          const mine = r.group === 'jatayu';
          return (
            <div key={r.label} className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-2">
              <span className={`truncate text-right text-[11px] leading-tight ${mine ? 'font-semibold text-jetstream' : 'text-ink-2'}`}>
                {r.label}
              </span>
              <div className="relative h-[15px]">
                <div
                  className="absolute inset-y-0 left-0"
                  style={{ width: `${(r.cr / max) * 74}%`, background: mine ? ACCENT : NEUTRAL, opacity: mine ? 1 : 0.55 }}
                />
                <span
                  className={`tnum absolute top-1/2 -translate-y-1/2 whitespace-nowrap pl-2 font-mono text-[10.5px] ${
                    mine ? 'font-semibold text-jetstream' : 'text-ink-3'
                  }`}
                  style={{ left: `${(r.cr / max) * 74}%` }}
                >
                  {CR(r.cr)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Figure>
  );
}

/**
 * Cumulative net benefit against time, one line per scenario.
 *
 * Drawn as a plot rather than a table of payback months because the shape is
 * the argument: every line crosses zero, and the shallowest one still crosses
 * inside five years.
 */
const PB_W = 420;
const PB_PAD = { l: 32, r: 8, t: 8, b: 20 };
const PB_YEARS = 5;
const PB_YMAX = 30;

function PaybackChart() {
  const [plotRef, plotBox] = useBoxSize({ w: 420, h: 150 });
  const PB_H = Math.max(120, Math.round((PB_W * plotBox.h) / plotBox.w));
  const lines = [...COST.scenarios].reverse().map((sc, i) => ({
    label: sc.label,
    annual: sc.total,
    color: sc.reference ? ACCENT : RAMP_4[i + 1],
    emphasis: Boolean(sc.reference),
  }));
  lines.push({ label: COST.stressFloor.label, annual: COST.stressFloor.total, color: RAMP_4[3], emphasis: false });

  const cap = COST.marginal.total;
  const opx = COST.marginal.opexPerYear;
  const sx = linear(0, PB_YEARS, PB_PAD.l, PB_W - PB_PAD.r);
  const sy = linear(-3, PB_YMAX, PB_H - PB_PAD.b, PB_PAD.t);
  const at = (annual, t) => -cap + (annual - opx) * t;
  const crossing = (annual) => cap / (annual - opx);

  return (
    <Figure
      title={`Payback on the ${CR(COST.marginal.total)} retrofit`}
      caption={`Against ${CR(cap)} capital and ${CR(opx)} a year to run. Every scenario crosses zero, including the stress floor.`}
    >
      <svg
        viewBox={`0 0 ${PB_W} ${PB_H}`}
        ref={plotRef}
        className="w-full"
        role="img"
        aria-label="Payback curves. The base scenario crosses break-even at 1.4 months and the stress floor at 4.8 years."
      >
        {[0, 10, 20, 30].map((v) => (
          <g key={v}>
            <line x1={PB_PAD.l} y1={sy(v)} x2={PB_W - PB_PAD.r} y2={sy(v)} stroke="currentColor" className="text-onyx/10" strokeWidth="1" />
            <text x={PB_PAD.l - 5} y={sy(v) + 3} textAnchor="end" className="tnum fill-ink-3 font-mono" style={{ fontSize: 8 }}>
              {v}
            </text>
          </g>
        ))}
        {[0, 1, 2, 3, 4, 5].map((t) => (
          <text key={t} x={sx(t)} y={PB_H - 7} textAnchor="middle" className="tnum fill-ink-3 font-mono" style={{ fontSize: 8 }}>
            {t}
          </text>
        ))}
        <text x={PB_PAD.l + 2} y={PB_PAD.t + 1} className="fill-ink-3 font-mono" style={{ fontSize: 7 }}>
          ₹Cr
        </text>
        <text x={(PB_PAD.l + PB_W - PB_PAD.r) / 2} y={PB_H - 0.5} textAnchor="middle" className="fill-ink-3 font-mono" style={{ fontSize: 7.5 }}>
          years after commissioning
        </text>

        {/* Break-even. Where each curve crosses it is the whole point. */}
        <line x1={PB_PAD.l} y1={sy(0)} x2={PB_W - PB_PAD.r} y2={sy(0)} className="stroke-onyx/45" strokeWidth="1.2" />

        {lines.map((l) => {
          const end = at(l.annual, PB_YEARS);
          const capped = end > PB_YMAX;
          const tEnd = capped ? (PB_YMAX + cap) / (l.annual - opx) : PB_YEARS;
          const cross = crossing(l.annual);
          return (
            <g key={l.label}>
              <line
                x1={sx(0)}
                y1={sy(at(l.annual, 0))}
                x2={sx(tEnd)}
                y2={sy(capped ? PB_YMAX : end)}
                stroke={l.color}
                strokeWidth={l.emphasis ? 2.4 : 1.6}
                strokeLinecap="round"
              />
              {cross <= PB_YEARS ? <circle cx={sx(cross)} cy={sy(0)} r="3.4" fill="#ffffff" stroke={l.color} strokeWidth="2" /> : null}
            </g>
          );
        })}
      </svg>

      <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
        {lines.map((l) => {
          const months = crossing(l.annual) * 12;
          return (
            <li key={l.label} className="flex items-center gap-2">
              <span aria-hidden="true" className="block h-[3px] w-4 shrink-0" style={{ background: l.color }} />
              <span className={`min-w-0 truncate text-[10.5px] ${l.emphasis ? 'font-semibold text-onyx' : 'text-ink-2'}`}>{l.label}</span>
              <span className="tnum ml-auto shrink-0 font-mono text-[10px] text-ink-3">
                {months < 12 ? `${months.toFixed(1)} mo` : `${(months / 12).toFixed(1)} yr`}
              </span>
            </li>
          );
        })}
      </ul>
    </Figure>
  );
}

/** Where the saving comes from: four channels, stacked, across three scenarios. */
function SavingsChannels() {
  const max = Math.max(...COST.scenarios.map((sc) => sc.total));
  return (
    <Figure
      title="Where the saving comes from"
      caption="Four channels, modelled separately so any one can be discounted. Right-sizing is the mechanism."
    >
      <div className="flex flex-col gap-3">
        {COST.scenarios.map((sc) => (
          <div key={sc.id}>
            <div className="flex items-baseline justify-between gap-3">
              <span className={`text-[11.5px] ${sc.reference ? 'font-semibold text-onyx' : 'text-ink-2'}`}>
                {sc.label}
                <span className="ml-2 font-mono text-[10px] text-ink-3">{sc.tracks} tracks/yr</span>
              </span>
              <span className={`tnum font-mono text-[12px] ${sc.reference ? 'font-semibold text-jetstream' : 'text-ink-2'}`}>
                {CR(sc.total)}/yr
              </span>
            </div>
            <div className="mt-1 flex h-4 w-full gap-[2px]">
              {COST.channels.map((ch, i) => (
                <div
                  key={ch.key}
                  className="h-full"
                  style={{ width: `${(sc[ch.key] / max) * 100}%`, background: i === 0 ? ACCENT : RAMP_4[i] }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
        {COST.channels.map((ch, i) => (
          <li key={ch.key} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="block h-2.5 w-2.5 shrink-0" style={{ background: i === 0 ? ACCENT : RAMP_4[i] }} />
            <span className="text-[10.5px] text-ink-2">{ch.label}</span>
          </li>
        ))}
      </ul>
    </Figure>
  );
}

/** The assumption doing the most work, swept end to end, in one line. */
function HardKillSweep() {
  return (
    <div>
      <Meta className="text-ink-3">If the hard-kill cost assumption is wrong</Meta>
      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        {COST.hardKillSweep.map((h) => (
          <span key={h.label} className="flex items-baseline gap-1.5">
            <span className={`tnum font-mono text-[12.5px] font-semibold ${h.base ? 'text-jetstream' : 'text-onyx'}`}>
              {h.paybackMonths} mo
            </span>
            <span className="text-[10px] text-ink-3">{h.label}</span>
          </span>
        ))}
      </div>
      <p className="mt-1 text-[10.5px] leading-snug text-ink-3">Survives the whole range, ₹5 L to ₹1.2 Cr.</p>
    </div>
  );
}

export function EconomicsSlide() {
  const { marginal, breakEven, programme } = COST;
  const keyFigures = [
    { v: `${marginal.pctOfStation}%`, l: 'of the installation is Jatayu', accent: true },
    { v: `${COST.scenarios[1].paybackMonths} mo`, l: 'payback, base scenario' },
    { v: `${breakEven.hardKillsPerYear}`, l: 'avoided hard-kills clears year one' },
    { v: `${programme.returnMultiple}x`, l: 'ten-year return, 30 stations' },
  ];

  return (
    <SplitSlide
      fit
      kicker={`${CR(marginal.total)} of a ${CR(COST.station)} station`}
      footer={
        <p className="max-w-[34ch] text-[13.5px] font-medium leading-relaxed text-cloud">
          You are not paying for detection. You are paying to stop wasting the effectors you already bought.
        </p>
      }
    >
      {/* The four numbers a procurement reader is actually looking for. */}
      <div className="grid shrink-0 grid-cols-2 gap-x-6 gap-y-2 border-b border-onyx/15 pb-2.5 lg:grid-cols-4">
        {keyFigures.map((k) => (
          <div key={k.l}>
            <p className={`tnum display text-[23px] leading-none ${k.accent ? 'text-jetstream' : 'text-onyx'}`}>{k.v}</p>
            <p className="mt-1 max-w-[22ch] text-[10.5px] leading-snug text-ink-3">{k.l}</p>
          </div>
        ))}
      </div>

      <div className="mt-2.5 grid min-h-0 flex-1 content-center gap-x-8 gap-y-6 lg:grid-cols-2 lg:grid-rows-[auto_auto]">
        <CostStack />
        <PaybackChart />
        <SavingsChannels />

        <div className="flex flex-col justify-between gap-3">
          <HardKillSweep />

          <div className="border-l-[1.5px] border-jetstream pl-3">
            <p className="label mb-1.5 text-jetstream">The break-even test</p>
            <p className="max-w-[50ch] text-[11.5px] leading-snug text-ink-2">
              {CR(marginal.total)} to install, {CR(marginal.opexPerYear)} a year to run, so it must save {CR(breakEven.firstYearCost)} in
              year one. That is {breakEven.hardKillsPerYear} avoided hard-kills, or under one against a VSHORAD missile.
            </p>
          </div>

          <div>
            <Meta className="text-ink-3">Programme, {programme.stations} stations</Meta>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-5 gap-y-1">
              {[
                [CR(programme.total), 'total programme'],
                [`₹${programme.tenYearSaving.toLocaleString()} Cr`, 'ten-year fleet saving'],
                [`₹${COST.validation.band[0]} to ₹${COST.validation.band[1]} Cr`, 'independent market band'],
              ].map(([v, l]) => (
                <span key={l} className="flex items-baseline gap-1.5">
                  <span className="tnum font-mono text-[12.5px] font-semibold text-onyx">{v}</span>
                  <span className="text-[10px] text-ink-3">{l}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SplitSlide>
  );
}

/* ------------------------------------------------------------------- close */

export function CloseSlide() {
  const { institution, problemId, round } = PLACEHOLDER.team;
  return (
    <FieldSlide>
      <Inset>
        <p className="rise max-w-[62ch] text-[18px] leading-[1.35] text-cloud font-medium">{FRAMING}</p>

        <h2 className="rise display mt-8 text-cloud" style={{ fontSize: DISPLAY, letterSpacing: '-0.03em' }}>
          {HERO.wordmark}
        </h2>

        <div className="rise mt-8 grid gap-x-12 gap-y-8 border-t border-cloud/25 pt-6 lg:grid-cols-12">
          <p className="max-w-[42ch] text-[13.5px] leading-relaxed text-cloud/80 lg:col-span-5">
            Named for the sentinel eagle of the Ramayana, whose decisive contribution was the intelligence he delivered to the person who had to act.
          </p>
          <div className="lg:col-span-3 lg:col-start-7">
            <p className="label text-cloud/55">Submission</p>
            <ul className="mt-3 space-y-1.5 text-[13px] text-cloud/90">
              <li>{round}</li>
              <li className="font-mono text-cloud/70">{institution}</li>
              <li className="font-mono text-cloud/70">{problemId}</li>
            </ul>
          </div>
          <div className="lg:col-span-3 lg:col-start-10">
            <p className="label text-cloud/55">Operational Principles</p>
            <ul className="mt-3 space-y-1.5 text-[13px] leading-relaxed text-cloud/90">
              <li>• Human-in-the-loop decision mandate.</li>
              <li>• Air-gapped secure station deployment.</li>
            </ul>
          </div>
        </div>
      </Inset>
    </FieldSlide>
  );
}

/* --------------------------------------------------- stage slide furniture */

export function StageFooter({ stage }) {
  return (
    <div className="space-y-6">
      <StatusChip status={stage.status} tone="cloud" />
      <TagRow items={stage.tech} tone="cloud" />
    </div>
  );
}

export const STAGE_BY_ID = Object.fromEntries(STAGES.map((s) => [s.id, s]));

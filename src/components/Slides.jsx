import { ArrowRight } from '@phosphor-icons/react';
import { COSTS, FRAMING, HERO, INCIDENTS, LATENCY_CHECK, PLACEHOLDER, PROOF, STAGES, TRIAGE } from '../lib/content.js';
import { ACCENT, NEUTRAL, fmtINR, log10 } from '../lib/charts.js';
import { Admission, DataTable, Figure, Inset, Meta, Panel, Rule, StatusChip, TagRow } from './ui/Primitives.jsx';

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
 * `fit` guards the panel against clipping. The default panel centres its
 * content and hides the overflow, which reads cleanly only while everything
 * fits — but the fit depends on the viewport height, and Windows display
 * scaling makes the effective height smaller than the pixel count suggests, so
 * a panel that clears at 80% zoom loses its top and bottom edges at 100%. With
 * `fit`, the panel scrolls its overflow instead of hiding it (auto margins keep
 * it centred while it fits, without the flex `justify-center` bug that makes the
 * top unreachable once it doesn't) and reclaims the excess top padding the
 * default keeps over the top bar. Nothing is ever cut, at any zoom or scale.
 */
export function SplitSlide({ stage, kicker, children, footer, fit = false }) {
  const panelClass = fit
    ? 'min-h-0 overflow-y-auto flex flex-col px-6 py-6 sm:px-10 sm:pt-16 lg:col-span-8 lg:px-12 lg:pb-4 lg:pt-16'
    : 'min-h-0 overflow-hidden flex flex-col justify-center px-6 py-6 sm:px-10 sm:pt-24 lg:col-span-8 lg:px-12 lg:pb-12 lg:pt-28';
  return (
    <div className="grid h-full w-full grid-cols-1 items-stretch lg:grid-cols-12">
      <div className="flex min-h-0 flex-col justify-end overflow-y-auto px-6 pb-8 pt-24 sm:px-10 lg:col-span-4 lg:px-[40px]">
        {stage ? (
          <p className="rise label mb-5 text-cloud/85 font-medium shadow-subheading">
            Stage {stage.stage}
            <span className="mx-2 text-cloud/40">/</span>
            {stage.status === 'working' ? 'Working today' : stage.status === 'mocked' ? 'Mocked input' : 'Built to depth'}
          </p>
        ) : null}
        <h2 className="rise display text-cloud shadow-heading drop-shadow-lg" style={{ fontSize: DISPLAY_SPLIT }}>
          {stage ? stage.name : kicker}
        </h2>
        {stage ? <p className="rise mt-5 max-w-[34ch] text-[17px] font-medium leading-[1.3] tracking-[-0.01em] text-cloud shadow-subheading drop-shadow-md">{stage.kicker}</p> : null}
        {footer ? <div className="rise mt-7">{footer}</div> : null}
      </div>

      <Panel className={panelClass}>
        <div className={`rise mx-auto w-full max-w-[1180px]${fit ? ' my-auto' : ''}`}>{children}</div>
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

const LO = 1e3;
const HI = 1e9;
const TICKS = [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9];

export function EconomicsSlide() {
  const pct = log10(LO, HI, 0, 100);

  return (
    <SplitSlide
      fit
      kicker="₹5,000 Soft-Kill vs ₹35 Cr Missile"
      footer={
        <p className="max-w-[34ch] text-[13.5px] font-medium leading-relaxed text-cloud">
          Don't waste crore-class interceptors on sub-lakh commercial threats.
        </p>
      }
    >
      <Figure
        title="Engagement Cost Spectrum (INR Log Scale)"
        caption="A single misallocated missile pays for the complete Jatayu decision engine multiple times over."
        table={
          <DataTable
            columns={['Option', 'Cost, INR', 'Side']}
            rows={COSTS.map((c) => [c.label, fmtINR(c.inr), c.side === 'threat' ? 'Threat' : 'Defender'])}
          />
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,15rem)_1fr]">
          {COSTS.map((c) => {
            const top = c.inr >= 1e8;
            return (
              <div key={c.label} className="contents">
                <div className="flex flex-col justify-center py-1 sm:items-end sm:pr-6 sm:text-right">
                  <span className={`text-[13.5px] leading-snug ${top ? 'text-onyx' : 'text-ink-2'}`}>{c.label}</span>
                  <span className="mt-0.5 font-mono text-[11px] leading-snug text-ink-3">{c.sub}</span>
                </div>
                <div className="relative flex items-center py-1">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                    {TICKS.map((t) => (
                      <span key={t} className="absolute inset-y-0 w-px bg-onyx/12" style={{ left: `${pct(t)}%` }} />
                    ))}
                  </div>
                  <div className="relative h-[18px] w-full">
                    <div
                      className="absolute inset-y-0 left-0"
                      style={{ width: `max(${pct(c.inr)}%, 3px)`, background: top ? ACCENT : NEUTRAL, opacity: top ? 1 : 0.7 }}
                    />
                    <span
                      className={`tnum absolute top-1/2 -translate-y-1/2 whitespace-nowrap pl-2.5 font-mono text-[12px] ${
                        top ? 'text-jetstream' : 'text-ink-2'
                      }`}
                      style={{ left: `max(${pct(c.inr)}%, 3px)` }}
                    >
                      {fmtINR(c.inr)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="hidden sm:block" />
          <div className="relative mt-1 h-9">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-onyx/25" />
            {TICKS.map((t, i) => (
              <span
                key={t}
                className={`tnum absolute top-2 whitespace-nowrap font-mono text-[11px] text-ink-3 ${
                  i === 0 ? '' : i === TICKS.length - 1 ? '-translate-x-full' : '-translate-x-1/2'
                }`}
                style={{ left: `${pct(t)}%` }}
              >
                {fmtINR(t)}
              </span>
            ))}
            <span className="absolute left-0 top-6 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-3">
              Indian rupees, log scale
            </span>
          </div>
        </div>
      </Figure>

      <div className="mt-3 border-t border-onyx/25 pt-2">
        <div className="grid gap-x-10 gap-y-3 md:grid-cols-3">
          {TRIAGE.map((t, i) => (
            <div key={t.label}>
              <p className="max-w-[32ch] text-[12.5px] leading-snug text-ink-2">{t.label}</p>
              <p className={`tnum mt-1.5 font-sans font-bold [text-shadow:none] ${i === 0 ? 'text-ink-3' : 'text-onyx'}`} style={{ fontSize: 'clamp(1.7rem, 3vw, 2.5rem)' }}>
                {t.crore} Cr
              </p>
            </div>
          ))}
          <div>
            <p className="max-w-[32ch] text-[12.5px] leading-snug text-ink-2">Annual saving from correct triage alone</p>
            <p className="tnum mt-1.5 font-sans font-bold [text-shadow:none] text-jetstream" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.5rem)' }}>
              {(TRIAGE[0].crore - TRIAGE[1].crore).toFixed(0)} Cr
            </p>
          </div>
        </div>

        <div className="mt-3 grid gap-6 border-t border-onyx/15 pt-3 md:grid-cols-2">
          {LATENCY_CHECK.cases.map((c) => (
            <div key={c.label}>
              <p className="text-[12.5px] leading-snug text-ink-2">{c.label}</p>
              <p className="tnum mt-1 font-sans font-bold [text-shadow:none] text-onyx" style={{ fontSize: 'clamp(1.4rem, 2.4vw, 2rem)' }}>
                {c.margin}
              </p>
              <p className="mt-1 max-w-[42ch] text-[12px] leading-relaxed text-ink-3">
                {c.flight} seconds of flight time against a {LATENCY_CHECK.budgetLo} to {LATENCY_CHECK.budgetHi} second budget.
              </p>
            </div>
          ))}
        </div>
      </div>
    </SplitSlide>
  );
}

/* ------------------------------------------------------------------ status */

export function StatusSlide() {
  return (
    <FieldSlide>
      <Inset>
        <h2 className="rise display max-w-full sm:max-w-[28ch] text-cloud shadow-heading drop-shadow-xl leading-tight pt-1" style={{ fontSize: DISPLAY_SM }}>
          What runs. And what we assert.
        </h2>

        <div className="rise mt-10 grid gap-x-8 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-none bg-transparent p-6 border border-cloud/30">
            <Rule tone="cloud" />
            <div className="mt-4 flex items-baseline justify-between gap-6">
              <h3 className="text-[19px] font-semibold tracking-[-0.01em] text-cloud shadow-heading">Built and demonstrated</h3>
              <span className="tnum font-mono text-[12px] text-peach font-semibold">4 of 7</span>
            </div>
            <ul className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {PROOF.built.map((it) => (
                <li key={it.stage}>
                  <div className="flex items-baseline gap-3">
                    <span className="label text-peach font-bold shadow-subheading">Stage {it.stage}</span>
                    <span className="text-[15px] font-medium leading-tight text-cloud shadow-subheading">{it.name}</span>
                  </div>
                  <p className="mt-1.5 max-w-[38ch] text-[12.5px] leading-relaxed text-cloud/90">{it.backing}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 rounded-none bg-transparent p-6 border border-cloud/35">
            <Rule tone="cloud" />
            <div className="mt-4 flex items-baseline justify-between gap-6">
              <h3 className="text-[19px] font-semibold tracking-[-0.01em] text-cloud shadow-heading">Mocked or assumed</h3>
              <span className="tnum font-mono text-[12px] text-peach font-semibold">3 of 7</span>
            </div>
            <ul className="mt-6 space-y-5">
              {PROOF.asserted.map((it) => (
                <li key={it.stage} className="border-b border-cloud/15 pb-4 last:border-b-0">
                  <div className="flex items-baseline gap-3">
                    <span className="label text-peach font-bold shadow-subheading">Stage {it.stage}</span>
                    <span className="text-[15px] font-medium leading-tight text-cloud shadow-subheading">{it.name}</span>
                  </div>
                  <p className="mt-1.5 max-w-[44ch] text-[12.5px] leading-relaxed text-cloud/95">{it.backing}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="rise mt-8 max-w-[76ch] border-l-2 border-cloud/60 pl-4 text-[13.5px] leading-relaxed text-cloud/85 font-mono">
          Scoring weights are calibrated via engineering judgment. Every system recommendation includes human-in-the-loop override logging for continuous model refinement.
        </p>
      </Inset>
    </FieldSlide>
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
            Named for the sentinel eagle of the Ramayana — whose decisive contribution was intelligence delivered to the operator empowered to act.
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

export function StageProse({ stage, dense = false }) {
  return (
    <>
      <div className={`grid gap-x-10 border-t border-onyx/15 md:grid-cols-2 xl:grid-cols-3 ${dense ? 'mt-3 gap-y-3 pt-3' : 'mt-12 gap-y-8 pt-8'}`}>
        {stage.body.map((b) => (
          <div key={b.q}>
            <h4 className="text-[13px] font-semibold tracking-[-0.01em] text-onyx">{b.q}</h4>
            <p className={`max-w-[46ch] text-[13.5px] leading-relaxed text-ink-2 ${dense ? 'mt-1.5' : 'mt-2'}`}>{b.a}</p>
          </div>
        ))}
      </div>

      {stage.caveat || stage.correction || stage.security ? (
        <div className={`grid gap-8 md:grid-cols-2 ${dense ? 'mt-4' : 'mt-9'}`}>
          {stage.correction ? <Admission title={stage.correction.title} text={stage.correction.text} /> : null}
          {stage.caveat ? <Admission title={stage.caveat.title} text={stage.caveat.text} /> : null}
          {stage.security ? <Admission title={stage.security.title} text={stage.security.text} /> : null}
        </div>
      ) : null}

      {stage.tiers ? (
        <div className={dense ? 'mt-6' : 'mt-9'}>
          <Meta className="text-ink-3">Solver tiers</Meta>
          <div className="mt-3 grid gap-6 md:grid-cols-3">
            {stage.tiers.map((t) => (
              <div key={t.id} className="border-t border-onyx/25 pt-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-[12px] text-onyx">{t.id}</span>
                  <span className="tnum font-mono text-[11.5px] text-ink-3">{t.compute}</span>
                </div>
                <p className="mt-2 text-[13px] leading-snug text-ink-2">{t.method}</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-3">{t.when}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}

export const STAGE_BY_ID = Object.fromEntries(STAGES.map((s) => [s.id, s]));

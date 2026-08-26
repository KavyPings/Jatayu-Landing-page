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
  return <div className={`flex h-full w-full flex-col justify-end pb-10 pt-24 ${className}`}>{children}</div>;
}

/** Headline on the field, instrument on a Cloud panel beside it. */
export function SplitSlide({ stage, kicker, children, footer }) {
  return (
    <div className="grid h-full w-full grid-cols-1 items-stretch lg:grid-cols-12">
      <div className="flex min-h-0 flex-col justify-end overflow-y-auto px-6 pb-8 pt-24 sm:px-10 lg:col-span-4 lg:px-[40px]">
        {stage ? (
          <p className="rise label mb-5 text-cloud/65">
            Stage {stage.stage}
            <span className="mx-2 text-cloud/35">/</span>
            {stage.status === 'working' ? 'Working today' : stage.status === 'mocked' ? 'Mocked input' : 'Built to depth'}
          </p>
        ) : null}
        <h2 className="rise display text-cloud" style={{ fontSize: DISPLAY_SPLIT }}>
          {stage ? stage.name : kicker}
        </h2>
        {stage ? <p className="rise mt-5 max-w-[34ch] text-[17px] leading-[1.3] tracking-[-0.01em] text-cloud/80">{stage.kicker}</p> : null}
        {footer ? <div className="rise mt-7">{footer}</div> : null}
      </div>

      <Panel className="min-h-0 overflow-y-auto px-6 py-8 sm:px-10 lg:col-span-8 lg:px-12 lg:pb-16 lg:pt-24">
        <div className="rise mx-auto max-w-[1180px]">{children}</div>
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ title */

export function TitleSlide({ onAdvance }) {
  return (
    <FieldSlide>
      <Inset>
        <p className="rise label mb-8 text-cloud/70">Simulation phase</p>

        <h1 className="rise display text-cloud" style={{ fontSize: DISPLAY, letterSpacing: '-0.03em' }}>
          {HERO.wordmark}
        </h1>

        <div className="mt-9 grid gap-8 lg:grid-cols-12">
          <p className="rise max-w-[40ch] text-[19px] leading-[1.3] tracking-[-0.01em] text-cloud lg:col-span-5">
            {HERO.headlineTop} {HERO.headlineBottom}
          </p>
          <div className="rise lg:col-span-5 lg:col-start-7">
            <p className="max-w-[46ch] text-[16px] leading-[1.4] text-cloud/75">{HERO.sub}</p>
            <button type="button" onClick={onAdvance} className="ghost-cloud group mt-7 inline-flex items-center gap-4 px-5 py-3.5">
              <span className="text-[14px] tracking-[-0.01em]">Walk the pipeline</span>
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
        <h2 className="rise display max-w-[13ch] text-cloud" style={{ fontSize: DISPLAY_SM }}>
          Not one was a detection failure.
        </h2>

        <ol className="rise mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 xl:grid-cols-4">
          {INCIDENTS.map((inc) => (
            <li key={inc.place}>
              <Rule tone="cloud" />
              <p className="tnum mt-4 font-mono text-[12px] tracking-[0.08em] text-cloud/65">{inc.year}</p>
              <h3 className="mt-1.5 text-[20px] leading-tight tracking-[-0.01em] text-cloud">{inc.place}</h3>
              <p className="mt-3 max-w-[34ch] text-[13.5px] leading-relaxed text-cloud/75">{inc.failure}</p>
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
      kicker="Five thousand rupees. Or thirty five crore."
      footer={
        <p className="max-w-[34ch] text-[13.5px] leading-relaxed text-cloud/75">
          You are not paying for detection. You are paying to not waste the effectors you already bought.
        </p>
      }
    >
      <Figure
        title="What each option costs, on a log scale"
        caption="Two of these are the threat, not the answer to it. A single crore-class interceptor fired at a 1.7 lakh quadcopter that a 5,000 rupee jam would have stopped pays for the decision layer several times over."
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
                <div className="flex flex-col justify-center py-2 sm:items-end sm:pr-6 sm:text-right">
                  <span className={`text-[13.5px] leading-snug ${top ? 'text-onyx' : 'text-ink-2'}`}>{c.label}</span>
                  <span className="mt-0.5 font-mono text-[11px] leading-snug text-ink-3">{c.sub}</span>
                </div>
                <div className="relative flex items-center py-2">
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

      <div className="mt-12 border-t border-onyx/25 pt-8">
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-3">
          {TRIAGE.map((t, i) => (
            <div key={t.label}>
              <p className="max-w-[32ch] text-[13px] leading-snug text-ink-2">{t.label}</p>
              <p className={`tnum mt-3 display ${i === 0 ? 'text-ink-3' : 'text-onyx'}`} style={{ fontSize: 'clamp(1.9rem, 3.4vw, 2.9rem)' }}>
                {t.crore} Cr
              </p>
            </div>
          ))}
          <div>
            <p className="max-w-[32ch] text-[13px] leading-snug text-ink-2">Annual saving from correct triage alone</p>
            <p className="tnum mt-3 display text-jetstream" style={{ fontSize: 'clamp(1.9rem, 3.4vw, 2.9rem)' }}>
              {(TRIAGE[0].crore - TRIAGE[1].crore).toFixed(0)} Cr
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-8 border-t border-onyx/15 pt-8 md:grid-cols-2">
          {LATENCY_CHECK.cases.map((c) => (
            <div key={c.label}>
              <p className="text-[13px] leading-snug text-ink-2">{c.label}</p>
              <p className="tnum mt-2 display text-onyx" style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.3rem)' }}>
                {c.margin}
              </p>
              <p className="mt-2 max-w-[42ch] text-[12.5px] leading-relaxed text-ink-3">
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
        <h2 className="rise display max-w-[16ch] text-cloud" style={{ fontSize: DISPLAY_SM }}>
          What runs. And what we assert.
        </h2>

        <div className="rise mt-11 grid gap-x-12 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Rule tone="cloud" />
            <div className="mt-4 flex items-baseline justify-between gap-6">
              <h3 className="text-[19px] tracking-[-0.01em] text-cloud">Built and demonstrated</h3>
              <span className="tnum font-mono text-[12px] text-cloud/60">4 of 7</span>
            </div>
            <ul className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2">
              {PROOF.built.map((it) => (
                <li key={it.stage}>
                  <div className="flex items-baseline gap-3">
                    <span className="label text-cloud/60">Stage {it.stage}</span>
                    <span className="text-[15px] leading-tight text-cloud">{it.name}</span>
                  </div>
                  <p className="mt-1.5 max-w-[38ch] text-[12.5px] leading-relaxed text-cloud/70">{it.backing}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <Rule tone="cloud" />
            <div className="mt-4 flex items-baseline justify-between gap-6">
              <h3 className="text-[19px] tracking-[-0.01em] text-cloud/80">Mocked or assumed</h3>
              <span className="tnum font-mono text-[12px] text-cloud/60">3 of 7</span>
            </div>
            <ul className="mt-6 space-y-6">
              {PROOF.asserted.map((it) => (
                <li key={it.stage}>
                  <div className="flex items-baseline gap-3">
                    <span className="label text-cloud/50">Stage {it.stage}</span>
                    <span className="text-[15px] leading-tight text-cloud/90">{it.name}</span>
                  </div>
                  <p className="mt-1.5 max-w-[44ch] text-[12.5px] leading-relaxed text-cloud/65">{it.backing}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="rise mt-10 max-w-[76ch] border-l border-cloud/50 pl-5 text-[13.5px] leading-relaxed text-cloud/80">
          The one risk we declare up front is the scoring weights. Until the system has run against real sensor noise at a real station
          they are set by engineering judgement, not tuned against data. Every call carries a human override, logged, and used as
          training signal for later tuning.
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
        <p className="rise max-w-[62ch] text-[17px] leading-[1.35] text-cloud/85">{FRAMING}</p>

        <h2 className="rise display mt-12 text-cloud" style={{ fontSize: DISPLAY, letterSpacing: '-0.03em' }}>
          {HERO.wordmark}
        </h2>

        <div className="rise mt-10 grid gap-x-12 gap-y-8 border-t border-cloud/25 pt-8 lg:grid-cols-12">
          <p className="max-w-[42ch] text-[13.5px] leading-relaxed text-cloud/75 lg:col-span-5">
            Named for the sentinel eagle of the Ramayana, whose decisive contribution was not the fight he lost but the intelligence he
            delivered to the person who had to act.
          </p>
          <div className="lg:col-span-3 lg:col-start-7">
            <p className="label text-cloud/55">Submission</p>
            <ul className="mt-3 space-y-2 text-[13px] text-cloud/85">
              <li>{round}</li>
              <li className="font-mono text-cloud/60">{institution}</li>
              <li className="font-mono text-cloud/60">{problemId}</li>
            </ul>
          </div>
          <div className="lg:col-span-3 lg:col-start-10">
            <p className="label text-cloud/55">Standing constraints</p>
            <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-cloud/85">
              <li>Jatayu recommends. Every engagement passes through a human.</li>
              <li>Every station shown is notional. Real layouts are classified.</li>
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

export function StageProse({ stage }) {
  return (
    <>
      <div className="mt-12 grid gap-x-10 gap-y-8 border-t border-onyx/15 pt-8 md:grid-cols-2 xl:grid-cols-3">
        {stage.body.map((b) => (
          <div key={b.q}>
            <h4 className="text-[13px] font-semibold tracking-[-0.01em] text-onyx">{b.q}</h4>
            <p className="mt-2 max-w-[46ch] text-[13.5px] leading-relaxed text-ink-2">{b.a}</p>
          </div>
        ))}
      </div>

      {stage.caveat || stage.correction || stage.security ? (
        <div className="mt-9 grid gap-8 md:grid-cols-2">
          {stage.correction ? <Admission title={stage.correction.title} text={stage.correction.text} /> : null}
          {stage.caveat ? <Admission title={stage.caveat.title} text={stage.caveat.text} /> : null}
          {stage.security ? <Admission title={stage.security.title} text={stage.security.text} /> : null}
        </div>
      ) : null}

      {stage.tiers ? (
        <div className="mt-9">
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

import { ArrowDown, ArrowRight } from '@phosphor-icons/react';
import { Meta } from './Primitives.jsx';

/**
 * The pipeline flowchart, shared across stages.
 *
 * Lifted from the pattern the object-detection panel established: small
 * outlined nodes carrying an icon, a label and a one-line qualifier, joined by
 * hairline arrows. The accent marks the path the stage actually owns, so a
 * reader can see at a glance which part of the chain is this slide's subject.
 *
 * Nodes are laid out in a plain flex row that wraps, rather than a fixed grid,
 * because every stage has a different number of steps and a grid would need a
 * bespoke column template per slide.
 */

export function FlowArrow({ dir = 'right' }) {
  const Icon = dir === 'down' ? ArrowDown : ArrowRight;
  return (
    <div className="flex shrink-0 items-center justify-center px-0.5" aria-hidden="true">
      <Icon size={12} weight="light" className="text-onyx/30" />
    </div>
  );
}

export function FlowNode({ icon: Icon, label, sub, accent = false, muted = false }) {
  const tone = accent
    ? 'border-jetstream bg-jetstream/8'
    : muted
      ? 'border-onyx/12 bg-cloud-2'
      : 'border-onyx/20 bg-cloud-2';
  const ink = accent ? 'text-jetstream' : muted ? 'text-ink-3' : 'text-onyx';
  return (
    <div className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 border px-2 py-1.5 text-center ${tone}`}>
      {Icon ? <Icon size={15} weight="light" className={ink} aria-hidden="true" /> : null}
      <span className={`font-mono text-[9.5px] font-semibold leading-tight ${ink}`}>{label}</span>
      {sub ? <span className="font-mono text-[8.5px] leading-tight text-ink-3">{sub}</span> : null}
    </div>
  );
}

/**
 * A single-line chain. `steps` is an array of node props; the arrows are
 * inserted between them so callers never hand-place a connector.
 */
export function Flow({ title, steps, note }) {
  return (
    <div>
      {title ? <Meta className="text-ink-3">{title}</Meta> : null}
      <div className={`flex items-stretch ${title ? 'mt-2' : ''}`}>
        {steps.map((step, i) => (
          <div key={step.label} className="contents">
            {i > 0 ? <FlowArrow /> : null}
            <FlowNode {...step} />
          </div>
        ))}
      </div>
      {note ? <p className="mt-1.5 text-[10.5px] leading-snug text-ink-3">{note}</p> : null}
    </div>
  );
}

/**
 * A branch that drops out of the chain: the two outcomes a gate can produce.
 * Used where a stage does not simply pass work along, such as the confidence
 * gate refusing to recommend anything at all.
 */
export function FlowBranch({ label, left, right }) {
  return (
    <div className="flex flex-col items-center">
      <span className="h-2 w-px bg-jetstream/50" aria-hidden="true" />
      <ArrowDown size={12} weight="light" className="text-jetstream" aria-hidden="true" />
      {label ? (
        <span className="whitespace-nowrap font-mono text-[8px] uppercase leading-tight tracking-[0.06em] text-jetstream">{label}</span>
      ) : null}
      <div className="mt-1 flex w-full gap-2">
        <FlowNode {...left} />
        <FlowNode {...right} />
      </div>
    </div>
  );
}

import { useId, useState } from 'react';
import { STATUS } from '../../lib/content.js';

/**
 * Shared surfaces and marks.
 *
 * DESIGN.md is flat and full-bleed: no cards, no shadows, no radius. The one
 * structural move is the Cloud panel, a white field laid on the atmospheric
 * surface. That is a surface level from the doc, not a card, so it carries no
 * elevation and no rounded corner.
 */

/** Content inset. 40px from the viewport edge, per the layout grammar. */
export function Inset({ children, className = '' }) {
  return <div className={`w-full px-6 sm:px-10 lg:px-[40px] ${className}`}>{children}</div>;
}

/** Cloud Canvas. Surface level 1, laid on the atmospheric field. */
export function Panel({ children, className = '' }) {
  return <div className={`bg-cloud text-onyx ${className}`}>{children}</div>;
}

export function Rule({ className = '', tone = 'onyx' }) {
  const bg = tone === 'cloud' ? 'bg-cloud/35' : 'bg-onyx/15';
  return <div aria-hidden="true" className={`h-px w-full ${bg} ${className}`} />;
}

/** Small tracked mono label. Structural, used for data rather than decoration. */
export function Meta({ children, className = '' }) {
  return <span className={`label ${className}`}>{children}</span>;
}

/**
 * Build status, from the honest status board in Doc 2. Rendered by ink weight
 * rather than colour: the system has one chromatic accent and spending it on
 * project management would leave nothing for the engineering.
 */
export function StatusChip({ status, tone = 'onyx', className = '' }) {
  const s = STATUS[status];
  const onCloud = tone === 'onyx';
  const border = onCloud ? 'border-onyx/25' : 'border-cloud/45';
  const ink = onCloud
    ? ['text-onyx', 'text-onyx', 'text-ink-2', 'text-ink-3'][s.rank]
    : ['text-cloud', 'text-cloud', 'text-cloud/80', 'text-cloud/65'][s.rank];
  const fill = onCloud
    ? ['bg-onyx', 'bg-ink-2', 'bg-ink-3', 'bg-transparent'][s.rank]
    : ['bg-cloud', 'bg-cloud/70', 'bg-cloud/45', 'bg-transparent'][s.rank];
  return (
    <span className={`inline-flex items-center gap-2 border ${border} px-2.5 py-1.5 ${className}`}>
      <span aria-hidden="true" className={`block h-1.5 w-1.5 border ${border} ${fill}`} />
      <span className={`label ${ink}`}>{s.label}</span>
    </span>
  );
}

export function TagRow({ items, label = 'Built with', tone = 'onyx' }) {
  const onCloud = tone === 'onyx';
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Meta className={`shrink-0 ${onCloud ? 'text-ink-3' : 'text-cloud/60'}`}>{label}</Meta>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((t) => (
          <li
            key={t}
            className={`border px-2.5 py-1.5 font-mono text-[11px] leading-none ${
              onCloud ? 'border-onyx/15 text-ink-2' : 'border-cloud/30 text-cloud/85'
            }`}
          >
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * A callout carrying something the project admits rather than claims. These are
 * load-bearing: Doc 2 argues that stating your own limits before being asked is
 * worth more than the demo itself.
 */
export function Admission({ title, text, tone = 'onyx' }) {
  const onCloud = tone === 'onyx';
  return (
    <aside className={`border-l pl-4 sm:pl-5 ${onCloud ? 'border-jetstream' : 'border-cloud/50'}`}>
      <p className={`label mb-2 ${onCloud ? 'text-jetstream' : 'text-cloud/75'}`}>{title}</p>
      <p className={`max-w-[64ch] text-[13.5px] leading-relaxed ${onCloud ? 'text-ink-2' : 'text-cloud/85'}`}>{text}</p>
    </aside>
  );
}

/**
 * Chart frame. Every figure gets a title, a caption saying what the reader is
 * looking at, and a table view so no value is reachable only by hovering.
 */
export function Figure({ title, caption, children, table, provisional = false }) {
  const [showTable, setShowTable] = useState(false);
  const id = useId();

  return (
    <figure className="w-full">
      <figcaption className="mb-3 mt-4 sm:mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h4 className="text-[14px] font-semibold tracking-[-0.01em] text-onyx">
            {title}
            {provisional ? <span className="ml-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-3">simulated</span> : null}
          </h4>
          {caption ? <p className="mt-1 max-w-[64ch] text-[12.5px] leading-relaxed text-ink-3">{caption}</p> : null}
        </div>
        {table ? (
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            aria-expanded={showTable}
            aria-controls={`${id}-table`}
            className="ghost label shrink-0 px-2.5 py-1.5"
          >
            {showTable ? 'Chart' : 'Table'}
          </button>
        ) : null}
      </figcaption>

      {showTable && table ? (
        <div id={`${id}-table`} className="overflow-x-auto">
          {table}
        </div>
      ) : (
        children
      )}
    </figure>
  );
}

export function DataTable({ columns, rows }) {
  return (
    <table className="w-full border-collapse text-left font-mono text-[12px]">
      <thead>
        <tr className="border-b border-onyx/25">
          {columns.map((c) => (
            <th key={c} scope="col" className="px-3 py-2 font-normal uppercase tracking-[0.14em] text-ink-3">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-b border-onyx/10 last:border-0">
            {r.map((cell, j) => (
              <td key={j} className={`px-3 py-2 align-top ${j === 0 ? 'text-onyx' : 'tnum text-ink-2'}`}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Legend key. Identity rides a mark beside the text, never the text itself. */
export function LegendKey({ color, children }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="16" height="8" aria-hidden="true" className="shrink-0 overflow-visible">
        <line x1="0" y1="4" x2="16" y2="4" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="text-[12px] text-ink-2">{children}</span>
    </span>
  );
}

/**
 * Image slot the team fills with their own capture. An obvious empty frame
 * rather than a stock photograph: a random sky picture on a detection slide
 * would be worse than an honest gap.
 */
export function ImageSlot({ caption, hint, overlay = null, aspect = '10 / 7' }) {
  return (
    <div className="w-full">
      <div className="relative w-full overflow-hidden border-[1.5px] border-jetstream bg-cloud-2" style={{ aspectRatio: aspect }}>
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full text-onyx/12" preserveAspectRatio="none">
          <line x1="0" y1="0" x2="100%" y2="100%" stroke="currentColor" strokeWidth="1" />
          <line x1="100%" y1="0" x2="0" y2="100%" stroke="currentColor" strokeWidth="1" />
        </svg>
        {overlay}
        <p className="absolute bottom-0 left-0 right-0 bg-cloud/90 px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-3">
          {hint}
        </p>
      </div>
      <p className="mt-2 text-[12.5px] leading-snug text-ink-2">{caption}</p>
    </div>
  );
}

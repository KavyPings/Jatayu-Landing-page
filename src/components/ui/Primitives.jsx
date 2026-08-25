import { useId, useState } from 'react';
import { STATUS } from '../../lib/content.js';

/** Page container. One width for the whole document. */
export function Shell({ children, className = '' }) {
  return <div className={`mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-14 ${className}`}>{children}</div>;
}

/** The only structural chrome in the system. */
export function Rule({ className = '', strong = false }) {
  return <div aria-hidden="true" className={`h-px w-full ${strong ? 'bg-line-strong' : 'bg-line'} ${className}`} />;
}

/** Small tracked mono label. Used for data, not as a decorative eyebrow. */
export function Meta({ children, className = '' }) {
  return <span className={`label text-ink-3 ${className}`}>{children}</span>;
}

/**
 * Build status, from the honest status board. Encoded by ink weight rather
 * than colour: the accent on this page means threat, and reusing it for
 * project management would be a lie in the visual language.
 */
export function StatusChip({ status, className = '' }) {
  const s = STATUS[status];
  const ink = ['text-ink', 'text-ink', 'text-ink-2', 'text-ink-3'][s.rank];
  const fill = ['bg-ink', 'bg-ink-2', 'bg-ink-3', 'bg-transparent'][s.rank];
  return (
    <span className={`inline-flex items-center gap-2 border border-line px-2.5 py-1.5 ${className}`}>
      <span aria-hidden="true" className={`block h-1.5 w-1.5 border border-ink-3 ${fill}`} />
      <span className={`label ${ink}`}>{s.label}</span>
    </span>
  );
}

/** Technology tag. Flat, zero radius, hairline. */
export function Tag({ children }) {
  return <li className="border border-line px-2.5 py-1.5 font-mono text-[11px] leading-none text-ink-2">{children}</li>;
}

export function TagRow({ items, label = 'Built with' }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Meta className="shrink-0">{label}</Meta>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </ul>
    </div>
  );
}

/**
 * A callout that carries something the project is admitting rather than
 * claiming. These are load-bearing: Doc 2 makes the case that stating your own
 * limits before you are asked is worth more than the demo.
 */
export function Admission({ title, text, kind = 'caveat' }) {
  return (
    <aside className="border-l border-line-strong pl-4 sm:pl-5">
      <p className="label mb-2 text-ink-2">{title}</p>
      <p className="max-w-[68ch] text-[13.5px] leading-relaxed text-ink-2">{text}</p>
      <span className="sr-only">{kind === 'correction' ? 'Self-identified design correction.' : 'Stated limitation.'}</span>
    </aside>
  );
}

/**
 * Chart frame. Every figure gets a title, a caption that says what the reader
 * is looking at, and a table view so no value is reachable only by hovering or
 * only by reading a colour.
 */
export function Figure({ title, caption, children, table, provisional = false }) {
  const [showTable, setShowTable] = useState(false);
  const id = useId();

  return (
    <figure className="w-full">
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h4 className="text-[14px] font-medium tracking-tight text-ink">
            {title}
            {provisional ? <span className="ml-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-3">simulated</span> : null}
          </h4>
          {caption ? <p className="mt-1 max-w-[62ch] text-[12.5px] leading-relaxed text-ink-3">{caption}</p> : null}
        </div>
        {table ? (
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            aria-expanded={showTable}
            aria-controls={`${id}-table`}
            className="label shrink-0 border border-line px-2.5 py-1.5 text-ink-2 transition-colors duration-300 hover:border-line-strong hover:text-ink"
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

/** Accessible data table shared by the figure table views. */
export function DataTable({ columns, rows }) {
  return (
    <table className="w-full border-collapse text-left font-mono text-[12px]">
      <thead>
        <tr className="border-b border-line-strong">
          {columns.map((c) => (
            <th key={c} scope="col" className="px-3 py-2 font-normal uppercase tracking-[0.14em] text-ink-3">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-b border-line last:border-0">
            {r.map((cell, j) => (
              <td key={j} className={`px-3 py-2 align-top ${j === 0 ? 'text-ink' : 'tnum text-ink-2'}`}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Legend swatch. Identity rides a mark beside the text, never the text itself. */
export function LegendKey({ color, dashed = false, children }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="16" height="8" aria-hidden="true" className="shrink-0 overflow-visible">
        <line
          x1="0"
          y1="4"
          x2="16"
          y2="4"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={dashed ? '3 3' : undefined}
        />
      </svg>
      <span className="text-[12px] text-ink-2">{children}</span>
    </span>
  );
}

/**
 * Image slot the team fills with their own capture. Rendered as an obvious
 * empty frame rather than a stock photograph, because a random stock image on
 * a detection slide would be worse than an honest gap.
 */
export function ImageSlot({ caption, hint, overlay = null, aspect = '4 / 3' }) {
  return (
    <div className="w-full">
      <div className="relative w-full overflow-hidden border border-line bg-shale" style={{ aspectRatio: aspect }}>
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <line x1="0" y1="0" x2="100%" y2="100%" stroke="currentColor" className="text-line" strokeWidth="1" />
          <line x1="100%" y1="0" x2="0" y2="100%" stroke="currentColor" className="text-line" strokeWidth="1" />
        </svg>
        {overlay}
        <p className="absolute bottom-0 left-0 right-0 bg-canvas/85 px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-3">
          {hint}
        </p>
      </div>
      <p className="mt-2 text-[12.5px] leading-snug text-ink-2">{caption}</p>
    </div>
  );
}

import { PLACEHOLDER } from '../../lib/content.js';
import { ImageSlot, Meta } from '../ui/Primitives.jsx';

/**
 * Stage C. The one module that runs on real images today.
 *
 * The two frames are empty slots rather than stock photographs. A random sky
 * picture with a hand-drawn box on it would be a fake screenshot, and on a
 * detection slide of all places that would be the wrong thing to show. The
 * overlay on the right-hand frame is the actual Stage C output contract from
 * Doc 1 section 5.3, so when the team drops their capture in, the chrome
 * already matches what the module emits.
 */

function DetectionOverlay() {
  // Corner-tick box, positioned as a fraction of the slot so it holds still
  // whatever image ends up behind it.
  const box = { x: 45, y: 30, w: 21, h: 17 };
  const tick = 4.5;
  const corners = [
    [box.x, box.y, 1, 1],
    [box.x + box.w, box.y, -1, 1],
    [box.x, box.y + box.h, 1, -1],
    [box.x + box.w, box.y + box.h, -1, -1],
  ];

  return (
    <svg viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect x={box.x} y={box.y} width={box.w} height={box.h} className="fill-jetstream/8 stroke-jetstream" strokeWidth="0.4" />
      {corners.map(([cx, cy, dx, dy], i) => (
        <g key={i} className="stroke-jetstream" strokeWidth="1">
          <line x1={cx} y1={cy} x2={cx + dx * tick} y2={cy} />
          <line x1={cx} y1={cy} x2={cx} y2={cy + dy * tick} />
        </g>
      ))}
      <text x={box.x} y={box.y - 2.4} className="fill-jetstream font-mono" style={{ fontSize: 3.4, letterSpacing: '0.06em' }}>
        drone 0.94
      </text>
      <text x={box.x + box.w} y={box.y + box.h + 4.4} textAnchor="end" className="fill-ink-3 font-mono" style={{ fontSize: 2.9 }}>
        fixed_wing_small 0.81
      </text>
    </svg>
  );
}

export default function DetectionSlide({ stage }) {
  return (
    <div className="grid gap-9 xl:grid-cols-5 xl:gap-8">
      <div className="xl:col-span-3">
        <div className="grid gap-5 sm:grid-cols-2">
          {PLACEHOLDER.imageSlots.map((slot, i) => (
            <ImageSlot
              key={slot.id}
              aspect="10 / 7"
              caption={slot.caption}
              hint={slot.hint}
              overlay={i === 1 ? <DetectionOverlay /> : null}
            />
          ))}
        </div>

        <div className="mt-8">
          <Meta>Airframe families returned</Meta>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {stage.families.map((f) => (
              <li
                key={f}
                className={`border px-2 py-1.5 font-mono text-[11px] leading-none ${
                  f === 'fixed_wing_small' ? 'border-onyx/25 text-onyx' : 'border-onyx/15 text-ink-3'
                }`}
              >
                {f}
              </li>
            ))}
          </ul>
          <p className="mt-3 max-w-[62ch] text-[12.5px] leading-relaxed text-ink-3">
            A family, never a model number. Fine model-level identification of hostile airframes has a real data-scarcity problem, and an
            adversary can field something that is in no database at all.
          </p>
        </div>
      </div>

      <div className="xl:col-span-2">
        <Meta>Metrics to report</Meta>
        <dl className="mt-3">
          {PLACEHOLDER.detectionMetrics.map((m, i) => (
            <div key={m.metric} className={`flex items-baseline justify-between gap-4 py-2.5 ${i === 0 ? '' : 'border-t border-onyx/15'}`}>
              <dt className="min-w-0 text-[12.5px] leading-snug text-ink-2">
                {m.metric}
                <span className="block text-[11.5px] text-ink-3">{m.note}</span>
              </dt>
              <dd className="tnum shrink-0 font-mono text-[15px] text-ink-3">
                {m.value}
                {m.unit ? <span className="ml-0.5 text-[11px]">{m.unit}</span> : null}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-3">
          Placeholder values. Fill in from the held-out run.
        </p>
        <p className="mt-5 max-w-[44ch] text-[12.5px] leading-relaxed text-ink-3">
          Report the honest numbers. A panel that sees 0.62 with a clear account of the failure cases trusts you further than one that
          sees 0.98 and starts wondering about the test set.
        </p>
      </div>
    </div>
  );
}

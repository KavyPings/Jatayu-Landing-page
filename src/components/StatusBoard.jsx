import { PROOF } from '../lib/content.js';
import { useReveal } from '../hooks/useReveal.js';
import { Rule, Shell } from './ui/Primitives.jsx';

/**
 * What we prove against what we assert.
 *
 * Doc 2 makes the case that this table is the single highest-value slide,
 * because it answers the most dangerous question in the room before it gets
 * asked. Grouped into two blocks rather than one seven-row list with a hairline
 * under every row, which is the layout that makes a reader stop reading.
 */

function Group({ title, note, items, accent = false }) {
  return (
    <div className="reveal">
      <Rule strong />
      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className={`text-[19px] font-normal tracking-tight ${accent ? 'text-ink' : 'text-ink-2'}`}>{title}</h3>
        <span className="tnum font-mono text-[12px] text-ink-3">{items.length} of 7</span>
      </div>
      <p className="mt-2 max-w-[46ch] text-[13px] leading-relaxed text-ink-3">{note}</p>

      <ul className="mt-7 space-y-7">
        {items.map((it) => (
          <li key={it.stage}>
            <div className="flex items-baseline gap-3">
              <span className={`font-mono text-[11px] uppercase tracking-[0.18em] ${accent ? 'text-ink-2' : 'text-ink-3'}`}>
                Stage {it.stage}
              </span>
              <span className="text-[15px] leading-tight text-ink">{it.name}</span>
            </div>
            <p className="mt-2 max-w-[44ch] text-[13px] leading-relaxed text-ink-2">{it.how}</p>
            <p className="mt-1.5 max-w-[44ch] text-[12.5px] leading-relaxed text-ink-3">{it.backing}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function StatusBoard() {
  const ref = useReveal();

  return (
    <section id="status" ref={ref} className="scroll-mt-[64px] border-t border-line py-20 lg:py-28">
      <Shell>
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-12">
          <h2
            className="reveal font-sans font-normal leading-[1.04] tracking-[-0.03em] text-ink lg:col-span-6"
            style={{ fontSize: 'clamp(1.9rem, 4vw, 3.1rem)' }}
          >
            What runs.
            <br />
            <span className="text-ink-2">And what we assert.</span>
          </h2>
          <p className="reveal max-w-[60ch] self-end text-[14.5px] leading-relaxed text-ink-2 lg:col-span-5 lg:col-start-8">
            A team that claims a complete counter-drone system at this stage is not believed. Here is exactly what is built, exactly
            what is mocked, and a published result behind every mocked part showing it is already solvable.
          </p>
        </div>

        <div className="mt-16 grid gap-x-14 gap-y-14 lg:grid-cols-2">
          <Group
            accent
            title="Built and demonstrated"
            note="These run live. Nothing on this side needs hardware we do not have."
            items={PROOF.built}
          />
          <Group
            title="Mocked or assumed, with the evidence"
            note="Each one needs sensors or field data rather than more engineering. That is an integration exercise, not a contribution."
            items={PROOF.asserted}
          />
        </div>

        <div className="reveal mt-16">
          <Rule strong />
          <div className="mt-8 grid gap-10 lg:grid-cols-2">
            <div>
              <h3 className="text-[19px] font-normal tracking-tight text-ink">The one risk we declare up front</h3>
              <p className="mt-3 max-w-[56ch] text-[13.5px] leading-relaxed text-ink-2">
                The scoring weights. Until the system has run against real sensor noise at a real station they are set by engineering
                judgement, not tuned against data. We say so before anyone asks.
              </p>
            </div>
            <ol className="space-y-4">
              {[
                'A weight sensitivity analysis showing the recommended tier is stable across a wide range of plausible weightings. The recommendation must not hinge on a knife-edge parameter.',
                'Weighting logic grounded in the published cost-asymmetry literature rather than presented as arbitrary.',
                'A human override on every single call, logged, and used as training signal for later tuning.',
              ].map((m, i) => (
                <li key={m} className="flex gap-4 border-t border-line pt-4">
                  <span className="tnum shrink-0 font-mono text-[11px] text-ink-3">0{i + 1}</span>
                  <span className="max-w-[52ch] text-[13px] leading-relaxed text-ink-2">{m}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Shell>
    </section>
  );
}

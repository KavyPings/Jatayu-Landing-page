import { PLACEHOLDER } from '../lib/content.js';
import { Shell } from './ui/Primitives.jsx';

/**
 * Minimal, per DESIGN.md. The name and what it is for, the provenance line, and
 * the placeholders the team fills in before the round.
 */
export default function Footer() {
  const { institution, problemId, round } = PLACEHOLDER.team;

  return (
    <footer className="border-t border-line py-16 lg:py-20">
      <Shell>
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-display text-[46px] font-light leading-none tracking-[0.04em] text-ink">JATAYU</p>
            <p className="mt-5 max-w-[44ch] text-[13.5px] leading-relaxed text-ink-2">
              Named for the sentinel eagle of the Ramayana, whose decisive contribution was not the fight he lost but the intelligence he
              delivered to the person who had to act.
            </p>
          </div>

          <div className="lg:col-span-3 lg:col-start-7">
            <p className="label text-ink-3">Submission</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-ink-2">
              <li>{round}</li>
              <li className="font-mono text-ink-3">{institution}</li>
              <li className="font-mono text-ink-3">{problemId}</li>
            </ul>
            <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-3">Placeholders. Fill before the round.</p>
          </div>

          <div className="lg:col-span-3 lg:col-start-10">
            <p className="label text-ink-3">Standing constraints</p>
            <ul className="mt-4 space-y-3 text-[13px] leading-relaxed text-ink-2">
              <li>Jatayu recommends. Every engagement passes through a human.</li>
              <li>The station in every figure is notional. Real layouts are classified.</li>
              <li>Stage A is receive only. Transmission lives behind operator authorisation.</li>
            </ul>
          </div>
        </div>
      </Shell>
    </footer>
  );
}

import { ArrowDown, ArrowRight, Cpu, FileImage, FrameCorners, MagicWand, Quotes } from '@phosphor-icons/react';
import { DETECTION } from '../../lib/content.js';
import { Meta } from '../ui/Primitives.jsx';
import teacherExample from '../../assets/detection/teacher-example.png';
import studentExample from '../../assets/detection/student-example.png';

/**
 * Stage C. Frequency-domain low-resolution detection.
 *
 * From-scratch re-implementation of Gao et al. (Array, 2024) -- see
 * `object detection details/` for the source paper and write-up this is
 * drawn from. The two photos are real output from that codebase's
 * `predict_and_visualise.py` on a held-out VOC2007 sample, not mockups: the
 * same bird, once at the teacher's 256x256 input and once at the student's
 * 64x64 input, both carried through to a 1.00-confidence detection.
 */

const BAR_LO = 85;
const BAR_HI = 93;
const barPct = (v) => Math.max(4, Math.min(100, ((v - BAR_LO) / (BAR_HI - BAR_LO)) * 100));

function FlowArrow() {
  return (
    <div className="flex h-full items-center justify-center">
      <ArrowRight size={12} weight="light" className="shrink-0 text-onyx/30" aria-hidden="true" />
    </div>
  );
}

/* One box in the flowchart: an input, an MRU upscale, the detector, or the
   final output. Teacher stays neutral ink; Student carries the accent, same
   convention as the bars and example photos below. */
function FlowNode({ icon: Icon, label, sub, accent = false }) {
  return (
    <div
      className={`flex flex-col items-center gap-0.5 border px-2 py-1.5 text-center ${
        accent ? 'border-jetstream bg-jetstream/8' : 'border-onyx/20 bg-cloud-2'
      }`}
    >
      <Icon size={15} weight="light" className={accent ? 'text-jetstream' : 'text-onyx'} aria-hidden="true" />
      <span className={`font-mono text-[9.5px] font-semibold leading-tight ${accent ? 'text-jetstream' : 'text-onyx'}`}>{label}</span>
      {sub ? <span className="font-mono text-[8.5px] leading-tight text-ink-3">{sub}</span> : null}
    </div>
  );
}

/* The two-row teacher/student flowchart. Column 0 names the row; teacher's
   MRU output is placed in the same grid column as the student's "during
   detection" step, so the knowledge-distillation arrow between them is a
   straight vertical drop rather than a diagonal -- the columns either side
   stay empty on the teacher row. */
const FLOW_COLS = 'auto 1fr auto 1fr auto 1fr auto 1fr';

function RoleLabel({ children, accent = false }) {
  return (
    <div className="flex h-full items-center pr-2.5">
      <span className={`font-mono text-[11px] font-semibold ${accent ? 'text-jetstream' : 'text-onyx'}`}>{children}</span>
    </div>
  );
}

function DetectionFlowchart() {
  return (
    <div>
      <Meta>How a frame moves through the model</Meta>
      <div className="mt-2 grid items-center gap-y-0.5" style={{ gridTemplateColumns: FLOW_COLS }}>
        {/* Row 1 -- teacher */}
        <RoleLabel>Teacher</RoleLabel>
        <div />
        <div />
        <FlowNode icon={FileImage} label="256×256" sub="HR input" />
        <FlowArrow />
        <FlowNode icon={MagicWand} label="MRU ×1" sub="upscale enhance" />
        <div />
        <div />

        {/* Row 2 -- knowledge distillation drops from the teacher's MRU
            straight down into the student's detection step. */}
        <div />
        <div />
        <div />
        <div />
        <div />
        <div className="flex flex-col items-center py-0.5">
          <span className="h-2 w-px bg-jetstream/50" aria-hidden="true" />
          <ArrowDown size={12} weight="light" className="text-jetstream" aria-hidden="true" />
          <span className="whitespace-nowrap font-mono text-[8px] uppercase leading-tight tracking-[0.06em] text-jetstream">
            knowledge distillation
          </span>
        </div>
        <div />
        <div />

        {/* Row 3 -- student, ending at the final output. */}
        <RoleLabel accent>Student</RoleLabel>
        <FlowNode icon={FileImage} label="64×64" sub="LR input" accent />
        <FlowArrow />
        <FlowNode icon={MagicWand} label="MRU ×4" sub="freq. reconstruct" accent />
        <FlowArrow />
        <FlowNode icon={Cpu} label="During detection" sub="ResNet-18 + FPN" accent />
        <FlowArrow />
        <FlowNode icon={FrameCorners} label="Final output" sub="boxed detections" accent />
      </div>
    </div>
  );
}

function ExamplePanel({ src, role, input, note }) {
  const accent = role === 'Student';
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className={`font-mono text-[11px] font-semibold ${accent ? 'text-jetstream' : 'text-onyx'}`}>{role}</span>
        <span className="font-mono text-[10px] text-ink-3">{input}</span>
      </div>
      <div className={`mt-1.5 overflow-hidden border-[1.5px] ${accent ? 'border-jetstream' : 'border-onyx/25'}`}>
        <img
          src={src}
          alt={`${role} pipeline on a held-out VOC2007 sample: raw ${input} input, frequency-domain SR-enhanced version, and the final detector output with its box and confidence score.`}
          className="block w-full"
        />
      </div>
      <p className="mt-1 text-[10px] leading-snug text-ink-3">{note}</p>
    </div>
  );
}

function BarRow({ r, accent }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-[11px] text-ink-2">
          {r.who} <span className="text-ink-3">· {r.input}</span>
        </span>
        <span className={`tnum font-mono text-[13px] font-semibold ${accent ? 'text-jetstream' : 'text-ink-2'}`}>{r.map}%</span>
      </div>
      <div className="relative mt-1.5 h-2 w-full bg-onyx/8">
        <div className="absolute inset-y-0 left-0" style={{ width: `${barPct(r.map)}%`, background: accent ? '#116466' : '#2c3531', opacity: accent ? 1 : 0.45 }} />
      </div>
    </div>
  );
}

function StatChip({ value, label }) {
  return (
    <div className="border-t border-onyx/20 pt-1.5">
      <p className="tnum font-mono text-[14px] font-semibold leading-none text-onyx">{value}</p>
      <p className="mt-1 text-[9.5px] leading-snug text-ink-3">{label}</p>
    </div>
  );
}

export default function DetectionSlide() {
  const best = Math.max(...DETECTION.results.map((r) => r.map));
  const { paper } = DETECTION;

  return (
    <div className="flex flex-col gap-2.5">
      <Meta>
        {DETECTION.dataset.name} · {DETECTION.dataset.images.toLocaleString()} images · {DETECTION.dataset.classes} classes
      </Meta>

      <DetectionFlowchart />

      <div className="grid grid-cols-1 gap-3 border-t border-onyx/15 pt-2.5 sm:grid-cols-2">
        <ExamplePanel src={teacherExample} role="Teacher" input="256×256 HR" note="1× enhance only — sets the upper-bound accuracy." />
        <ExamplePanel src={studentExample} role="Student" input="64×64 LR" note="4× frequency reconstruction, distilled from the teacher." />
      </div>

      <div className="grid gap-6 border-t border-onyx/15 pt-2.5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="flex items-start gap-2.5">
            <Quotes size={16} weight="fill" className="mt-0.5 shrink-0 text-jetstream/70" aria-hidden="true" />
            <div>
              <p className="max-w-[54ch] text-[12.5px] italic leading-relaxed text-ink-2">“{paper.quote}”</p>
              <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-ink-3">
                {paper.authors} — <span className="text-onyx">{paper.title}</span>. {paper.venue}. doi:{paper.doi}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="space-y-3">
            {DETECTION.results.map((r) => (
              <BarRow key={r.who} r={r} accent={r.map === best} />
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {DETECTION.stats.map((s) => (
              <StatChip key={s.label} {...s} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

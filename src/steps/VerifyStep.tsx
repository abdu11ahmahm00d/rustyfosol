import { Calculator, FileSearch, Info, Sigma } from "lucide-react";
import type { StepCtx } from "../lib/types";
import { Badge, Card, EvidenceTag, Notice, Stat } from "../components/primitives";
import { StepHeader } from "../components/StepHeader";
import { LossBandBar, Reasoning } from "../components/charts";
import { kg, pct } from "../lib/utils";

export function VerifyStep({ ctx }: { ctx: StepCtx }) {
  const { batch, inputs, result } = ctx;
  const adjustment = result.low - 25;
  const rows = [
    { label: "Graded kilograms", value: `${inputs.kg.toFixed(0)} kg`, source: "scale", kind: "SIMULATED" as const },
    { label: "Moisture", value: pct(inputs.moisture), source: "PHLIL row", kind: "REAL" as const },
    { label: "Grade", value: inputs.grade === 1 ? "A" : inputs.grade === 2 ? "B" : "C", source: "worker / camera", kind: "SIMULATED" as const },
    { label: "Days in storage", value: `${inputs.days} d`, source: "worker prompt", kind: "SIMULATED" as const },
    { label: "Temperature", value: `${inputs.temp.toFixed(1)} °C`, source: "IoT sensor", kind: "SIMULATED" as const },
    { label: "Humidity", value: pct(inputs.humidity, 0), source: "IoT sensor", kind: "SIMULATED" as const },
    { label: "Falling-price index", value: inputs.priceIndex.toFixed(2), source: "HDX prices", kind: "SIMULATED" as const },
    { label: "Loss band", value: "25% – 40%", source: "WFP / CPD 2025", kind: "REAL" as const },
  ];

  return (
    <div>
      <StepHeader
        step={3}
        eyebrow="Verification"
        title="The loss range, with the arithmetic shown."
        lede="RustyFosol does not measure spoilage it has not seen. It takes the published national band, adjusts both edges by the risk score, and states what that means in kilograms. The counterfactual stays labelled as a band, never as a result."
        tags={<EvidenceTag kind="DERIVED" className="ml-1" />}
      />

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card title="Adjusted range" subtitle={`${batch.label} · ${batch.centreName}, ${batch.district}`} right={<Badge tone="slate"><Sigma size={10} /> arithmetic</Badge>}>
            <div className="grid gap-5 sm:grid-cols-[1fr_1fr]">
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="num text-[40px] font-semibold leading-none text-forest">{result.low.toFixed(1)}</span>
                  <span className="text-[18px] text-muted">–</span>
                  <span className="num text-[40px] font-semibold leading-none text-forest">{result.high.toFixed(1)}</span>
                  <span className="text-[15px] text-muted">%</span>
                </div>
                <div className="mt-1 text-[11.5px] text-muted">adjusted loss range for this batch</div>
                <div className="mt-4 rounded-lg border border-line bg-cream/50 px-3 py-2.5">
                  <div className="label-xs mb-1">Kilograms in the upper edge</div>
                  <div className="num text-[22px] font-semibold text-rust">{kg(result.exposureKg)}</div>
                  <div className="mt-0.5 text-[10.5px] leading-snug text-muted">of {inputs.kg.toFixed(0)} kg graded at intake</div>
                </div>
              </div>

              <div className="space-y-1.5 font-mono text-[11.5px]">
                {[
                  ["graded kg", `${inputs.kg.toFixed(1)}`],
                  ["× published band", "25.0 – 40.0 %"],
                  ["+ risk adjustment", `+${adjustment.toFixed(1)} pts`],
                  ["= adjusted range", `${result.low.toFixed(1)} – ${result.high.toFixed(1)} %`],
                  ["kg at upper edge", result.exposureKg.toFixed(1)],
                ].map(([k, v], i, arr) => (
                  <div
                    key={k}
                    className={`flex items-center justify-between gap-3 ${i === arr.length - 1 ? "border-t border-line pt-2 font-semibold text-ink" : "text-muted"}`}
                  >
                    <span>{k}</span>
                    <span className="num text-right">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <LossBandBar low={result.low} high={result.high} measured={batch.massLossPct} />
              <div className="mt-3 flex items-center gap-2 text-[10.5px] leading-snug text-muted/90">
                <Calculator size={13} className="shrink-0" />
                Adjustment = risk ({result.risk.toFixed(1)}) × 0.055, added to both edges. The same constant is in the Rust engine.
              </div>
            </div>
          </Card>

          <Card title="What the counterfactual is, and is not" tag={<EvidenceTag kind="ILLUSTRATIVE" />}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-leaf/20 bg-leaf/[0.04] p-3.5">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-leaf">It is</div>
                <ul className="space-y-1.5 text-[12px] leading-relaxed text-ink/75">
                  <li>· A published national band for fruit and vegetables.</li>
                  <li>· Shifted by a deterministic risk score.</li>
                  <li>· Stated in kilograms so the centre can act on it.</li>
                  <li>· Labelled DERIVED everywhere it appears.</li>
                </ul>
              </div>
              <div className="rounded-xl border border-rust/20 bg-rust/[0.04] p-3.5">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-rust">It is not</div>
                <ul className="space-y-1.5 text-[12px] leading-relaxed text-ink/75">
                  <li>· A measurement of this batch.</li>
                  <li>· A claim that this centre lost this much.</li>
                  <li>· A price or an income figure.</li>
                  <li>· A verdict on the centre's performance.</li>
                </ul>
              </div>
            </div>
            <div className="mt-4">
              <Reasoning title="Measured loss sits beside the range">
                When a centre supplies before and after weights, the last card reports the measured mass loss next to the
                adjusted range. The {batch.massLossPct.toFixed(1)}% marker on the bar is from a rice drying trial; the band
                is a fruit and vegetable estimate. Different crop, different process, different measure. The marker is there
                for provenance, not to imply equivalence.
              </Reasoning>
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Evidence chain" subtitle="Every input, its source, and whether it is real or simulated." tag={<Badge tone="slate">mixed sources</Badge>} right={<FileSearch size={16} className="text-muted" />}>
            <ul className="divide-y divide-line/70">
              {rows.map((r) => (
                <li key={r.label} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <div className="truncate text-[12px] text-ink/85">{r.label}</div>
                    <div className="text-[10px] text-muted/80">{r.source}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="num text-[11.5px] text-ink">{r.value}</span>
                    <EvidenceTag kind={r.kind} />
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-end">
              <span className="stamp">Not a verdict</span>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Stat label="Trace rows" value={String(rows.length)} sub="five measured or sensed, one published band" />
            <Stat label="Adjustment" value={`+${adjustment.toFixed(1)}`} unit="pts" sub="applied to both edges" tone="forest" />
          </div>

          <Notice icon={<Info size={14} className="mt-0.5 shrink-0" />}>
            The demo counter is labelled illustrative until a real graded sample exists. No loss-avoided figure is claimed
            anywhere in this prototype.
          </Notice>

          <Card title="Why show the maths" tag={<Badge tone="gold">hold to the light</Badge>}>
            <p className="text-[12px] leading-relaxed text-muted">
              A programme owner signs the report, and a donor audits it later. If the range cannot be recomputed from the
              screen, the report is just another dashboard. Every line above is reproducible from the six inputs and one
              published constant.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

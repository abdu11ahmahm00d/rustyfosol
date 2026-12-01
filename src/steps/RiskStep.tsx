import { useState } from "react";
import { ChevronDown, Cpu, Gauge, ShieldCheck, Sparkles } from "lucide-react";
import type { StepCtx } from "../lib/types";
import { Badge, Card, EvidenceTag } from "../components/primitives";
import { StepHeader } from "../components/StepHeader";
import { FactorBars, Reasoning, RiskGauge } from "../components/charts";
import { engineLabel } from "../lib/engine";
import { verdict } from "../lib/utils";
import { cn } from "../lib/utils";

const RULES = [
  { label: "Base", detail: "4.0 points, fixed", value: "+4.0" },
  { label: "Moisture above 12%", detail: "3.1 points per point, capped at 20", value: "≤ 20" },
  { label: "Storage above 1 day", detail: "4.2 points per day, capped at 26", value: "≤ 26" },
  { label: "Temperature above 28°C", detail: "3.0 points per °C, capped at 18", value: "≤ 18" },
  { label: "Humidity above 75%", detail: "0.85 points per point, capped at 12", value: "≤ 12" },
  { label: "Grade below A", detail: "7.0 points per grade step, capped at 14", value: "≤ 14" },
  { label: "Falling price", detail: "15.0 points at index 0.00 below 1.00", value: "≤ 15" },
];

export function RiskStep({ ctx }: { ctx: StepCtx }) {
  const { result, batch } = ctx;
  const v = verdict(result.risk);
  const [open, setOpen] = useState(false);
  const top = result.reasons[0];

  return (
    <div>
      <StepHeader
        step={2}
        eyebrow="Grade-risk engine"
        title="A score a judge can recompute."
        lede="Six inputs, fixed weights, one number. The engine is Rust compiled to WebAssembly and runs in this tab with no network call. Every point is published below; change an input and the total moves."
        tags={<EvidenceTag kind="DERIVED" className="ml-1" />}
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <Card
          title="Batch risk"
          subtitle={`${batch.label} · ${batch.centreName}`}
          right={<Badge tone={v.tone === "good" ? "forest" : v.tone === "warn" ? "gold" : "rust"}>{v.label}</Badge>}
        >
          <RiskGauge value={result.risk} />
          <p className="mt-1 text-center text-[12.5px] leading-relaxed text-muted">
            {v.line}
            {top && (
              <>
                {" "}
                Largest driver: <span className="font-medium text-ink">{top.short.toLowerCase()}</span> (+{top.points.toFixed(1)}).
              </>
            )}
          </p>

          <div className="mt-5 border-t border-line/70 pt-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="label-xs">Reason codes</span>
              <span className="font-mono text-[10px] text-muted">bits 0x{result.bits.toString(16).padStart(2, "0")}</span>
            </div>
            {result.reasons.length === 0 ? (
              <p className="text-[12px] text-muted">No threshold crossed. Nothing to flag.</p>
            ) : (
              <ul className="space-y-1.5">
                {result.reasons.map((r) => (
                  <li key={r.key} className="flex items-center justify-between gap-3 rounded-lg bg-forest/[0.05] px-3 py-2 text-[12px]">
                    <span className="flex items-center gap-2 text-ink/85">
                      <span className="h-1.5 w-1.5 rounded-full bg-forest" />
                      {r.label}
                    </span>
                    <span className="num text-[11.5px] font-semibold text-forest">+{r.points.toFixed(1)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-lg border border-slate/15 bg-slate/[0.05] px-3 py-2 text-[10.5px] text-slate">
            <Cpu size={13} className="shrink-0" />
            Engine: {engineLabel()} · deterministic · {result.source === "wasm" ? "WebAssembly module" : "JS mirror"}
          </div>
        </Card>

        <Card title="Where the points come from" subtitle="Each bar is that factor's contribution to the total, not a probability." tag={<EvidenceTag kind="DERIVED" />}>
          <FactorBars factors={result.factors} />

          <div className="mt-5 border-t border-line/70 pt-4">
            <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between text-left" aria-expanded={open}>
              <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink">
                <ShieldCheck size={14} className="text-forest" /> Published scoring rules
              </span>
              <ChevronDown size={15} className={cn("text-muted transition-transform", open && "rotate-180")} />
            </button>
            {open && (
              <div className="mt-3 space-y-1.5">
                {RULES.map((r) => (
                  <div key={r.label} className="grid grid-cols-[1fr_auto] gap-2 rounded-md bg-ink/[0.025] px-2.5 py-1.5">
                    <div>
                      <div className="text-[11.5px] font-medium text-ink/85">{r.label}</div>
                      <div className="text-[10px] text-muted/80">{r.detail}</div>
                    </div>
                    <div className="num text-[10.5px] text-muted">{r.value}</div>
                  </div>
                ))}
                <p className="pt-1 font-mono text-[10px] leading-relaxed text-muted">
                  score = clamp(4 + Σ factors, 0, 100)
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Why this is not an AI feature" tag={<Badge tone="slate"><Sparkles size={10} /> rule engine</Badge>}>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { t: "No weights trained", d: "Every constant is written down above and checked into the repository. There is no model file." },
              { t: "No inference call", d: "The score is computed in this tab from six numbers. Nothing is sent anywhere." },
              { t: "Reproducible by hand", d: "A judge can take the six inputs, apply the rules, and land on the same number." },
            ].map((x) => (
              <div key={x.t} className="surface-flat p-3.5">
                <div className="mb-1 text-[12px] font-semibold text-ink">{x.t}</div>
                <div className="text-[11px] leading-relaxed text-muted">{x.d}</div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Reasoning title="Scope of the claim">
              The score orders batches by spoilage risk. It is not a spoilage measurement and not a price forecast. The loss
              range on the next step borrows from a national band; this score only shifts where inside that band the batch sits.
            </Reasoning>
          </div>
        </Card>

        <Card title="Engine readout" tag={<Badge tone="forest"><Gauge size={10} /> rust</Badge>}>
          <dl className="space-y-2.5 text-[12px]">
            {[
              ["risk_score", result.risk.toFixed(1)],
              ["reason_bits", `0x${result.bits.toString(16).padStart(2, "0")}`],
              ["source", result.source === "wasm" ? "WebAssembly" : "JS mirror"],
              ["batch key", `${batch.id}·${result.risk.toFixed(0)}`],
            ].map(([k, val]) => (
              <div key={k} className="flex items-center justify-between gap-3 border-b border-line/60 pb-2 last:border-0 last:pb-0">
                <dt className="font-mono text-[10.5px] text-muted">{k}</dt>
                <dd className="num text-[11.5px] font-medium text-ink">{val}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[10.5px] leading-relaxed text-muted/80">
            The same export is embedded in the monthly report, so the number on screen and the number on paper come from
            one function.
          </p>
        </Card>
      </div>
    </div>
  );
}

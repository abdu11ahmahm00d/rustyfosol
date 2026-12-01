import { Download, FileSpreadsheet, Leaf, Target } from "lucide-react";
import { BATCHES, DEMO_SERIES } from "../data/demo";
import { compute } from "../lib/engine";
import { inputsFromBatch } from "../lib/batch";
import type { StepCtx } from "../lib/types";
import { Badge, Button, Card, EvidenceTag, Stat } from "../components/primitives";
import { StepHeader } from "../components/StepHeader";
import { BatchBars, TrendChart } from "../components/charts";
import { cn, kg, verdict } from "../lib/utils";

export function ImpactStep({ ctx }: { ctx: StepCtx }) {
  const rows = BATCHES.map((b) => ({ b, r: compute(inputsFromBatch(b)) }));
  const atRisk = rows.reduce((acc, x) => acc + x.r.exposureKg, 0);
  const critical = rows.filter((x) => x.r.risk >= 60).length;

  function exportCsv() {
    const header = ["batch", "centre", "initial_kg", "measured_mass_loss_pct", "risk", "loss_low_pct", "loss_high_pct", "exposure_kg"];
    const lines = rows.map((x) =>
      [x.b.label, x.b.centreId, x.b.initialKg, x.b.massLossPct, x.r.risk, x.r.low, x.r.high, x.r.exposureKg].join(","),
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rustyfosol-demo-batches.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <StepHeader
        step={6}
        eyebrow="Programme view"
        title="What the programme owner sees on Monday."
        lede="A centre-level roll-up: batches monitored, kilograms sitting in the upper edge of the range, lots that need action, and the SDG line for the donor report. The series are simulated; the published band is not."
        tags={<EvidenceTag kind="DERIVED" className="ml-1" />}
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Batches in this demo" value={String(rows.length)} sub="measured PHLIL rows" tone="forest" />
        <Stat label="Kg at upper edge" value={`${Math.round(atRisk).toLocaleString()}`} unit="kg" sub="derived from range + risk" tone="rust" />
        <Stat label="Lots flagged critical" value={String(critical)} sub={`risk ≥ 60 · of ${rows.length}`} tone={critical ? "rust" : "ink"} />
        <Stat label="Network footprint" value="66" unit="centres" sub="62 Cox's Bazar + 4 Kurigram" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <div className="space-y-5">
          <Card title="Loss trend" subtitle="One monitored centre, eight reporting weeks." tag={<EvidenceTag kind="SIMULATED" />} right={<Badge tone="gold">illustrative</Badge>}>
            <TrendChart labels={DEMO_SERIES.weeks} values={DEMO_SERIES.lossPct} />
            <p className="mt-3 border-t border-line/70 pt-3 text-[11px] leading-relaxed text-muted/90">
              This series is fabricated for the walkthrough to show the chart shape. It is not a result, not a baseline,
              and not evidence that anything fell. Real series arrive only with centre records.
            </p>
          </Card>

          <Card title="Batch comparison" subtitle="Adjusted upper edge per measured lot, against the 40% published mark." tag={<EvidenceTag kind="DERIVED" />}>
            <BatchBars batches={BATCHES} activeId={ctx.batch.id} onSelect={ctx.pickBatch} highFor={(b) => compute(inputsFromBatch(b)).high} />
            <p className="mt-3 text-[10.5px] leading-relaxed text-muted/80">
              Click a lot to load it across every step. All seven are rice drying trials; none is an aggregation-centre
              fruit or vegetable lot.
            </p>
          </Card>
        </div>

        <div className="space-y-5">
          <Card
            title="Centre roll-up"
            tag={<EvidenceTag kind="SIMULATED" />}
            right={
              <Button variant="secondary" onClick={exportCsv} className="px-2.5 py-1.5 text-[11px]">
                <Download size={13} /> CSV
              </Button>
            }
          >
            <ul className="divide-y divide-line/70">
              {rows.map(({ b, r }) => {
                const v = verdict(r.risk);
                return (
                  <li key={b.id} className="flex items-center justify-between gap-3 py-2">
                    <div className="min-w-0">
                      <div className="truncate text-[12px] font-medium text-ink">{b.centreName}</div>
                      <div className="font-mono text-[9.5px] text-muted/80">{b.centreId} · {kg(b.initialKg)}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="num text-[11.5px] text-muted">{r.risk.toFixed(0)}</span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-[2px] text-[9.5px] font-semibold uppercase tracking-[0.1em]",
                          v.tone === "good" ? "bg-leaf/10 text-leaf" : v.tone === "warn" ? "bg-gold/15 text-[#7a5710]" : "bg-rust/10 text-rust",
                        )}
                      >
                        {v.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex items-center gap-2 text-[10px] text-muted/80">
              <FileSpreadsheet size={12} /> CSV is generated in the browser from the demo rows. No server.
            </div>
          </Card>

          <Card title="SDG line for the report" tag={<Badge tone="forest"><Target size={10} /> 12.3</Badge>}>
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-forest/[0.07] p-2 text-forest">
                <Leaf size={16} />
              </div>
              <div>
                <div className="text-[12px] font-semibold text-ink">Target 12.3 · Indicator 12.3.1</div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                  Halve per-capita food waste and reduce losses along production and supply chains. RustyFosol reports a
                  proxy contribution batch by batch against the 25–40% baseline band, never a national claim.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Check, Copy, Download, FileJson, Printer, Stamp } from "lucide-react";
import { BATCHES, PROVENANCE } from "../data/demo";
import { compute, engineLabel } from "../lib/engine";
import { inputsFromBatch } from "../lib/batch";
import type { StepCtx } from "../lib/types";
import { Badge, Button, Card, EvidenceTag } from "../components/primitives";
import { StepHeader } from "../components/StepHeader";
import { cn } from "../lib/utils";

export function ReportStep({ ctx }: { ctx: StepCtx }) {
  const { batch, inputs, result } = ctx;
  const [copied, setCopied] = useState(false);
  const rows = BATCHES.map((b) => ({ b, r: compute(inputsFromBatch(b)) }));

  function downloadJson() {
    const payload = {
      prototype: "RustyFosol Round 1 frontend demo",
      generatedAt: new Date().toISOString(),
      engine: { runtime: engineLabel(), deterministic: true, model: null },
      batch: { id: batch.id, label: batch.label, centre: batch.centreId, district: batch.district },
      inputs,
      result: {
        risk: result.risk,
        lossLowPct: result.low,
        lossHighPct: result.high,
        exposureKg: result.exposureKg,
        reasonBits: result.bits,
        reasons: result.reasons.map((r) => ({ key: r.key, points: r.points })),
      },
      sources: [PROVENANCE.phlil, PROVENANCE.wfp],
      disclaimer:
        "Simulated operational data. Measured rows come from PHLIL Bangladesh (CC0). The loss band is a national estimate, not a measurement of this batch. No loss avoided is claimed.",
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rustyfosol-report-${batch.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copySummary() {
    const text = [
      `RustyFosol demo report — ${batch.centreName} (${batch.centreId})`,
      `Lot: ${batch.label} · ${inputs.kg.toFixed(0)} kg · grade ${inputs.grade === 1 ? "A" : inputs.grade === 2 ? "B" : "C"}`,
      `Risk ${result.risk.toFixed(1)}/100 · adjusted loss range ${result.low.toFixed(1)}–${result.high.toFixed(1)}% · ${result.exposureKg.toFixed(1)} kg at upper edge`,
      `Source band: WFP/CPD 2025, 25%–40% (national, fruit and vegetables). Measured rows: PHLIL, CC0.`,
      `Demo only. No loss avoided claimed.`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div>
      <StepHeader
        step={7}
        eyebrow="Evidence"
        title="A report a donor can audit."
        lede="One page per centre per month: batches, range, inputs, counterfactual and sources. Print it or download the JSON; nothing is stored on a server, because there is no server."
        tags={<EvidenceTag kind="DERIVED" className="ml-1" />}
      />

      <div className="grid items-start gap-5 lg:grid-cols-[1.45fr_1fr]">
        <Card className="print-page" title="Monthly verification report" subtitle="Preview · November 2026 · generated in the browser" tag={<EvidenceTag kind="DERIVED" />} right={<Badge tone="gold">demo</Badge>}>
          <div className="rounded-xl border border-line bg-[#fffdf8] p-5 shadow-inner sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-ink/10 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-cream">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M12 22V10" />
                      <path d="M12 10c0-4 3-7 7-7 0 4-3 7-7 7Z" />
                      <path d="M12 14c0-3-2.5-5.5-5.5-5.5 0 3 2.5 5.5 5.5 5.5Z" />
                    </svg>
                  </span>
                  <div>
                    <div className="font-mono text-[11px] font-semibold tracking-[0.18em] text-forest">RUSTYFOSOL</div>
                    <div className="text-[9.5px] uppercase tracking-[0.14em] text-muted">loss-verification grid</div>
                  </div>
                </div>
                <h3 className="mt-3 text-[19px] font-semibold leading-tight text-ink">Monthly verification report</h3>
                <div className="mt-0.5 text-[11px] text-muted">November 2026 · {batch.centreName} · {batch.district}</div>
              </div>
              <div className="text-right">
                <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">centre</div>
                <div className="num text-[13px] font-semibold text-ink">{batch.centreId}</div>
                <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">batches</div>
                <div className="num text-[13px] font-semibold text-ink">{rows.length}</div>
              </div>
            </div>

            <table className="mt-4 w-full text-left text-[10.5px]">
              <thead>
                <tr className="border-b border-ink/10 text-[8.5px] uppercase tracking-[0.1em] text-muted">
                  <th className="py-1.5 font-semibold">Lot</th>
                  <th className="py-1.5 text-right font-semibold">kg</th>
                  <th className="py-1.5 text-right font-semibold">Meas.</th>
                  <th className="py-1.5 text-right font-semibold">Risk</th>
                  <th className="py-1.5 text-right font-semibold">Range</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ b, r }) => (
                  <tr key={b.id} className={cn("border-b border-ink/[0.06]", b.id === batch.id && "bg-forest/[0.045]")}>
                    <td className="py-1.5 pr-2 text-ink/80">{b.label}</td>
                    <td className="num py-1.5 text-right text-muted">{b.initialKg.toFixed(0)}</td>
                    <td className="num py-1.5 text-right text-muted">{b.massLossPct.toFixed(1)}%</td>
                    <td className="num py-1.5 text-right text-ink">{r.risk.toFixed(0)}</td>
                    <td className="num py-1.5 text-right text-forest">{r.low.toFixed(1)}–{r.high.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { k: "Graded at intake", v: `${inputs.kg.toFixed(0)} kg` },
                { k: "Adjusted range", v: `${result.low.toFixed(1)}–${result.high.toFixed(1)}%` },
                { k: "Upper-edge exposure", v: `${result.exposureKg.toFixed(1)} kg` },
              ].map((x) => (
                <div key={x.k} className="border border-ink/10 px-2.5 py-2">
                  <div className="text-[8.5px] uppercase tracking-[0.1em] text-muted">{x.k}</div>
                  <div className="num mt-0.5 text-[12px] font-semibold text-ink">{x.v}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-ink/10 pt-3 text-[9.5px] leading-relaxed text-muted">
              <p>
                <span className="font-semibold text-ink/70">SDG:</span> Target 12.3, Indicator 12.3.1 Food Loss Index. This page
                reports a proxy contribution, batch by batch, against the published 25–40% national band.
              </p>
              <p className="mt-1.5">
                <span className="font-semibold text-ink/70">Sources:</span> [1] PHLIL Bangladesh, Harvard Dataverse, DOI
                10.7910/DVN/5ECY83, CC0 1.0. [2] WFP Bangladesh / CPD, 2025, national fruit and vegetable loss band.
              </p>
              <p className="mt-1.5">
                <span className="font-semibold text-ink/70">Counterfactual:</span> the range is the published band adjusted by
                the risk score. It is not an observation of this batch.
              </p>
            </div>

            <div className="mt-4 flex items-end justify-between gap-4">
              <div className="font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-muted/70">
                Demo generated in the browser<br />
                {new Date().toISOString().slice(0, 19).replace("T", " ")} UTC
              </div>
              <span className="stamp">Not a verdict</span>
            </div>
          </div>
        </Card>

        <div className="space-y-5">
          <Card title="Export" subtitle="Client-side only. Nothing is uploaded.">
            <div className="grid gap-2">
              <Button variant="primary" onClick={() => window.print()}>
                <Printer size={15} /> Print this report
              </Button>
              <Button onClick={downloadJson}>
                <FileJson size={15} /> Download JSON
              </Button>
              <Button onClick={copySummary}>
                {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied summary" : "Copy summary"}
              </Button>
            </div>
            <p className="mt-3 text-[10.5px] leading-relaxed text-muted/80">
              The JSON carries the inputs, the outputs, the reason bits and both sources, so a reviewer can recompute the
              range without this interface.
            </p>
          </Card>

          <Card title="Evidence card" tag={<Badge tone="forest">sources</Badge>}>
            <div className="space-y-3">
              <div className="surface-flat p-3">
                <div className="text-[11.5px] font-semibold leading-snug text-ink">{PROVENANCE.phlil.name}</div>
                <div className="mt-1 text-[10.5px] text-muted">{PROVENANCE.phlil.host}</div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-ink/[0.05] px-1.5 py-0.5 font-mono text-[9.5px] text-ink/70">{PROVENANCE.phlil.doi}</span>
                  <EvidenceTag kind="REAL" />
                  <span className="font-mono text-[9px] text-muted">{PROVENANCE.phlil.licence}</span>
                </div>
              </div>
              <div className="surface-flat p-3">
                <div className="text-[11.5px] font-semibold leading-snug text-ink">{PROVENANCE.wfp.name}</div>
                <div className="mt-1 text-[10.5px] text-muted">{PROVENANCE.wfp.host}</div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-gold/10 px-1.5 py-0.5 font-mono text-[9.5px] text-[#7a5710]">{PROVENANCE.wfp.band}</span>
                  <EvidenceTag kind="REAL" />
                </div>
              </div>
            </div>
          </Card>

          <Card title="What this report is not" tag={<Badge tone="rust"><Stamp size={10} /> boundaries</Badge>}>
            <ul className="space-y-1.5 text-[11.5px] leading-relaxed text-muted">
              <li>· Not a measurement of this batch's spoilage.</li>
              <li>· Not a claim of loss avoided, income gained, or carbon saved.</li>
              <li>· Not a buyer commitment or a price.</li>
              <li>· Not a national or programme-wide result.</li>
            </ul>
          </Card>

          <div className="flex items-center gap-2 rounded-xl border border-line bg-paper/70 px-3.5 py-2.5 text-[10.5px] text-muted">
            <Download size={13} /> Static build · no backend, database or AI model · {engineLabel()}
          </div>
        </div>
      </div>
    </div>
  );
}

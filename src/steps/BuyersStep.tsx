import { Award, Ban, CheckCircle2, Route as RouteIcon, Snowflake, Truck } from "lucide-react";
import type { StepCtx } from "../lib/types";
import { Badge, Card, EvidenceTag, Notice } from "../components/primitives";
import { StepHeader } from "../components/StepHeader";
import { cn } from "../lib/utils";

const WEIGHTS = [
  { t: "Grade gate", d: "A buyer that does not accept the lot's grade is docked 18 points. It can still appear, ranked low, so the centre sees why." },
  { t: "Distance", d: "0.28 points per kilometre, capped at 45. Beyond about 160 km the distance penalty stops growing." },
  { t: "Cold-chain slot", d: "11 points off when the buyer has no cold chain, however close they are." },
  { t: "Grade quality", d: "Up to 6 points off for lower grades, on top of the gate." },
];

export function BuyersStep({ ctx }: { ctx: StepCtx }) {
  const { buyers, buyer, pickBuyer, inputs } = ctx;

  return (
    <div>
      <StepHeader
        step={4}
        eyebrow="Buyer match"
        title="Who takes it, and why that rank."
        lede="Every buyer is scored by the same rule: grade gate first, then distance, then cold-chain. The list is blunt about what is invented — all five buyers below are simulated, and no price is quoted anywhere."
        tags={<EvidenceTag kind="SIMULATED" className="ml-1" />}
      />

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-3">
          {buyers.map((b, i) => {
            const selected = b.id === buyer.id;
            const accepts = b.grades.includes(inputs.grade);
            return (
              <article
                key={b.id}
                className={cn(
                  "surface relative p-4 transition-all sm:p-5",
                  selected ? "border-forest/40 ring-1 ring-forest/15" : "hover:border-forest/25",
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      "num flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[15px] font-semibold",
                      i === 0 ? "bg-forest text-cream" : "bg-ink/[0.05] text-muted",
                    )}
                  >
                    {i + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[15px] font-semibold leading-tight text-ink">{b.name}</h3>
                      {i === 0 && (
                        <Badge tone="gold">
                          <Award size={10} /> top match
                        </Badge>
                      )}
                      {selected && <Badge tone="forest">selected</Badge>}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-muted">{b.kind}</div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Truck size={12} /> {b.distanceKm} km{b.crossRegion ? " effective" : ""}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Snowflake size={12} className={b.coldSlot ? "text-slate" : "text-muted/40"} />
                        {b.coldSlot ? "cold slot" : "no cold chain"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        {accepts ? <CheckCircle2 size={12} className="text-leaf" /> : <Ban size={12} className="text-rust" />}
                        grades {b.grades.map((g) => (g === 1 ? "A" : g === 2 ? "B" : "C")).join(", ")}
                      </span>
                    </div>

                    <p className="mt-2 text-[11.5px] leading-relaxed text-muted/90">{b.note}</p>
                    {b.crossRegion && (
                      <p className="mt-1 text-[10.5px] text-rust/80">Outside this centre's district: +480 km added to the match distance.</p>
                    )}

                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line/70">
                        <div
                          className={cn("h-full rounded-full", b.score >= 70 ? "bg-forest" : b.score >= 50 ? "bg-gold" : "bg-rust/70")}
                          style={{ width: `${b.score}%` }}
                        />
                      </div>
                      <span className="num w-11 text-right text-[12px] font-semibold text-ink">{b.score.toFixed(0)}</span>
                      <button
                        onClick={() => pickBuyer(b.id)}
                        className={cn(
                          "rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
                          selected ? "border-forest/30 bg-forest/[0.07] text-forest" : "border-line text-muted hover:border-forest/30 hover:text-forest",
                        )}
                      >
                        {selected ? "Selected" : "Route here"}
                      </button>
                    </div>
                  </div>
                </div>
                {!accepts && (
                  <p className="mt-2 border-t border-line/60 pt-2 text-[10.5px] text-rust/80">
                    Grade {inputs.grade === 1 ? "A" : inputs.grade === 2 ? "B" : "C"} is outside this buyer's book. It stays on the
                    list so the centre can see the gate, not so it looks like a real option.
                  </p>
                )}
              </article>
            );
          })}
        </div>

        <div className="space-y-5">
          <Card title="The matching rule" subtitle="One function, four terms, no hidden weights." tag={<EvidenceTag kind="SIMULATED" />}>
            <ul className="space-y-3">
              {WEIGHTS.map((w) => (
                <li key={w.t} className="border-b border-line/60 pb-3 last:border-0 last:pb-0">
                  <div className="text-[12.5px] font-semibold text-ink">{w.t}</div>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">{w.d}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 rounded-lg bg-ink/[0.03] px-3 py-2 font-mono text-[10px] leading-relaxed text-muted">
              score = clamp(100 − distance·0.28 − cold − gradeGate − gradeQuality, 0, 100)
            </p>
            <p className="mt-2 text-[10.5px] leading-relaxed text-muted/80">
              Computed by the same Rust module as the risk score, in the browser.
            </p>
          </Card>

          <Notice icon={<Ban size={14} className="mt-0.5 shrink-0" />}>
            <strong className="font-semibold">Deliberately absent: prices, commissions and commitments.</strong> This
            prototype does not invent a price per kilogram, a buyer margin, or a letter of intent. Those numbers arrive with
            real centre records or not at all.
          </Notice>

          <Card title="Selected buyer" tag={<Badge tone="forest"><RouteIcon size={10} /> route</Badge>}>
            <div className="text-[13px] font-semibold text-ink">{buyer.name}</div>
            <div className="mt-1 text-[11.5px] leading-relaxed text-muted">{buyer.note}</div>
            <dl className="mt-3 space-y-2 text-[11.5px]">
              {[
                ["Distance", `${buyer.distanceKm} km`],
                ["Cold chain", buyer.coldSlot ? "yes" : "no"],
                ["Grades accepted", buyer.grades.map((g) => (g === 1 ? "A" : g === 2 ? "B" : "C")).join(" / ")],
                ["Match score", buyer.score.toFixed(0)],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between border-b border-line/60 pb-1.5 last:border-0 last:pb-0">
                  <dt className="text-muted">{k}</dt>
                  <dd className="num text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { Camera, CloudOff, Database, Mic, Scale, Volume2, Weight } from "lucide-react";
import { BATCHES } from "../data/demo";
import type { StepCtx } from "../lib/types";
import { Button, Card, EvidenceTag, Notice, SliderRow, Stat } from "../components/primitives";import { StepHeader } from "../components/StepHeader";
import { cn } from "../lib/utils";

export function IntakeStep({ ctx }: { ctx: StepCtx }) {
  const { batch, inputs, update, pickBatch, offline } = ctx;
  const [speaking, setSpeaking] = useState(false);
  const loss = useMemo(() => ((batch.initialKg - batch.finalKg) / batch.initialKg) * 100, [batch]);

  const prompt = `ব্যাচের ওজন নিশ্চিত করুন। ${inputs.kg.toFixed(0)} কেজি, আর্দ্রতা ${inputs.moisture.toFixed(1)} শতাংশ, সংরক্ষণ ${inputs.days} দিন।`;

  function speak() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance(prompt);
    utterance.lang = "bn-BD";
    utterance.rate = 0.92;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div>
      <StepHeader
        step={1}
        eyebrow="Intake"
        title="Every batch starts as a weight."
        lede="A scale and a camera record the lot. The worker confirms storage days and condition with two taps or a Bangla voice prompt. This is the only step that writes anything — and in this build it writes to memory, nowhere else."
        tags={<EvidenceTag kind="REAL" className="ml-1" />}
      />

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <Card
            title="Batch ledger"
            subtitle="Seven measured rows from a Bangladesh drying-loss experiment. Pick one to load its weights."
            tag={<EvidenceTag kind="REAL" />}
            right={<span className="font-mono text-[10.5px] text-muted">{BATCHES.length} rows</span>}
          >
            <div className="-mx-2 overflow-x-auto">
              <table className="w-full min-w-[520px] border-separate border-spacing-y-1 text-left">
                <thead>
                  <tr className="label-xs">
                    <th className="px-2 pb-1 font-semibold">Lot</th>
                    <th className="px-2 pb-1 text-right font-semibold">In</th>
                    <th className="px-2 pb-1 text-right font-semibold">Out</th>
                    <th className="px-2 pb-1 text-right font-semibold">Mass loss</th>
                    <th className="px-2 pb-1 text-right font-semibold">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {BATCHES.map((b) => {
                    const active = b.id === batch.id;
                    return (
                      <tr
                        key={b.id}
                        onClick={() => pickBatch(b.id)}
                        tabIndex={0}
                        onKeyDown={(e) => e.key === "Enter" && pickBatch(b.id)}
                        className={cn(
                          "cursor-pointer text-[12.5px] transition-colors",
                          active ? "bg-forest/[0.07]" : "hover:bg-ink/[0.025]",
                        )}
                      >
                        <td className="rounded-l-lg px-2 py-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "h-2 w-2 shrink-0 rounded-full",
                                active ? "bg-forest" : "border border-ink/25 bg-transparent",
                              )}
                            />
                            <span className={cn("truncate", active ? "font-semibold text-ink" : "text-ink/75")}>{b.label}</span>
                          </div>
                        </td>
                        <td className="num px-2 py-2 text-right text-muted">{b.initialKg.toFixed(0)}</td>
                        <td className="num px-2 py-2 text-right text-muted">{b.finalKg.toFixed(0)}</td>
                        <td className="num px-2 py-2 text-right font-medium text-forest">{b.massLossPct.toFixed(1)}%</td>
                        <td className="num rounded-r-lg px-2 py-2 text-right text-muted">{b.grade === 1 ? "A" : b.grade === 2 ? "B" : "C"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 border-t border-line/70 pt-3 text-[11px] leading-relaxed text-muted/90">
              Source: PHLIL Bangladesh, Harvard Dataverse, DOI 10.7910/DVN/5ECY83, CC0 1.0. These are rice drying
              trials, not aggregation-centre fruit and vegetable lots. The national band used later is a different
              measure and is labelled as such.
            </p>
          </Card>

          <Card title="Centre inputs" subtitle="Drag anything. The risk score on the next step recomputes in Rust.">
            <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <SliderRow label="Graded kilograms" value={inputs.kg} min={100} max={800} step={10} unit="kg" onChange={(kg) => update({ kg })} format={(v) => v.toFixed(0)} />
              <SliderRow label="Moisture at intake" value={inputs.moisture} min={8} max={30} step={0.1} unit="%" onChange={(moisture) => update({ moisture })} format={(v) => v.toFixed(1)} hint="Safe-storage line sits at 14%." />
              <SliderRow label="Days in storage" value={inputs.days} min={0} max={14} step={1} unit="d" onChange={(days) => update({ days })} hint="Rule flags anything past day 3." />
              <SliderRow label="Store temperature" value={inputs.temp} min={20} max={40} step={0.5} unit="°C" onChange={(temp) => update({ temp })} format={(v) => v.toFixed(1)} />
              <SliderRow label="Store humidity" value={inputs.humidity} min={50} max={95} step={1} unit="%" onChange={(humidity) => update({ humidity })} />
              <SliderRow label="Falling-price index" value={inputs.priceIndex} min={0.85} max={1.1} step={0.01} unit="" onChange={(priceIndex) => update({ priceIndex })} format={(v) => v.toFixed(2)} hint="1.00 = flat. Below 0.98 flags falling value." />
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <div className="surface overflow-hidden bg-forest p-0 text-cream">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-cream/70">
                <Scale size={13} /> scale RF-02
              </span>
              <span className="rounded-full border border-gold/40 px-2 py-[3px] font-mono text-[9px] uppercase tracking-[0.14em] text-gold">
                simulated
              </span>
            </div>
            <div className="px-5 pb-5 pt-6">
              <div className="flex items-end gap-2">
                <Weight size={22} className="mb-2 text-gold" />
                <span className="num text-[46px] font-semibold leading-none">{inputs.kg.toFixed(1)}</span>
                <span className="mb-1 text-[15px] text-cream/60">kg</span>
              </div>
              <div className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-cream/50">stable · zeroed · lot {batch.centreId}</div>

              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
                {[
                  { k: "Temp", v: `${inputs.temp.toFixed(1)}°` },
                  { k: "RH", v: `${inputs.humidity.toFixed(0)}%` },
                  { k: "Door", v: "closed" },
                ].map((s) => (
                  <div key={s.k}>
                    <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-cream/45">{s.k}</div>
                    <div className="num mt-0.5 text-[14px] text-cream/90">{s.v}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-lg bg-white/[0.06] px-3 py-2 text-[10.5px] leading-snug text-cream/65">
                <Camera size={13} className="shrink-0 text-gold/80" />
                Grade capture preview available in Phase 2. No sensor is connected in this build.
              </div>
            </div>
          </div>

          <Card title="Bangla voice prompt" subtitle="Low-literacy input path, browser speech." tag={<EvidenceTag kind="SIMULATED" />}>
            <div className="rounded-xl border border-line bg-cream/60 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                <Mic size={12} /> bn-BD
              </div>
              <p lang="bn" className="text-[14px] leading-relaxed text-ink/85">
                {prompt}
              </p>
            </div>
            <Button onClick={speak} className="mt-3 w-full" variant={speaking ? "primary" : "secondary"}>
              <Volume2 size={15} /> {speaking ? "Speaking…" : "শুনুন · Listen"}
            </Button>
            <p className="mt-2 text-[10.5px] leading-snug text-muted/80">
              Uses the browser's built-in Bangla voice. No audio is recorded, transmitted, or stored.
            </p>
          </Card>

          <div
            className={cn(
              "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[11.5px] leading-relaxed",
              offline ? "border-gold/30 bg-gold/[0.08] text-[#6f5211]" : "border-line bg-paper/60 text-muted",
            )}
          >
            {offline ? <CloudOff size={16} className="mt-0.5 shrink-0" /> : <Database size={16} className="mt-0.5 shrink-0" />}
            <div>
              {offline ? (
                <>
                  <strong className="font-semibold">Offline queue · 3 writes waiting.</strong> The intake form queues locally and
                  syncs when the link returns. Simulated in this build; the queue lives in memory only.
                </>
              ) : (
                <>
                  <strong className="font-semibold">Online.</strong> Writes would sync immediately. In this prototype nothing
                  leaves the browser and the "sync" is a state toggle.
                </>
              )}
            </div>
          </div>

          <Notice icon={<Weight size={14} className="mt-0.5 shrink-0" />}>
            Hardware shown here is stage dressing for the demo: a scale, a camera rig and two sensors. None of them exist
            in this build, and no hardware claim is made until Phase 2.
          </Notice>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Lot" value={batch.centreId} sub={`${batch.centreName}, ${batch.district}`} />
        <Stat label="Measured mass loss" value={loss.toFixed(1)} unit="%" sub="from the PHLIL row" tone="forest" />
        <Stat label="Storage" value={String(inputs.days)} unit="days" sub="worker-confirmed input" />
        <Stat label="Mode" value={offline ? "Offline" : "Online"} sub="queue behaviour is simulated" tone={offline ? "gold" : "ink"} />
      </div>
    </div>
  );
}

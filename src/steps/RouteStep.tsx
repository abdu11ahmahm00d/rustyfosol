import { Clock, MapPin, Navigation, Snowflake, WifiOff } from "lucide-react";
import type { StepCtx } from "../lib/types";
import { Badge, Card, EvidenceTag, Notice } from "../components/primitives";
import { StepHeader } from "../components/StepHeader";
import { NetworkMap } from "../components/charts";
import { cn } from "../lib/utils";

export function RouteStep({ ctx }: { ctx: StepCtx }) {
  const { batch, buyer, offline } = ctx;
  const eta = Math.round(buyer.distanceKm * 2.2);
  const legs = [
    { t: "Weigh-out", d: `${batch.centreName} centre · ${batch.district}`, time: "T+0", icon: MapPin },
    { t: "Line-haul", d: `Centre → ${batch.district === "Kurigram" ? "Kurigram" : "Cox's Bazar"} hub`, time: `T+${Math.round(eta * 0.45)}m`, icon: Navigation },
    { t: "Handover", d: `${buyer.name}${buyer.coldSlot ? " · cold slot" : ""}`, time: `T+${eta}m`, icon: buyer.coldSlot ? Snowflake : MapPin },
  ];

  return (
    <div>
      <StepHeader
        step={5}
        eyebrow="Route"
        title="One line across the network."
        lede="From the centre node to the selected buyer, through the nearest hub. The map is schematic — positions are generated for the demo, not GPS, and the vehicles are not real."
        tags={<EvidenceTag kind="SIMULATED" className="ml-1" />}
      />

      <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card
          title="Aggregation network"
          subtitle="62 centres in Cox's Bazar, 4 in Kurigram. Node positions are abstract."
          tag={<EvidenceTag kind="SIMULATED" />}
          right={<Badge tone="gold">{batch.centreId}</Badge>}
        >
          <NetworkMap centreId={batch.centreId} buyerId={buyer.id} />
        </Card>

        <div className="space-y-5">
          <Card title="Route sheet" tag={<EvidenceTag kind="ILLUSTRATIVE" />}>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-[13px] font-semibold text-ink">{batch.centreName} → {buyer.name}</div>
                <div className="mt-0.5 text-[11px] text-muted">{buyer.kind}</div>
              </div>
              <div className="num shrink-0 rounded-lg bg-forest/[0.06] px-2.5 py-1.5 text-right">
                <div className="text-[16px] font-semibold leading-none text-forest">{buyer.distanceKm}</div>
                <div className="text-[9px] uppercase tracking-widest text-muted">km</div>
              </div>
            </div>

            <ol className="relative space-y-4 pl-6">
              <span className="absolute bottom-2 left-[9px] top-2 w-px bg-line" />
              {legs.map((l, i) => {
                const Icon = l.icon;
                return (
                  <li key={l.t} className="relative">
                    <span
                      className={cn(
                        "absolute -left-6 top-0 flex h-[18px] w-[18px] items-center justify-center rounded-full border",
                        i === legs.length - 1 ? "border-forest bg-forest text-cream" : "border-line bg-paper text-muted",
                      )}
                    >
                      <Icon size={10} />
                    </span>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[12px] font-medium text-ink">{l.t}</span>
                      <span className="num text-[10.5px] text-muted">{l.time}</span>
                    </div>
                    <div className="text-[10.5px] leading-snug text-muted/85">{l.d}</div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-4 flex items-center gap-2 rounded-lg border border-line bg-cream/50 px-3 py-2 text-[11px] text-muted">
              <Clock size={13} /> Estimated {eta} minutes. Travel model is a fixed 2.2 min/km, not a live route.
            </div>
          </Card>

          <Notice icon={<WifiOff size={14} className="mt-0.5 shrink-0" />}>
            <strong className="font-semibold">Offline-first:</strong> the last known buyer list and route card are cached on
            the device, so a centre with no signal still knows where the lot goes. {offline ? "Offline mode is on: the queue is holding 3 writes." : "Toggle offline in the header to see the queue behaviour."}
          </Notice>

          <Card title="What the map is not" tag={<Badge tone="slate">schematic</Badge>}>
            <ul className="space-y-1.5 text-[11.5px] leading-relaxed text-muted">
              <li>· Not a geographic map, and not to scale.</li>
              <li>· Not a live vehicle feed or a driver assignment.</li>
              <li>· Not a claim that a buyer has agreed to receive this lot.</li>
              <li>· Centre counts come from WFP and FAO programme material; the positions do not.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { useMemo } from "react";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { Factor } from "../lib/engine";
import { BUYER_POINTS, HUBS, NETWORK, type Batch } from "../data/demo";
import { cn } from "../lib/utils";

export function RiskGauge({ value, size = 240 }: { value: number; size?: number }) {
  const r = 92;
  const cx = 120;
  const cy = 118;
  const start = Math.PI;
  const sweep = Math.PI;
  const clamped = Math.min(99.9, Math.max(0, value));
  const angle = start + (clamped / 100) * sweep;
  const x = cx + r * Math.cos(angle);
  const y = cy + r * Math.sin(angle);
  const large = clamped > 50 ? 1 : 0;
  const color = value < 30 ? "#2c6b4f" : value < 60 ? "#b0822c" : "#a24a2a";
  const label = value < 30 ? "low" : value < 60 ? "elevated" : "critical";
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const progress = `M ${cx - r} ${cy} A ${r} ${r} 0 ${large} 1 ${x} ${y}`;

  return (
    <div className="flex flex-col items-center" style={{ width: "100%", maxWidth: size }}>
      <svg viewBox="0 0 240 150" className="w-full" role="img" aria-label={`Risk score ${value} of 100, ${label}`}>
        <path d={arc} fill="none" stroke="#e9e0cd" strokeWidth="14" strokeLinecap="round" />
        <path d={progress} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" />
        {[0, 25, 50, 75, 100].map((t) => {
          const a = start + (t / 100) * sweep;
          const x1 = cx + (r - 16) * Math.cos(a);
          const y1 = cy + (r - 16) * Math.sin(a);
          const x2 = cx + (r - 9) * Math.cos(a);
          const y2 = cy + (r - 9) * Math.sin(a);
          return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#b9ad94" strokeWidth="1.5" />;
        })}
        <text x={cx} y={cy - 14} textAnchor="middle" className="num" fontSize="44" fontWeight="600" fill="#15251c">
          {value.toFixed(1)}
        </text>
        <text x={cx} y={cy + 6} textAnchor="middle" fontSize="10" letterSpacing="2.4" fill="#5d6b60">
          RISK / 100
        </text>
        <text x={cx} y={cy + 30} textAnchor="middle" fontSize="13" fontWeight="600" fill={color} letterSpacing="0.4">
          {label.toUpperCase()}
        </text>
      </svg>
      <div className="-mt-1 flex w-full justify-between px-1 text-[10px] font-medium uppercase tracking-widest text-muted/70">
        <span>safe</span>
        <span>act</span>
        <span>dispatch</span>
      </div>
    </div>
  );
}

export function FactorBars({ factors }: { factors: Factor[] }) {
  return (
    <ul className="space-y-3">
      {factors.map((f) => (
        <li key={f.key}>
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <span className={cn("text-[12.5px]", f.active ? "font-medium text-ink" : "text-muted")}>{f.label}</span>
            <span className={cn("num text-[12px]", f.active ? "font-semibold text-forest" : "text-muted")}>
              +{f.points.toFixed(1)}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-line/70">
            <div
              className={cn("h-full rounded-full transition-all duration-500", f.active ? "bg-forest" : "bg-ink/20")}
              style={{ width: `${Math.max(2, (f.points / 26) * 100)}%` }}
            />
          </div>
          <p className="mt-1 text-[10.5px] leading-snug text-muted/80">{f.detail}</p>
        </li>
      ))}
    </ul>
  );
}

export function LossBandBar({ low, high, measured, published = [25, 40] }: { low: number; high: number; measured?: number; published?: [number, number] }) {
  const scaleMax = 50;
  const left = (v: number) => `${(v / scaleMax) * 100}%`;
  const width = (a: number, b: number) => `${((b - a) / scaleMax) * 100}%`;

  return (
    <div>
      <div className="relative mt-6 h-[62px]">
        <div className="absolute inset-x-0 top-0 h-9 rounded-md bg-ink/[0.035]" />
        <div
          className="absolute top-0 h-9 rounded-md border border-gold/40 bg-gold/[0.16]"
          style={{ left: left(published[0]), width: width(published[0], published[1]) }}
        />
        <div
          className="absolute top-0 h-9 rounded-md bg-forest/85 shadow-sm"
          style={{ left: left(low), width: width(low, high) }}
        />
        <div className="absolute -top-[18px] text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#7a5710]" style={{ left: left(25) }}>
          published band 25–40
        </div>
        {measured !== undefined && (
          <>
            <div className="absolute -top-1 h-[44px] w-[2px] bg-rust" style={{ left: left(measured) }} />
            <div className="absolute top-[44px] -translate-x-1/2 whitespace-nowrap font-mono text-[10px] text-rust" style={{ left: left(measured) }}>
              measured {measured.toFixed(1)}%
            </div>
          </>
        )}
        <div className="absolute top-[44px] font-mono text-[10px] text-forest" style={{ left: left(low) }}>
          {low.toFixed(1)}%
        </div>
        <div className="absolute top-[44px] -translate-x-full font-mono text-[10px] text-forest" style={{ left: left(high) }}>
          {high.toFixed(1)}%
        </div>
      </div>
      <div className="mt-2 flex justify-between border-t border-line/80 pt-1.5 font-mono text-[9.5px] text-muted/70">
        {[0, 10, 20, 30, 40, 50].map((t) => (
          <span key={t}>{t}%</span>
        ))}
      </div>
    </div>
  );
}

export function TrendChart({ labels, values, band = [25, 40] }: { labels: string[]; values: number[]; band?: [number, number] }) {
  const w = 360;
  const h = 150;
  const pad = { l: 26, r: 10, t: 12, b: 22 };
  const max = 45;
  const x = (i: number) => pad.l + (i / (labels.length - 1)) * (w - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (h - pad.t - pad.b);

  const points = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const area = `${x(0)},${h - pad.b} ${points} ${x(values.length - 1)},${h - pad.b}`;

  const delta = values[values.length - 1] - values[0];
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="text-[12px] text-muted">Verified loss %, monitored centre, eight weeks</div>
        <div className={cn("flex items-center gap-1 text-[12px] font-semibold", delta < 0 ? "text-leaf" : "text-rust")}>
          {delta < 0 ? <ArrowDownRight size={14} /> : delta > 0 ? <ArrowUpRight size={14} /> : <Minus size={14} />}
          {Math.abs(delta).toFixed(1)} pts
        </div>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Illustrative loss trend">
        {[0, 15, 30, 45].map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke="#e6dcc7" strokeWidth="1" />
            <text x={pad.l - 5} y={y(t) + 3} textAnchor="end" fontSize="8.5" fill="#8a948a">
              {t}
            </text>
          </g>
        ))}
        <rect x={pad.l} y={y(band[1])} width={w - pad.l - pad.r} height={y(band[0]) - y(band[1])} fill="rgba(176,130,44,0.10)" />
        <polygon points={area} fill="rgba(44,107,79,0.12)" />
        <polyline points={points} fill="none" stroke="#2c6b4f" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
        {values.map((v, i) => (
          <circle key={i} cx={x(i)} cy={y(v)} r="2.8" fill="#fffcf5" stroke="#2c6b4f" strokeWidth="1.8" />
        ))}
        {labels.map((l, i) => (
          <text key={l} x={x(i)} y={h - 6} textAnchor="middle" fontSize="8.5" fill="#8a948a">
            {l}
          </text>
        ))}
      </svg>
      <div className="mt-1 flex items-center gap-4 text-[10px] text-muted/80">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-forest" /> verified loss
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-3 rounded-sm bg-gold/40" /> published 25–40% band
        </span>
      </div>
    </div>
  );
}

export function BatchBars({ batches, activeId, onSelect, highFor }: { batches: Batch[]; activeId: string; onSelect: (id: string) => void; highFor: (b: Batch) => number }) {
  const max = 50;
  return (
    <ul className="space-y-2">
      {batches.map((b) => {
        const v = highFor(b);
        const active = b.id === activeId;
        return (
          <li key={b.id}>
            <button
              onClick={() => onSelect(b.id)}
              className={cn(
                "group grid w-full grid-cols-[1fr_auto] items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors",
                active ? "bg-forest/[0.06]" : "hover:bg-ink/[0.03]",
              )}
            >
              <div>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className={cn("text-[11.5px]", active ? "font-semibold text-ink" : "text-muted")}>{b.label}</span>
                  <span className="num text-[10.5px] text-muted">{v.toFixed(1)}%</span>
                </div>
                <div className="relative h-1.5 overflow-hidden rounded-full bg-line/70">
                  <div
                    className={cn("h-full rounded-full", active ? "bg-forest" : "bg-leaf/40 group-hover:bg-leaf/60")}
                    style={{ width: `${(v / max) * 100}%` }}
                  />
                  <div className="absolute inset-y-0 w-px bg-rust/70" style={{ left: `${(40 / max) * 100}%` }} />
                </div>
              </div>
              <span className={cn("num text-[10px]", active ? "text-forest" : "text-muted/50")}>{b.massLossPct.toFixed(1)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function NetworkMap({
  centreId,
  buyerId,
  showAll = true,
}: {
  centreId: string;
  buyerId: string;
  showAll?: boolean;
}) {
  const centre = useMemo(() => NETWORK.find((n) => n.id === centreId) ?? NETWORK[0], [centreId]);
  const buyer = BUYER_POINTS[buyerId] ?? BUYER_POINTS["b-cold-depot"];
  const fromHub = HUBS[centre.region];
  const toHub = HUBS[buyerId === "b-kurigram-depot" ? "kurigram" : "cxb"];
  const legs = [centre, { x: fromHub.x, y: fromHub.y }, ...(fromHub === toHub ? [] : [{ x: toHub.x, y: toHub.y }]), { x: buyer.x, y: buyer.y }];
  const route = legs.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div>
      <svg viewBox="0 0 660 360" className="w-full rounded-xl bg-[#f8f4e9]" role="img" aria-label="Abstract aggregation-centre network with a simulated route">
        <defs>
          <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="rgba(21,37,28,0.08)" />
          </pattern>
        </defs>
        <rect width="660" height="360" fill="url(#dots)" />
        <ellipse cx="205" cy="205" rx="150" ry="118" fill="rgba(44,107,79,0.05)" stroke="rgba(44,107,79,0.14)" strokeDasharray="4 5" />
        <ellipse cx="520" cy="92" rx="66" ry="52" fill="rgba(176,130,44,0.06)" stroke="rgba(176,130,44,0.22)" strokeDasharray="4 5" />

        <text x="205" y="322" textAnchor="middle" fontSize="9.5" letterSpacing="2" fill="#6b7669">
          COX'S BAZAR · 62 CENTRES
        </text>
        <text x="520" y="160" textAnchor="middle" fontSize="9.5" letterSpacing="2" fill="#8a6d28">
          KURIGRAM · 4
        </text>

        {NETWORK.filter((n) => showAll || n.id === centre.id).map((n) => {
          const active = n.id === centre.id;
          return (
            <g key={n.id}>
              {active && (
                <>
                  <circle cx={n.x} cy={n.y} r="13" fill="none" stroke="#a24a2a" strokeWidth="1.4" className="pulse-ring" />
                  <circle cx={n.x} cy={n.y} r="6.5" fill="#a24a2a" />
                </>
              )}
              {!active && <circle cx={n.x} cy={n.y} r="2.6" fill={n.region === "cxb" ? "#2c6b4f" : "#b0822c"} opacity="0.65" />}
            </g>
          );
        })}

        {Object.values(HUBS).map((h) => (
          <g key={h.label}>
            <rect x={h.x - 5} y={h.y - 5} width="10" height="10" rx="2" fill="#103c2c" transform={`rotate(45 ${h.x} ${h.y})`} />
            <text x={h.x + 10} y={h.y - 8} fontSize="9" fill="#103c2c" fontWeight="600">
              {h.label}
            </text>
          </g>
        ))}

        <polyline points={route} fill="none" stroke="rgba(162,74,42,0.25)" strokeWidth="7" strokeLinejoin="round" />
        <polyline points={route} fill="none" stroke="#a24a2a" strokeWidth="2" strokeLinejoin="round" className="route-line" />

        <g>
          <rect x={buyer.x - 7} y={buyer.y - 7} width="14" height="14" rx="2" fill="#fffcf5" stroke="#a24a2a" strokeWidth="2" transform={`rotate(45 ${buyer.x} ${buyer.y})`} />
          <text x={buyer.x + 12} y={buyer.y + 3} fontSize="9.5" fill="#7c3a20" fontWeight="600">
            buyer
          </text>
        </g>
      </svg>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[10.5px] text-muted">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-forest" /> centre (real count, abstract position)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rotate-45 bg-forest" /> hub
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-4 rounded-sm bg-rust" /> route (simulated)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rotate-45 border-2 border-rust bg-paper" /> buyer (simulated)
          </span>
        </div>
        <span className="font-mono text-[10px] text-muted/70">not geo-accurate</span>
      </div>
    </div>
  );
}

export function Reasoning({ title, children, tone = "gold" }: { title: string; children: React.ReactNode; tone?: "gold" | "rust" }) {
  return (
    <div className={cn("rounded-xl border px-3.5 py-3", tone === "gold" ? "border-gold/25 bg-gold/[0.06]" : "border-rust/20 bg-rust/[0.05]")}>
      <div className={cn("mb-1 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em]", tone === "gold" ? "text-[#7a5710]" : "text-rust")}>
        <AlertTriangle size={12} />
        {title}
      </div>
      <div className="text-[12px] leading-relaxed text-ink/75">{children}</div>
    </div>
  );
}

import { type ReactNode, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "../lib/utils";

type Tone = "neutral" | "forest" | "gold" | "rust" | "slate" | "ghost";

const toneMap: Record<Tone, string> = {
  neutral: "bg-ink/[0.04] text-ink/70 border-ink/10",
  forest: "bg-forest/[0.07] text-forest border-forest/15",
  gold: "bg-gold/[0.10] text-[#7d5b12] border-gold/25",
  rust: "bg-rust/[0.08] text-rust border-rust/20",
  slate: "bg-slate/[0.08] text-slate border-slate/20",
  ghost: "bg-transparent text-muted border-line",
};

export function Badge({ children, tone = "neutral", className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-[3px] text-[10.5px] font-semibold uppercase tracking-[0.12em]",
        toneMap[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const evidenceMap = {
  REAL: "bg-leaf/[0.09] text-leaf border-leaf/25",
  SIMULATED: "bg-gold/[0.13] text-[#7a5710] border-gold/30",
  DERIVED: "bg-slate/[0.09] text-slate border-slate/25",
  ILLUSTRATIVE: "bg-rust/[0.08] text-rust border-rust/25",
} as const;

export function EvidenceTag({ kind, className }: { kind: keyof typeof evidenceMap; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[5px] border px-1.5 py-[2px] font-mono text-[9.5px] font-semibold uppercase leading-none tracking-[0.14em]",
        evidenceMap[kind],
        className,
      )}
    >
      {kind}
    </span>
  );
}

export function Card({
  children,
  className,
  title,
  subtitle,
  right,
  tag,
  as = "section",
}: {
  children: ReactNode;
  className?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  right?: ReactNode;
  tag?: ReactNode;
  as?: "section" | "div" | "article";
}) {
  const Tag = as;
  return (
    <Tag className={cn("surface p-5 sm:p-6", className)}>
      {(title || right) && (
        <header className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {title && <h3 className="text-[17px] font-semibold leading-tight text-ink">{title}</h3>}
              {tag}
            </div>
            {subtitle && <p className="mt-1 text-[13px] leading-relaxed text-muted">{subtitle}</p>}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </header>
      )}
      {children}
    </Tag>
  );
}

export function Stat({
  label,
  value,
  unit,
  sub,
  tone = "ink",
}: {
  label: string;
  value: string;
  unit?: string;
  sub?: string;
  tone?: "ink" | "forest" | "gold" | "rust";
}) {
  const color = { ink: "text-ink", forest: "text-forest", gold: "text-[#8a6414]", rust: "text-rust" }[tone];
  return (
    <div className="surface-flat px-4 py-3.5">
      <div className="label-xs mb-1.5">{label}</div>
      <div className={cn("num text-[26px] font-semibold leading-none", color)}>
        {value}
        {unit && <span className="ml-1 text-[13px] font-normal text-muted">{unit}</span>}
      </div>
      {sub && <div className="mt-1.5 text-[11.5px] leading-snug text-muted">{sub}</div>}
    </div>
  );
}

export function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
  hint,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
  hint?: string;
  format?: (v: number) => string;
}) {
  return (
    <label className="block">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-[12.5px] font-medium text-ink/80">{label}</span>
        <span className="num text-[13px] font-semibold text-forest">
          {format ? format(value) : value}
          {unit && <span className="ml-0.5 text-[10.5px] font-normal text-muted">{unit}</span>}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-[#2c6b4f]"
        style={{
          background: `linear-gradient(90deg, #2c6b4f ${((value - min) / (max - min)) * 100}%, #e2d7c0 ${((value - min) / (max - min)) * 100}%)`,
        }}
      />
      {hint && <div className="mt-1 text-[10.5px] leading-snug text-muted/80">{hint}</div>}
    </label>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  icon,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-[11.5px] font-medium transition-colors",
        checked ? "border-forest/30 bg-forest/[0.07] text-forest" : "border-line bg-transparent text-muted hover:text-ink",
      )}
    >
      {icon}
      <span>{label}</span>
      <span className={cn("relative h-3.5 w-6 rounded-full transition-colors", checked ? "bg-forest" : "bg-ink/15")}>
        <span
          className={cn(
            "absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white transition-all",
            checked ? "left-[13px]" : "left-0.5",
          )}
        />
      </span>
    </button>
  );
}

export function Button({
  children,
  onClick,
  variant = "secondary",
  className,
  disabled,
  type = "button",
  "aria-label": ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
  "aria-label"?: string;
}) {
  const styles = {
    primary: "bg-forest text-cream hover:bg-[#0b2f22] shadow-sm",
    secondary: "border border-line bg-paper text-ink hover:border-forest/30 hover:bg-forest/[0.04]",
    ghost: "text-muted hover:text-ink hover:bg-ink/[0.04]",
  }[variant];
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-[12.5px] font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40",
        styles,
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-6" onClick={onClose}>
      <div
        className="surface max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-b-none p-6 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-6">
          <h2 className="text-[22px] font-semibold text-ink">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-ink/5 hover:text-ink" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Notice({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-gold/25 bg-gold/[0.07] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#6f5211]">
      {icon}
      <div>{children}</div>
    </div>
  );
}

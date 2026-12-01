import { type ReactNode } from "react";

export function StepHeader({
  step,
  eyebrow,
  title,
  lede,
  tags,
}: {
  step: number;
  eyebrow: string;
  title: string;
  lede: string;
  tags?: ReactNode;
}) {
  return (
    <header className="reveal mb-6">
      <div className="mb-2 flex flex-wrap items-center gap-3">
        <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-forest/70">
          {String(step).padStart(2, "0")} / 07
        </span>
        <span className="h-px w-8 bg-forest/30" />
        <span className="label-xs">{eyebrow}</span>
        {tags}
      </div>
      <h1 className="max-w-[22ch] text-[34px] font-semibold leading-[1.08] text-ink sm:max-w-[30ch] sm:text-[40px]">{title}</h1>
      <p className="mt-3 max-w-[62ch] text-[14px] leading-relaxed text-muted">{lede}</p>
    </header>
  );
}

export function Split({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
      <div className="space-y-5">{children}</div>
      <div className="space-y-5">{aside}</div>
    </div>
  );
}

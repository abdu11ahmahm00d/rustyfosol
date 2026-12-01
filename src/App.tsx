import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CircleHelp,
  CloudOff,
  Pause,
  Play,
  RotateCcw,
  Scale,
  ScanLine,
  ShieldCheck,
  Stamp,
  Truck,
  Wifi,
  Wheat,
  FileText,
  Gauge,
  Route as RouteIcon,
  ChartNoAxesCombined,
} from "lucide-react";
import { BATCHES, BUYERS, type Batch } from "./data/demo";
import { compute, loadEngine, scoreBuyer } from "./lib/engine";
import { inputsFromBatch } from "./lib/batch";
import type { Inputs } from "./lib/engine";
import type { Lang, ScoredBuyer, StepCtx } from "./lib/types";
import { cn } from "./lib/utils";
import { Badge, Button, EvidenceTag, Modal } from "./components/primitives";
import { IntakeStep } from "./steps/IntakeStep";
import { RiskStep } from "./steps/RiskStep";
import { VerifyStep } from "./steps/VerifyStep";
import { BuyersStep } from "./steps/BuyersStep";
import { RouteStep } from "./steps/RouteStep";
import { ImpactStep } from "./steps/ImpactStep";
import { ReportStep } from "./steps/ReportStep";

const STEPS = [
  { key: "intake", en: "Intake", bn: "গ্রহণ", icon: Scale, hint: "weigh-in and inputs" },
  { key: "risk", en: "Risk score", bn: "ঝুঁকি", icon: Gauge, hint: "Rust rule engine" },
  { key: "verify", en: "Verification", bn: "যাচাই", icon: ShieldCheck, hint: "loss range + maths" },
  { key: "buyers", en: "Buyer match", bn: "ক্রেতা", icon: Truck, hint: "ranked, simulated" },
  { key: "route", en: "Route", bn: "রুট", icon: RouteIcon, hint: "network map" },
  { key: "impact", en: "Impact", bn: "প্রভাব", icon: ChartNoAxesCombined, hint: "programme roll-up" },
  { key: "report", en: "Report", bn: "প্রতিবেদন", icon: FileText, hint: "audit-ready page" },
] as const;

const COPY = {
  en: {
    tour: "Guided tour",
    stop: "Stop tour",
    offline: "Offline",
    online: "Online",
    prev: "Back",
    next: "Next step",
    finish: "Finish at report",
    batch: "Working batch",
    engine: "Rust engine",
    about: "About this prototype",
    notice: "Prototype preview — operational data is simulated. No backend, database or AI model runs here.",
    real: "What is real?",
    rail: "Walkthrough",
  },
  bn: {
    tour: "গাইডেড ট্যুর",
    stop: "ট্যুর থামান",
    offline: "অফলাইন",
    online: "অনলাইন",
    prev: "পেছনে",
    next: "পরের ধাপ",
    finish: "রিপোর্টে শেষ করুন",
    batch: "বর্তমান ব্যাচ",
    engine: "রাস্ট ইঞ্জিন",
    about: "প্রোটোটাইপ সম্পর্কে",
    notice: "প্রোটোটাইপ প্রিভিউ — সব পরিচালন তথ্য সিমুলেটেড। কোনো ব্যাকএন্ড, ডেটাবেস বা এআই মডেল চলে না।",
    real: "কী আসল?",
    rail: "ওয়াকথ্রু",
  },
} as const;

export default function App() {
  const [step, setStep] = useState(0);
  const [batchId, setBatchId] = useState(BATCHES[0].id);
  const [inputs, setInputs] = useState<Inputs>(() => inputsFromBatch(BATCHES[0]));
  const [buyerId, setBuyerId] = useState(BUYERS[0].id);
  const [lang, setLang] = useState<Lang>("en");
  const [offline, setOffline] = useState(false);
  const [about, setAbout] = useState(false);
  const [touring, setTouring] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const visited = useRef<Set<number>>(new Set([0]));

  useEffect(() => {
    let alive = true;
    loadEngine().then(() => alive && setEngineReady(true));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    visited.current.add(step);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  useEffect(() => {
    if (!touring) return;
    if (step >= STEPS.length - 1) {
      setTouring(false);
      return;
    }
    const t = setTimeout(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 9000);
    return () => clearTimeout(t);
  }, [touring, step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") setStep((s) => Math.min(s + 1, STEPS.length - 1));
      if (e.key === "ArrowLeft") setStep((s) => Math.max(s - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const batch = useMemo<Batch>(() => BATCHES.find((b) => b.id === batchId) ?? BATCHES[0], [batchId]);
  const result = useMemo(() => compute(inputs), [inputs, engineReady]);
  const buyers = useMemo<ScoredBuyer[]>(() => {
    const batchRegion = batch.district === "Kurigram" ? "kurigram" : "cxb";
    return BUYERS.map((b) => {
      const crossRegion = b.region !== batchRegion;
      const distanceKm = crossRegion ? b.distanceKm + 480 : b.distanceKm;
      return { ...b, distanceKm, crossRegion, score: scoreBuyer(inputs, { ...b, distanceKm }) };
    }).sort((a, b) => b.score - a.score);
  }, [inputs, batch]);
  const buyer = buyers.find((b) => b.id === buyerId) ?? buyers[0];

  const t = COPY[lang];

  function pickBatch(id: string) {
    const next = BATCHES.find((b) => b.id === id);
    if (!next) return;
    setBatchId(id);
    setInputs(inputsFromBatch(next));
  }

  function update(patch: Partial<Inputs>) {
    setInputs((prev) => ({ ...prev, ...patch }));
  }

  const ctx: StepCtx = {
    batch,
    inputs,
    result,
    update,
    pickBatch,
    buyers,
    buyer,
    pickBuyer: setBuyerId,
    lang,
    offline,
    go: setStep,
  };

  const StepBody = [IntakeStep, RiskStep, VerifyStep, BuyersStep, RouteStep, ImpactStep, ReportStep][step];

  return (
    <div className="min-h-screen pb-16">
      <header className="no-print sticky top-0 z-40 border-b border-line/80 bg-cream/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-cream shadow-sm">
              <Wheat size={19} strokeWidth={1.7} />
            </span>
            <div className="min-w-0">
              <div className="font-mono text-[13px] font-semibold leading-none tracking-[0.2em] text-ink">RUSTYFOSOL</div>
              <div className="mt-1 truncate text-[10.5px] uppercase tracking-[0.13em] text-muted">loss-verification grid · demo</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center rounded-full border border-line bg-paper/70 p-0.5 sm:flex" role="group" aria-label="Language">
              <button
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
                className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors", lang === "en" ? "bg-forest text-cream" : "text-muted hover:text-ink")}
              >
                EN
              </button>
              <button
                onClick={() => setLang("bn")}
                aria-pressed={lang === "bn"}
                className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors", lang === "bn" ? "bg-forest text-cream" : "text-muted hover:text-ink")}
              >
                বাংলা
              </button>
            </div>

            <button
              onClick={() => setOffline(!offline)}
              aria-pressed={offline}
              className={cn(
                "hidden items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors md:inline-flex",
                offline ? "border-gold/40 bg-gold/10 text-[#6f5211]" : "border-line text-muted hover:text-ink",
              )}
            >
              {offline ? <CloudOff size={13} /> : <Wifi size={13} />}
              {offline ? t.offline : t.online}
            </button>

            <Button
              variant={touring ? "primary" : "secondary"}
              onClick={() => setTouring(!touring)}
              className="px-3 py-2"
              aria-label={touring ? t.stop : t.tour}
            >
              {touring ? <Pause size={14} /> : <Play size={14} />}
              <span className="hidden sm:inline">{touring ? t.stop : t.tour}</span>
            </Button>

            <button
              onClick={() => setAbout(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-2 text-[11.5px] font-medium text-muted transition-colors hover:border-forest/30 hover:text-ink"
              aria-label={t.about}
            >
              <CircleHelp size={14} />
              <span className="hidden lg:inline">{t.about}</span>
            </button>
          </div>
        </div>
        {touring && (
          <div className="h-0.5 w-full bg-line">
            <div className="h-full bg-forest transition-all duration-700" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
        )}
      </header>

      <div className="no-print border-b border-gold/20 bg-gold/[0.07]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11.5px] text-[#6f5211] sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Stamp size={13} className="shrink-0" />
            <span>{t.notice}</span>
          </div>
          <button onClick={() => setAbout(true)} className="inline-flex items-center gap-1 font-semibold underline decoration-gold/40 underline-offset-2 hover:decoration-gold">
            <CircleHelp size={12} /> {t.real}
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-7">
          <aside className="no-print hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <div className="flex items-center justify-between px-1">
                <span className="label-xs">{t.rail}</span>
                <span className="font-mono text-[10px] text-muted">{step + 1}/{STEPS.length}</span>
              </div>

              <nav className="space-y-1" aria-label="Walkthrough steps">
                {STEPS.map((s, i) => {
                  const Icon = s.icon;
                  const active = i === step;
                  const done = visited.current.has(i) && i < step;
                  return (
                    <button
                      key={s.key}
                      onClick={() => setStep(i)}
                      aria-current={active ? "step" : undefined}
                      className={cn(
                        "group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-all",
                        active ? "bg-forest text-cream shadow-sm" : "hover:bg-ink/[0.04]",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-[10.5px] font-semibold",
                          active
                            ? "border-white/25 bg-white/10 text-cream"
                            : done
                              ? "border-forest/20 bg-forest/[0.07] text-forest"
                              : "border-line text-muted",
                        )}
                      >
                        {done ? <BadgeCheck size={13} /> : String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate text-[12.5px] font-medium", active ? "text-cream" : "text-ink/85")}>
                          {lang === "bn" ? s.bn : s.en}
                        </span>
                        <span className={cn("block truncate text-[10px]", active ? "text-cream/60" : "text-muted/75")}>{s.hint}</span>
                      </span>
                      <Icon size={14} className={cn("shrink-0", active ? "text-cream/70" : "text-muted/40")} />
                    </button>
                  );
                })}
              </nav>

              <div className="surface-flat p-3.5">
                <div className="label-xs mb-1.5">{t.batch}</div>
                <div className="text-[12px] font-semibold leading-snug text-ink">{batch.label}</div>
                <div className="mt-0.5 text-[10.5px] text-muted">
                  {batch.centreId} · {batch.centreName}
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-line/70 pt-2">
                  <span className="num text-[15px] font-semibold text-forest">{inputs.kg.toFixed(0)}</span>
                  <span className="text-[10px] uppercase tracking-widest text-muted">kg</span>
                  <span className="rounded-md bg-ink/[0.05] px-1.5 py-0.5 font-mono text-[9.5px] text-muted">
                    grade {batch.grade === 1 ? "A" : batch.grade === 2 ? "B" : "C"}
                  </span>
                </div>
                <button
                  onClick={() => pickBatch(BATCHES[(BATCHES.findIndex((b) => b.id === batch.id) + 1) % BATCHES.length].id)}
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-line py-1.5 text-[10.5px] font-medium text-muted transition-colors hover:border-forest/30 hover:text-forest"
                >
                  <RotateCcw size={11} /> Cycle batch
                </button>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-line/70 bg-paper/50 px-3 py-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">
                  <ScanLine size={12} /> {t.engine}
                </span>
                <span className={cn("h-1.5 w-1.5 rounded-full", engineReady ? "bg-leaf" : "bg-gold")} />
              </div>

              <div className="px-1 text-[10px] leading-relaxed text-muted/70">
                <kbd className="rounded border border-line bg-paper px-1">←</kbd> <kbd className="rounded border border-line bg-paper px-1">→</kbd>{" "}
                to move. SynthHeads · AM26-0173.
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="no-print mb-5 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
              {STEPS.map((s, i) => {
                const active = i === step;
                return (
                  <button
                    key={s.key}
                    onClick={() => setStep(i)}
                    className={cn(
                      "shrink-0 rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-colors",
                      active ? "border-forest bg-forest text-cream" : "border-line bg-paper/60 text-muted",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")} · {lang === "bn" ? s.bn : s.en}
                  </button>
                );
              })}
            </div>

            <div key={step} className="reveal">
              <StepBody ctx={ctx} />
            </div>

            <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-4">
              <Button variant="ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>
                <ArrowLeft size={14} /> {t.prev}
              </Button>
              <div className="flex items-center gap-3">
                <span className="hidden text-[11px] text-muted/80 sm:inline">
                  {step === STEPS.length - 1 ? "End of walkthrough" : `Next: ${STEPS[step + 1].en.toLowerCase()}`}
                </span>
                <Button variant="primary" onClick={() => setStep(Math.min(STEPS.length - 1, step + 1))} disabled={step === STEPS.length - 1}>
                  {step === STEPS.length - 1 ? t.finish : t.next} <ArrowRight size={14} />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="no-print mx-auto max-w-[1280px] px-4 pt-8 sm:px-6 lg:px-8">
        <div className="hairline mb-6" />
        <div className="grid gap-6 text-[11px] leading-relaxed text-muted sm:grid-cols-3">
          <div>
            <div className="label-xs mb-1.5">Provenance</div>
            <p>
              Measured rows: PHLIL Bangladesh, Harvard Dataverse, DOI 10.7910/DVN/5ECY83, CC0 1.0. Loss band: WFP
              Bangladesh / CPD 2025. Centre counts: WFP and FAO programme material.
            </p>
          </div>
          <div>
            <div className="label-xs mb-1.5">Boundaries</div>
            <p>
              No backend, database, auth, or AI model. Buyers, routes, sensors, queue behaviour and trend series are simulated.
              No price, income, or loss-avoided figure is claimed.
            </p>
          </div>
          <div>
            <div className="label-xs mb-1.5">Build</div>
            <p>
              Static frontend prototype · React + Rust/WASM rule engine · SynthHeads, Daffodil International University ·
              Registration AM26-0173 · Round 1.
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line/60 py-4 text-[10.5px] text-muted/70">
          <span>RustyFosol · Round 1 frontend mockup. Backend, database and AI code are excluded by rule before 11 Dec 2026, 12:00.</span>
          <button onClick={() => setAbout(true)} className="font-medium text-forest hover:underline">
            {t.about}
          </button>
        </div>
      </footer>

      <Modal open={about} onClose={() => setAbout(false)} title="About this prototype">
        <div className="space-y-5 text-[12.5px] leading-relaxed text-ink/80">
          <p>
            RustyFosol is a loss-verification grid for Bangladesh's aggregation centres. This is the Round 1 frontend
            prototype by <strong className="font-semibold text-ink">SynthHeads</strong> (Aethermind 2026, registration
            AM26-0173). It is a static walkthrough: no backend, no database, no authentication, no AI model, and no data
            leaves this tab.
          </p>

          <div>
            <div className="label-xs mb-2">What is real</div>
            <ul className="space-y-1.5">
              <li>· Seven measured drying-loss rows from PHLIL Bangladesh (Harvard Dataverse, CC0 1.0).</li>
              <li>· The 25%–40% fruit and vegetable loss band published by WFP Bangladesh / CPD in 2025.</li>
              <li>· The centre footprint quoted: 62 aggregation centres in Cox's Bazar and 4 in Kurigram.</li>
              <li>· The scoring engine itself: Rust compiled to WebAssembly, with every weight published on step 2.</li>
            </ul>
          </div>

          <div>
            <div className="label-xs mb-2">What is simulated</div>
            <ul className="space-y-1.5">
              <li>· The scale, camera, sensors and all hardware readings.</li>
              <li>· The five buyers, their distances, cold-chain slots and match scores.</li>
              <li>· Every route, travel time and map position. The map is schematic, not geographic.</li>
              <li>· The eight-week loss trend, the offline queue, and the "sync" behaviour.</li>
              <li>· Grade and storage-day inputs, which a worker would confirm in a real deployment.</li>
            </ul>
          </div>

          <div>
            <div className="label-xs mb-2">Deliberately absent</div>
            <p>
              No price per kilogram, no buyer commission, no income figure, no loss-avoided claim, no farmer identity, and no
              commitment from WFP, the Ministry of Food, FAO or BRAC. The rulebook bans backend, database and AI code before
              11 December 2026, 12:00; this build contains none of it.
            </p>
          </div>

          <div>
            <div className="label-xs mb-2">Mode labels</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                { k: "REAL" as const, d: "Taken from a published source and quoted as published." },
                { k: "SIMULATED" as const, d: "Invented for the walkthrough. Not evidence of anything." },
                { k: "DERIVED" as const, d: "Arithmetic on the inputs and the published band." },
                { k: "ILLUSTRATIVE" as const, d: "A shape for the demo, explicitly not a result." },
              ].map((x) => (
                <div key={x.k} className="flex items-start gap-2 rounded-lg border border-line/70 p-2.5">
                  <EvidenceTag kind={x.k} className="mt-0.5" />
                  <span className="text-[11px] text-muted">{x.d}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="label-xs mb-2">Privacy and exports</div>
            <p>
              Nothing is sent anywhere: no analytics, no cookies, no network calls beyond loading this page and the 2.8 KB
              WebAssembly module. The CSV, JSON and print actions build files locally in your browser.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl bg-forest/[0.06] px-3.5 py-3">
            <div>
              <div className="text-[11.5px] font-semibold text-ink">SynthHeads · Daffodil International University</div>
              <div className="text-[10.5px] text-muted">Abdullah Mahmood · Md Galib Mahmud Aofi · Aethermind 2026</div>
            </div>
            <Badge tone="forest">Round 1</Badge>
          </div>
        </div>
      </Modal>
    </div>
  );
}

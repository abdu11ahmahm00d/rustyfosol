export type Inputs = {
  grade: number;
  moisture: number;
  days: number;
  temp: number;
  humidity: number;
  priceIndex: number;
  kg: number;
};

export type Factor = {
  key: string;
  label: string;
  short: string;
  points: number;
  max: number;
  active: boolean;
  detail: string;
};

export type EngineResult = {
  risk: number;
  low: number;
  high: number;
  bits: number;
  exposureKg: number;
  factors: Factor[];
  reasons: Factor[];
  source: "wasm" | "js";
};

type WasmExports = {
  risk_score: (g: number, m: number, d: number, t: number, h: number, p: number) => number;
  reason_bits: (g: number, m: number, d: number, t: number, h: number, p: number) => number;
  loss_low: (risk: number) => number;
  loss_high: (risk: number) => number;
  exposure_kg: (kg: number, risk: number) => number;
  buyer_score: (g: number, d: number, c: number, a: number) => number;
  moisture_points: (m: number) => number;
  storage_points: (d: number) => number;
  temperature_points: (t: number) => number;
  humidity_points: (h: number) => number;
  grade_points: (g: number) => number;
  price_points: (p: number) => number;
  engine_version: () => number;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round1 = (v: number) => Math.round(v * 10) / 10;

/** Mirror of engine/src/lib.rs. Used only if the WebAssembly module cannot load. */
const jsExports: WasmExports = {
  moisture_points: (m) => round1(clamp(Math.max(0, m - 12) * 3.1, 0, 20)),
  storage_points: (d) => round1(clamp(Math.max(0, d - 1) * 4.2, 0, 26)),
  temperature_points: (t) => round1(clamp(Math.max(0, t - 28) * 3, 0, 18)),
  humidity_points: (h) => round1(clamp(Math.max(0, h - 75) * 0.85, 0, 12)),
  grade_points: (g) => round1(clamp(Math.max(0, 3 - g) * 7, 0, 14)),
  price_points: (p) => round1(clamp(Math.max(0, 1 - p) * 15, 0, 15)),
  risk_score: (g, m, d, t, h, p) =>
    round1(
      clamp(
        4 +
          jsExports.moisture_points(m) +
          jsExports.storage_points(d) +
          jsExports.temperature_points(t) +
          jsExports.humidity_points(h) +
          jsExports.grade_points(g) +
          jsExports.price_points(p),
        0,
        100,
      ),
    ),
  reason_bits: (g, m, d, t, h, p) =>
    (m > 14 ? 1 : 0) |
    (d > 3 ? 2 : 0) |
    (t > 30 ? 4 : 0) |
    (h > 80 ? 8 : 0) |
    (g >= 3 ? 16 : 0) |
    (p < 0.98 ? 32 : 0),
  loss_low: (r) => round1(25 + clamp(r, 0, 100) * 0.055),
  loss_high: (r) => round1(clamp(40 + clamp(r, 0, 100) * 0.055, 40, 45.5)),
  exposure_kg: (kg, r) => round1(Math.max(0, kg) * jsExports.loss_high(r) / 100),
  buyer_score: (g, d, c, a) =>
    round1(
      clamp(
        100 - clamp(Math.max(0, d) * 0.28, 0, 45) - (c < 0.5 ? 11 : 0) - (a < 0.5 ? 18 : 0) - clamp(Math.max(0, 3 - g) * 3, 0, 6),
        0,
        100,
      ),
    ),
  engine_version: () => 1,
};

let ex: WasmExports | null = null;
let loading: Promise<boolean> | null = null;
export let engineState: "idle" | "loading" | "ready" | "fallback" = "idle";

export function loadEngine(): Promise<boolean> {
  if (engineState === "ready" || engineState === "fallback") return Promise.resolve(true);
  if (loading) return loading;
  engineState = "loading";
  loading = (async () => {
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}engine.wasm`);
      if (!res.ok) throw new Error(`engine.wasm ${res.status}`);
      const bytes = await res.arrayBuffer();
      const { instance } = await WebAssembly.instantiate(bytes, {});
      ex = instance.exports as unknown as WasmExports;
      engineState = "ready";
      return true;
    } catch (error) {
      console.warn("[rustyfosol] WASM engine unavailable, using JS mirror", error);
      engineState = "fallback";
      return false;
    }
  })();
  return loading;
}

const FACTOR_COPY: { key: keyof Inputs; label: string; short: string; max: number; detail: (v: number) => string }[] = [
  {
    key: "moisture",
    label: "Moisture at intake",
    short: "Moisture",
    max: 20,
    detail: (v) => (v > 14 ? `${v.toFixed(1)}% is above the 14% safe-storage line.` : `${v.toFixed(1)}% sits under the 14% line.`),
  },
  {
    key: "days",
    label: "Days in storage",
    short: "Storage",
    max: 26,
    detail: (v) => (v > 3 ? `${v} days since weigh-in; the rule flags anything past 3.` : `${v} days since weigh-in, inside the 3-day window.`),
  },
  {
    key: "temp",
    label: "Store temperature",
    short: "Temp",
    max: 18,
    detail: (v) => (v > 30 ? `${v.toFixed(1)}°C is above the 30°C threshold.` : `${v.toFixed(1)}°C is at or below the 30°C threshold.`),
  },
  {
    key: "humidity",
    label: "Store humidity",
    short: "Humidity",
    max: 12,
    detail: (v) => (v > 80 ? `${v.toFixed(0)}% is above the 80% threshold.` : `${v.toFixed(0)}% is at or below the 80% threshold.`),
  },
  {
    key: "grade",
    label: "Grade at intake",
    short: "Grade",
    max: 14,
    detail: (v) => (v >= 3 ? `Grade C: 7 points per grade step below A.` : `Grade ${v === 1 ? "A" : "B"} carries ${round1(Math.max(0, 3 - v) * 7)} points.`),
  },
  {
    key: "priceIndex",
    label: "Falling-price index",
    short: "Price",
    max: 15,
    detail: (v) => (v < 0.98 ? `Index ${v.toFixed(2)}: selling later is losing value.` : `Index ${v.toFixed(2)}: no falling-price penalty.`),
  },
];

export function compute(inputs: Inputs): EngineResult {
  const e = ex ?? jsExports;
  const risk = e.risk_score(inputs.grade, inputs.moisture, inputs.days, inputs.temp, inputs.humidity, inputs.priceIndex);
  const bits = e.reason_bits(inputs.grade, inputs.moisture, inputs.days, inputs.temp, inputs.humidity, inputs.priceIndex);
  const factors: Factor[] = [
    { ...FACTOR_COPY[0], points: e.moisture_points(inputs.moisture), active: (bits & 1) !== 0 },
    { ...FACTOR_COPY[1], points: e.storage_points(inputs.days), active: (bits & 2) !== 0 },
    { ...FACTOR_COPY[2], points: e.temperature_points(inputs.temp), active: (bits & 4) !== 0 },
    { ...FACTOR_COPY[3], points: e.humidity_points(inputs.humidity), active: (bits & 8) !== 0 },
    { ...FACTOR_COPY[4], points: e.grade_points(inputs.grade), active: (bits & 16) !== 0 },
    { ...FACTOR_COPY[5], points: e.price_points(inputs.priceIndex), active: (bits & 32) !== 0 },
  ].map((f) => ({
    key: String(f.key),
    label: f.label,
    short: f.short,
    points: f.points,
    max: f.max,
    active: f.active,
    detail: f.detail(Number(inputs[f.key])),
  }));

  return {
    risk,
    low: e.loss_low(risk),
    high: e.loss_high(risk),
    bits,
    exposureKg: e.exposure_kg(inputs.kg, risk),
    factors,
    reasons: factors.filter((f) => f.active).sort((a, b) => b.points - a.points),
    source: ex ? "wasm" : "js",
  };
}

export function scoreBuyer(inputs: Inputs, buyer: { distanceKm: number; coldSlot: boolean; grades: number[] }) {
  const e = ex ?? jsExports;
  return e.buyer_score(
    inputs.grade,
    buyer.distanceKm,
    buyer.coldSlot ? 1 : 0,
    buyer.grades.includes(inputs.grade) ? 1 : 0,
  );
}

export function engineLabel(): string {
  return ex ? "Rust → WebAssembly" : "JS mirror (WASM unavailable)";
}

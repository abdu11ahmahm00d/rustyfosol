import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function kg(value: number) {
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 1 })} kg`;
}

export function pct(value: number, digits = 1) {
  return `${value.toFixed(digits)}%`;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function verdict(risk: number) {
  if (risk < 30) return { label: "Low", tone: "good" as const, line: "Hold. Re-check at the next weigh-in." };
  if (risk < 60) return { label: "Elevated", tone: "warn" as const, line: "Move within 36 hours or open a cold-chain slot." };
  return { label: "Critical", tone: "bad" as const, line: "Dispatch today. Every extra day widens the range." };
}

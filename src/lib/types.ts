import type { Batch, Buyer } from "../data/demo";
import type { EngineResult, Inputs } from "../lib/engine";

export type Lang = "en" | "bn";
export type ScoredBuyer = Buyer & { score: number; crossRegion: boolean };

export type StepCtx = {
  batch: Batch;
  inputs: Inputs;
  result: EngineResult;
  update: (patch: Partial<Inputs>) => void;
  pickBatch: (id: string) => void;
  buyers: ScoredBuyer[];
  buyer: ScoredBuyer;
  pickBuyer: (id: string) => void;
  lang: Lang;
  offline: boolean;
  go: (index: number) => void;
};

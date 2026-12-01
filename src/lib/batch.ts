import type { Batch } from "../data/demo";
import type { Inputs } from "./engine";

export function inputsFromBatch(batch: Batch): Inputs {
  return {
    grade: batch.grade,
    moisture: batch.moisture,
    days: batch.days,
    temp: batch.temp,
    humidity: batch.humidity,
    priceIndex: batch.priceIndex,
    kg: batch.initialKg,
  };
}

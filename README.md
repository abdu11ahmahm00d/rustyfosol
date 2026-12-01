# RustyFosol

Up to 40% of Bangladesh's vegetables rot after harvest.

RustyFosol turns every batch at an aggregation centre into evidence: an auditable loss range, a risk flag, and a buyer route. In Bangla. Offline first. Every weight shown on screen.

**[Open the live demo →](https://rustyfosol.vercel.app)**

## Quickstart

```bash
npm install
npm run dev
```

Build and preview:

```bash
npm run build
npm run preview
```

Rebuild the Rust engine. Needs `cargo` and the `wasm32-unknown-unknown` target:

```bash
rustup target add wasm32-unknown-unknown
npm run build:engine
```

`public/engine.wasm` ships in the repo, so a plain build works without Rust installed.

## One batch, seven screens

1. **Intake.** Weigh it, grade it, log the storage days. Scale and camera capture, Bangla voice prompts.
2. **Risk.** Six inputs, one score. The weights sit next to the result.
3. **Verification.** Measured loss, the published band, and every step of the maths.
4. **Buyer match.** Grade, distance, cold-chain slot. The rule is named in plain language.
5. **Route.** The batch's path across the centre network.
6. **Impact.** Batches monitored, kilograms at the top of the range, lots that need action.
7. **Report.** CSV, JSON, or print, ready for the donor pack.

## The engine

The scoring layer is Rust, compiled to WebAssembly. No model file, no inference, no network call. Fixed weights you can check by hand.

- `risk_score` reads grade, moisture, storage days, temperature, humidity, and price index.
- `reason_bits` returns a bitmask, so the interface names each factor that moved the score.
- `loss_low` and `loss_high` scale the published band by risk.
- `exposure_kg` counts the kilograms sitting at the top of that range.
- `buyer_score` gates on grade, decays with distance, and penalises a missing cold-chain slot.

Every number on screen comes from these functions. Read them in `engine/src/lib.rs`.

If the module fails to load, a JavaScript mirror of the same rules takes over, and the interface says which one is running.

## Evidence

RustyFosol shows evidence, not a verdict. It does not quote prices, income, or loss avoided.

- **Measured.** Seven drying-loss rows from the PHLIL Bangladesh dataset. Harvard Dataverse (IFPRI), DOI `10.7910/DVN/5ECY83`, CC0 1.0.
- **Published.** The 25% to over 40% post-harvest loss band for fruit and vegetables. WFP Bangladesh, hosted by the Centre for Policy Dialogue, 2025.
- **Network.** 62 aggregation centres in Cox's Bazar and 4 in Kurigram, from WFP and FAO programme material.
- **Simulated.** Sensors, buyers, distances, routes, and the trend series. The map is schematic, not geographic.

Each row carries one label: REAL, SIMULATED, DERIVED, or ILLUSTRATIVE.

## Stack

React 19, TypeScript, Vite 8, Tailwind 4, and Rust. Static build. Exports are generated in the browser. No backend.

## Layout

```
engine/          Rust rule engine
scripts/         engine build
public/          committed WASM and icons
src/
  steps/         the seven screens
  components/    primitives and charts
  lib/           WASM loader and JS mirror
  data/          measured rows and demo fixtures
```

## License

MIT. Data: PHLIL Bangladesh (CC0 1.0). WFP/CPD band quoted as published.

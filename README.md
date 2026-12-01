# RustyFosol — Round 1 frontend prototype

A static, click-through prototype of RustyFosol: a loss-verification grid for Bangladesh's
aggregation centres. Built for Aethermind 2026, Round 1, by **SynthHeads** (registration AM26-0173).

The app walks through seven screens — intake, risk score, loss verification, buyer match, route,
programme impact, and the donor report. All operational data is simulated. There is **no backend,
no database, no authentication, and no AI model**. The only network requests are the page's own
assets and the local WebAssembly engine.

## Run it

```bash
npm install
npm run build:engine   # optional: rebuild the Rust/WASM engine (needs cargo + wasm32 target)
npm run dev
```

```bash
npm run build          # typecheck + production build to dist/
npm run preview        # serve the production build
```

The prebuilt `public/engine.wasm` is committed so `npm run build` works without a Rust toolchain.
If the WASM file cannot load, the app falls back to a JavaScript mirror of the same rules and says so
on the risk screen and in the footer.

## The Rust part

`engine/` is a small Rust crate compiled to `wasm32-unknown-unknown`:

- `risk_score` — deterministic score from six inputs, with published weights.
- `reason_bits` — a bitmask naming which thresholds were crossed.
- `loss_low` / `loss_high` — the published 25%–40% band adjusted by risk.
- `exposure_kg` — kilograms sitting at the upper edge of the range.
- `buyer_score` — grade gate, distance decay, cold-chain penalty.
- Per-factor point functions, so the interface shows the exact numbers the engine used.

No model weights, no inference, no network. `scripts/build-engine.mjs` compiles and copies the
module into `public/engine.wasm`.

## What is real

- Seven measured drying-loss rows from the PHLIL Bangladesh dataset. Harvard Dataverse (IFPRI),
  DOI `10.7910/DVN/5ECY83`, licence CC0 1.0, retrieved 2026-11-28. These are rice drying trials,
  not aggregation-centre fruit and vegetable lots.
- The 25% to over 40% post-harvest loss band for fruit and vegetables, published by WFP Bangladesh
  and hosted by the Centre for Policy Dialogue (2025).
- The quoted network footprint: 62 aggregation centres in Cox's Bazar and 4 in Kurigram, from WFP
  and FAO programme material.
- The scoring engine and every weight shown on screen.

## What is simulated

Scale, camera, sensors and all readings; the five buyers, distances, cold-chain slots and match
scores; every route, travel time and map position (the map is schematic, not geographic); the
eight-week trend; the offline queue; grade and storage-day inputs.

## What is deliberately absent

No price per kilogram, commission, income figure, loss-avoided claim, farmer identity, or buyer
commitment. The Aethermind rulebook bans backend, database and AI code before 11 December 2026,
12:00; this repository contains none of it. All exports (CSV, JSON, print) are generated locally
in the browser.

## Layout

```
engine/                 Rust rule engine (cdylib → WASM)
scripts/build-engine.mjs
public/engine.wasm      committed build artifact
src/
  App.tsx               shell, walkthrough state, disclosure modal
  lib/engine.ts         WASM loader, typed wrapper, JS mirror
  data/demo.ts          measured rows, buyers, network, provenance
  components/           primitives, charts, step header
  steps/                the seven screens
```

## Licence

Code: MIT. Data: PHLIL Bangladesh (CC0 1.0); WFP/CPD band quoted as published.

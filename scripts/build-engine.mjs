import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = resolve(root, "engine", "Cargo.toml");
const artifact = resolve(
  root,
  "engine",
  "target",
  "wasm32-unknown-unknown",
  "release",
  "rustyfosol_engine.wasm",
);
const destination = resolve(root, "public", "engine.wasm");

console.log("[engine] cargo build --release --target wasm32-unknown-unknown");
execFileSync(
  "cargo",
  ["build", "--release", "--target", "wasm32-unknown-unknown", "--manifest-path", manifest],
  { stdio: "inherit" },
);

mkdirSync(dirname(destination), { recursive: true });
copyFileSync(artifact, destination);
const kb = (statSync(destination).size / 1024).toFixed(1);
console.log(`[engine] copied ${destination} (${kb} KB)`);

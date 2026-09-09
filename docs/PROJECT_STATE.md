# PC LAB project state

## Current checkpoint — Phase 2, September 9, 2026

Objective completed: integrate exactly one original GPU GLB through the existing local catalog and validate the reusable asset contract. Baseline was `3ad7b6e`. The approved UI, other 12 components, and assembled/exploded interpolation architecture are preserved. No backend, remote repository, upload, deployment, or mass asset replacement.

## Implementation

- `public/models/gpu/pc-lab-dual-fan.glb`: original unbranded dual-fan GPU, authored locally with `scripts/generate-gpu.mjs`; no downloaded geometry, texture, or logo. Public licensing is not assigned by this checkpoint.
- Only the `gpu` catalog entry has an asset. Its assembled `[-0.05, -0.32, 0.05]` and exploded `[-0.35, -0.2, 2.7]` positions are unchanged.
- Model coordinates use meters, identity root, and a baked bounding-center pivot. Catalog scale 10 converts meters to the existing 0.1-meter scene units. Conservative selection dimensions are `[2.23, 0.54, 1.32]`.
- Optional catalog `focusDirection` is consumed by the generic camera. GPU uses `[0.45, 0.9, 1]` to reveal the fan face; other parts retain the baseline direction.
- `ModelAsset.tsx` separates GLB loading from interaction. Drei useGLTF/Clone live under per-asset Suspense/error boundaries. Draco and Meshopt helpers are disabled; this contract uses ordinary self-contained GLB.
- Shared cached geometry/materials are not mutated for highlight or disposed by individual clones (`dispose={null}`). The parent `PartEntity` still owns transform interpolation, direct picking, highlight, labels and stable selection ID.
- Procedural GPU remains the pending/error fallback. When selected, pending/failure states show a compact loading/simplified-model label. Path changes reset the boundary; reloading retries a failed same-path request.
- UI styling is unchanged. Existing sidebar, details, labels, orbit/zoom, focus, reset and explosion controls remain in use.

## Asset measurement and provenance

185,604 bytes (181.25 KiB); 4,656 triangles; 6,278 vertices; seven material meshes; eight nodes including root; zero textures, animation tracks, cameras, lights or extensions. Geometry is merged by material and indexed; unused UVs are removed. No compressed-decoder dependency.

Exact checksum/bounds: `docs/gpu-asset-report.json`. Contract: `docs/ASSET_GUIDE.md`. Provenance/license status: `docs/OPEN_SOURCE_ATTRIBUTION.md`. First-pass optimization guidance: `docs/PERFORMANCE.md`.

## Validation actually performed

- Typecheck: `node node_modules/typescript/bin/tsc --noEmit` — passed, no diagnostics.
- Lint: `node node_modules/eslint/bin/eslint.js .` — passed, no diagnostics.
- Tests: `node node_modules/vitest/vitest.mjs run` — 3 files, 12 tests passed. Includes three new asset tests: exactly one GPU asset and stable poses; self-contained GLB/budget; actual Three GLTFLoader parse and centered scaled bounds inside selection dimensions. Baseline catalog/interpolation tests were run once because shared loader/camera integration changed.
- Production build: `node node_modules/vite/bin/vite.js build` — passed, 600 modules, 9.88 seconds, no warnings. HTML 0.62 kB, CSS 17.04 kB, app JS 205.72 kB, lazy viewport JS 993.62 kB; GLB copied separately at 185,604 bytes.
- Browser: real GLB visible in assembled and exploded states; midpoint slider checked through keyboard input; sidebar selection/highlight/focus/info verified; direct click on the imported mesh selected GPU; reset cleared selection and restored overview.
- Failure smoke: temporarily pointed the GPU catalog entry at a nonexistent GLB. Vite served HTML, which triggered the expected GLTF parse error. Boundary displayed the procedural GPU and `Simplified GPU model`; selection/highlight/info and explosion remained usable. Restored the real path, reloaded, and visually verified the original GPU again before building.
- Loading uses Suspense with the same procedural fallback. No network-throttling benchmark or long-pending measurement was performed.
- The old preview process stopped during an execution interruption. Its absence was verified; a new local Vite server was started. Earlier console fetch/WebSocket errors came from that stopped development server, not a retained asset failure.
- No new responsive redesign or exhaustive device/performance audit. The existing preview remained usable at the desktop and narrow sizes encountered.

## Run and Git

The local preview is `http://127.0.0.1:5173/`; the server was left running at handoff. If stopped, run `./scripts/pc-lab.ps1 dev` from the project root. That wrapper uses available pnpm or the Codex bundled runtime without global installation.

Other commands: `./scripts/pc-lab.ps1 validate`, `pnpm build`, `pnpm test`, `node scripts/generate-gpu.mjs` (or `pnpm asset:generate`). No secrets or `.env` required. One development-only dependency, `@types/node`, was added for typed binary file contract tests; no runtime dependency was added.

Local `main` only, no remotes. Phase 2 is one coherent local checkpoint after `3ad7b6e`; inspect `git status --short` and `git log -3 --oneline` on resume. As in the baseline, the local checkpoint uses command-scoped agent identity `Codex <codex@local.invalid>` because no user Git identity was configured; no global/repository identity setting is changed.

## Remaining limitations

- The GPU is an original schematic model, not manufacturing-accurate commercial hardware. Other components remain placeholders. Natural assembled-view occlusion remains; exploded view provides the clearest inspection.
- Compression, textures, skins/morph targets, transparent materials, LOD, cache eviction/retry UI and context-loss behavior are outside the first-asset validation.
- No mobile GPU benchmark or exhaustive browser/accessibility audit. Existing bounded labels and catalog-tuned camera framing are unchanged.
- Existing ESLint 9 deprecation warning during install remains a separate maintenance consideration; lint/build pass.

## Next highest-value goal

With separate Founder authorization, add a small original RAM + SSD GLB batch using this same contract. Validate their units, pivots, bounds, selection and fallback, then profile the combined scene before proceeding to the motherboard/chassis or enabling compression. Do not start automatically.

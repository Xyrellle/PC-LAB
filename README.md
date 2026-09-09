# PC LAB

A local, client-side 3D desktop computer explorer. React 19, TypeScript, Vite 7, Three.js, React Three Fiber and Drei. The full visual pass loads ten original GLBs across all thirteen hardware entities, with detailed circuitry, cooling, mounting structures and cables. Each component retains its procedural loading/error fallback. Specifications are illustrative.

## Run

Requires Node.js 22.12+ and pnpm 11.19.0.

```sh
pnpm install
pnpm dev
```

Open the local address printed by Vite (normally `http://127.0.0.1:5173`). No credentials or environment variables. The application uses system fonts and makes no runtime requests to external services.

On this Windows Codex machine, pnpm is bundled but not on PATH. From the project folder, use `./scripts/pc-lab.ps1 dev` (or `install`, `validate`, `preview`). This wrapper uses an existing pnpm when available, otherwise the bundled runtime, without installing anything globally.

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm preview
```

`pnpm validate` runs the four validation commands; `pnpm format` formats source and docs. `pnpm-workspace.yaml` allows only esbuild's required dependency build script. The lockfile pins the installed dependency graph.

## Explore

- Drag to orbit; scroll/pinch to zoom; right-drag to pan.
- Select hardware in the scene or the component list. The same stable ID drives the highlight, information panel, and smooth camera focus.
- Drag the explosion slider, or focus it and use arrow keys/Home/End. Assemble and Explode move between endpoints.
- Reset view restores the overview and clears selection while preserving the explosion amount. Explode also restores overview framing.
- Labels shows four category labels in an unselected exploded view, or only the selected component label. This keeps annotations bounded.
- User camera input cancels an ongoing focus move. Focus component resumes it. Reduced-motion preferences make transitions immediate.

## Structure

```text
src/app/                 application state and responsive workspace
src/components/ui/       component list and inspector
src/components/three/    viewport, selection wrappers, procedural geometry, GLB loader
src/data/                catalog and build-preset shape
src/hooks/               reduced-motion preference
src/lib/                 transform interpolation and input bounds
src/types/               PC-domain types
public/models/           original independent GLB assets
public/textures/         future texture assets
docs/                    durable state, roadmap, asset and performance contracts
```

Read [PROJECT_STATE](docs/PROJECT_STATE.md) first when resuming, then inspect Git status/history and the actual source. Read [ASSET_GUIDE](docs/ASSET_GUIDE.md) before adding models and [PERFORMANCE](docs/PERFORMANCE.md) before increasing scene complexity.

This checkpoint is local only. No remote repository, deployment, backend, compatibility validation, account system, or commercial models are included.

## Regenerate the original GPU

Run `pnpm asset:generate` (or `node scripts/generate-gpu.mjs` using an available Node runtime) to rebuild the original GLB and its statistics report. This uses the existing Three.js dependency and makes no network requests. The runtime does not execute this generator; it loads the exported file from `public/models/gpu/`.

## Regenerate RAM and SSD

Run `pnpm asset:generate:ram-ssd` or `node scripts/generate-ram-ssd.mjs`. The offline generator writes both original GLBs and `docs/ram-ssd-asset-report.json`. The two DIMM entries share one canonical RAM file.

## Regenerate the detailed system

Run `pnpm asset:generate:system` or `node scripts/generate-system.mjs` to rebuild the original motherboard, CPU, cooler, PSU, NVMe, shared case fan and chassis/cable GLBs. The generator uses `scripts/author-model.mjs`, makes no network requests and records `docs/system-asset-report.json`.

# PC LAB

A client-side 3D desktop computer explorer and case-first modular PC builder, built with React 19, TypeScript, Vite 7, Three.js, React Three Fiber and Drei. The first MS-01-style case supports an empty build, the My Current PC preset, component installation/removal and fan mount selection. Original GLBs and surface maps provide detailed hardware, with procedural loading/error fallbacks. Models and unverified dimensions are illustrative.

**Status: PAUSED — in development.** The latest application checkpoint is `ca862ff`; subsequent publication preparation changes documentation only. Further development requires a new direction from the Founder.

## Run

Requires Node.js 22.12+ and pnpm 11.19.0.

```sh
pnpm install
pnpm dev
```

Open the local address printed by Vite (normally `http://127.0.0.1:5173`). No credentials or environment variables. The application uses system fonts and makes no runtime requests to external services.

On Windows, `./scripts/pc-lab.ps1 dev` (or `install`, `validate`, `preview`) uses an existing pnpm when available, otherwise a Codex bundled runtime if installed, without installing anything globally.

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm preview
```

`pnpm validate` runs the four validation commands; `pnpm format` formats source and docs. `pnpm-workspace.yaml` allows only esbuild's required dependency build script. The lockfile pins the installed dependency graph.

## Explore

- Start with the empty case or load My Current PC. Add parts at available compatible mounts; removal frees occupancy and removes attached descendants. Unconfirmed fan sizes/positions remain explicitly unresolved.
- Build state is held in memory; refreshing starts empty. Mount checks do not certify real-world dimensional, electrical or BIOS compatibility.
- Drag to orbit; scroll/pinch to zoom; right-drag to pan.
- Select hardware in the scene or the component list. The same stable ID drives the highlight, information panel, and smooth camera focus.
- Drag the explosion slider, or focus it and use arrow keys/Home/End. Assemble and Explode move between endpoints.
- Reset view restores the overview and clears selection while preserving the explosion amount. Explode also restores overview framing.
- Labels shows four category labels in an unselected exploded view, or only the selected component label. This keeps annotations bounded.
- User camera input cancels an ongoing focus move. Focus component resumes it. Reduced-motion preferences make transitions immediate.

## Structure

```text
src/app/                 application state and responsive workspace
src/components/ui/       builder sidebar, mount chooser and inspector
src/components/three/    viewport, selection wrappers, procedural geometry, GLB loader
src/data/                cases, components, mounts, presets and asset datums
src/hooks/               reduced-motion preference
src/lib/                 installation/occupancy logic and transform resolution
src/types/               PC-domain types
public/models/           original independent GLB assets
public/textures/         future texture assets
docs/                    durable state, roadmap, asset and performance contracts
```

Read [PROJECT_STATE](docs/PROJECT_STATE.md) first when resuming, then inspect Git status/history and the actual source. Read [ASSET_GUIDE](docs/ASSET_GUIDE.md) before adding models and [PERFORMANCE](docs/PERFORMANCE.md) before increasing scene complexity.

See [BUILD_ARCHITECTURE](docs/BUILD_ARCHITECTURE.md) for parent-owned mounts, occupancy/compatibility checks and assembled/exploded transforms. GitHub publication is authorized for private repository preservation only. No deployment, backend, account system or imported commercial models are included.

## Regenerate the original GPU

Run `pnpm asset:generate` (or `node scripts/generate-gpu.mjs` using an available Node runtime) to rebuild the original GLB and its statistics report. This uses the existing Three.js dependency and makes no network requests. The runtime does not execute this generator; it loads the exported file from `public/models/gpu/`.

## Regenerate RAM and SSD

Run `pnpm asset:generate:ram-ssd` or `node scripts/generate-ram-ssd.mjs`. The offline generator writes both original GLBs and `docs/ram-ssd-asset-report.json`. The two DIMM entries share one canonical RAM file.

## Regenerate the detailed system

Run `pnpm asset:generate:system` or `node scripts/generate-system.mjs` to rebuild the original motherboard, CPU, cooler, PSU, NVMe, shared case fan and chassis/cable GLBs. The generator uses `scripts/author-model.mjs`, makes no network requests and records `docs/system-asset-report.json`.

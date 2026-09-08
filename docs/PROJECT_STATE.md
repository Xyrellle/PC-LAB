# PC LAB project state

## Objective and scope

Complete the local React/R3F system-unit foundation and dark technical workspace refinement. This checkpoint satisfies the bootstrap and visual-refinement scope. The Founder supplied the visual reference during implementation; it is preserved at `docs/design-reference.png`. Its charcoal/emerald composition guided a focused final pass while retaining procedural geometry. No deployment, remote Git operations, backend, accounts, compatibility engine, or commercial asset downloads.

## Current implementation — September 9, 2026

- React 19 + TypeScript + Vite 7 + Three.js + React Three Fiber + Drei; pnpm lockfile committed with source.
- 13 original procedural entities: open chassis, motherboard, CPU, tower cooler, GPU, two RAM modules, PSU, SATA SSD, NVMe, three case fans.
- A static typed catalog is the source of truth for IDs, metadata, dimensions, assembled/exploded transforms, optional asset path, and future preset shape.
- Position/scale lerp and quaternion rotation slerp; a bounded 0–1 target drives damped per-frame ref state. No timelines or per-frame React state updates.
- Orbit, zoom, pan, smooth selection focus, camera-input cancellation, reset overview, assemble, explode, keyboard-operable slider, percentage state.
- Sidebar and mesh picking share one selected ID. Selection shows an edge outline, focused camera, catalog description/specs. Slider changes refocus the selected part.
- Label toggle: only the selected part when selected; otherwise four labels at the exploded endpoint. Labels are intentionally bounded rather than collision-solved.
- Reference-aligned charcoal/deep-green workspace, restrained emerald/lime accents, warm text, original lightweight component icons, primary viewport, right inspector with selected badge and compact spec rows, and inset bottom controls. Tighter overview camera and compact cube wordmark. No fake navigation destinations or compatibility results.
- Three columns above 1050px. At narrower desktop/tablet widths the inspector stacks below; at 700px and below the viewport comes first and component list stacks beneath.
- System fonts and procedural assets keep the default application free of external runtime requests. Demand rendering, capped DPR, separate asset Suspense/error fallback, reduced-motion handling.

## Key files and architecture

- `src/data/catalog.ts`: component domain records. `src/types/pc.ts`: extension points.
- `src/lib/transforms.ts`: tested reusable transform math; `clampFactor.ts`: lightweight UI bounds.
- `src/components/three/Viewport.tsx`: frame loop, camera, controls, lighting, renderer fallback.
- `src/components/three/PartEntity.tsx`: transforms, selection, labels, optional GLB wrapper.
- `src/components/three/ProceduralPart.tsx`: replaceable original geometry.
- `src/app/App.tsx`, `styles.css`, and `src/components/ui/`: state and responsive workspace.
- `docs/ASSET_GUIDE.md`, `PERFORMANCE.md`, `OPEN_SOURCE_ATTRIBUTION.md`: asset, performance, provenance rules.

## Validation actually performed

Full checkpoint command: `./scripts/pc-lab.ps1 validate` (exit 0). After the screenshot-driven visual changes, typecheck and lint were rerun with no diagnostics, followed by the production build and targeted browser checks. Unchanged deterministic tests were not repeated after this cosmetic pass.

- TypeScript: pass, no diagnostics.
- ESLint: pass, no diagnostics.
- Vitest: 2 test files, 9 tests passed (5 transform tests; 4 catalog tests).
- Final production build: pass; 599 modules, 4.64 seconds, no warnings. Output: HTML 0.62 kB, CSS 17.04 kB, app JS 205.60 kB, lazy viewport JS 993.00 kB (gzip 0.38 / 4.37 / 65.53 / 271.08 kB respectively).
- Local Vite route: HTTP 200 at `http://127.0.0.1:5173/`.
- Browser smoke: rendered WebGL assembly; Assemble/Explode; keyboard slider Home and ArrowRight (0 to 1%); label toggle; GPU sidebar selection; direct PSU mesh click updated the sidebar and specs; orbit/zoom; reset/focus and visible edge highlight.
- Browser layout inspection at 1440x900, 1366x768, and 980x820. Narrow layout stacked the inspector; measured no horizontal page overflow at 980px. Temporary browser viewport override restored.
- Browser console check: no warnings/errors returned in the checked session.
- Not a performance benchmark, exhaustive accessibility audit, full mobile test, or production-browser matrix.

## Git and local run

New repository initialized on `main`. This state document is included in the initial coherent implementation checkpoint. No remotes configured, no push, no deployment. Generated `dist` and installed `node_modules` are ignored. No user Git identity was configured; the checkpoint is explicitly agent-authored using command-scoped `Codex <codex@local.invalid>`, without changing global or repository identity settings. Inspect `git status --short` and `git log -3 --oneline` before resuming.

Commands from the project root:

- `./scripts/pc-lab.ps1 dev` starts Vite using installed pnpm or the Codex bundled Node/pnpm fallback.
- `./scripts/pc-lab.ps1 validate` runs type/lint/test/build sequentially and fails on an error.
- Standard equivalents: `pnpm install`, `pnpm dev`, `pnpm validate`, `pnpm preview`, `pnpm format`.
- The local preview server was left running for review at checkpoint handoff. Restart with the above command if that process is no longer alive.
- The Codex filesystem sandbox blocked esbuild ancestor-directory resolution. Build/server validation succeeded with the approved unsandboxed local tool execution; no source workaround or machine-wide configuration was applied.

## Known limitations and incomplete future work

- The reference's detailed branded hardware is not replicated: V1 deliberately uses original procedural placeholders. Search/accounts/gallery/compatibility and product imagery from the reference are omitted under the approved scope.
- Schematic geometry is not physically exact. Some parts are naturally occluded in assembled view; select from the list or explode. HDD and cable kinds are supported by types but have no catalog geometry yet.
- Real GLB replacement, compression decoders, failed-asset behavior, low-memory/context-loss behavior, and real mobile GPUs need validation when adding assets.
- Labels do not dynamically solve overlaps at arbitrary camera angles. Selected-only labels keep inspection readable.
- Camera framing is tuned to this catalog, not a general automatic fit for arbitrary future model dimensions.
- ESLint 9.39.5 produced an upstream deprecation notice during install; lint passes. Dependency modernization belongs in a bounded maintenance update, not an untested major upgrade in this checkpoint.

## Exact next highest-value task

Replace ONE procedural component with an original or explicitly licensed GLB and validate scale, origin, bounds, loading/failure, selection, focus, and both transform endpoints. Use the saved visual reference for further Founder-directed refinement. Do not begin a configurator, compatibility engine, backend, or remote publication automatically.

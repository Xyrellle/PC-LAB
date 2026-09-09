# PC LAB project state

## Current checkpoint — Phase 3, September 9, 2026

Completed the original RAM + SATA SSD batch from approved baseline b88bbf3. Three unique GLBs now serve four logical entities (GPU, DIMM A, DIMM B, SSD); nine other components remain procedural. UI, loader, GPU file, NVMe, IDs, dimensions and all assembled/exploded poses are preserved. No dependencies added and no remote, upload or deployment.

## Assets and provenance

Original unbranded geometry authored locally with scripts/generate-ram-ssd.mjs using the existing Three dependency. No external models, textures, fonts or logos; no public license assigned. OPEN_SOURCE_ATTRIBUTION is unchanged because no external material was introduced.

| Asset                    |  Bytes | Triangles | Vertices | Meshes/materials | Nodes | Textures |
| ------------------------ | -----: | --------: | -------: | ---------------: | ----: | -------: |
| RAM (one canonical file) | 69,888 |     1,208 |    2,400 |                5 |     6 |        0 |
| SATA SSD                 | 29,592 |       536 |      928 |                4 |     5 |        0 |

Paths: public/models/ram/pc-lab-dimm.glb and public/models/storage/pc-lab-sata-ssd.glb. Exact bounds/checksums are in ram-ssd-asset-report.json. Source units are meters; identity roots, baked bounding-center pivots, scale 10 and zero offsets fit existing selection bounds. RAM long axis is Y, broad faces ±X; SSD inspection face is +Z. No animation, compression or external buffer dependencies.

## Repeated RAM contract

ram-a and ram-b use the same asset URL and loader cache. Existing Drei Clone creates separate scene nodes with shared geometry/material references (confirmed in installed Clone implementation); dispose=null protects cached resources. PartEntity retains independent transform, picking ID, highlight and Channel A/B metadata. Tests also parse the actual file and prove Three clone readiness/resource identity. This is shared resource reuse, not InstancedMesh batching: two DIMMs still contribute ten mesh draws per ordinary pass, SSD four, existing GPU seven. The new unique payload is 99,480 bytes; compression is not justified by this batch. These counts are asset-level estimates, not a whole-scene GPU benchmark.

## Validation performed

- TypeScript and ESLint: passed without diagnostics.
- Vitest: four files, 15 tests passed, including three new batch checks for scope/poses and actual GLTFLoader parse, self-contained payload, centered bounds, mesh/triangle budgets and resource sharing. Existing GPU-only scope assertion was narrowed to preserve GPU poses so future assets are allowed.
- Vite production build: passed, 600 modules, 7.81 seconds, no warnings. HTML 0.62 kB; CSS 17.04 kB; app JS 205.92 kB; lazy viewport JS 993.62 kB. Assets copied separately.
- Browser: real RAM in assembled and midpoint views, separate A/B sidebar selection and channel details, direct mesh picking of B, highlight and camera focus. Real SSD in exploded and assembled views with correct details and bounds. Assembled chassis occlusion remains expected.
- Failure smoke: temporarily used missing RAM and SSD paths. Vite returned HTML and caused expected parse failures. Both RAM identities displayed Simplified RAM model separately; SSD displayed Simplified Storage model and retained highlight/info/explosion behavior. Restored actual paths and reloaded the real SSD before handoff.
- Pending loading remains existing Suspense procedural fallback; no artificial network-delay benchmark. No exhaustive mobile/performance audit.

## Run and local checkpoint

Preview: http://127.0.0.1:5173/. If stopped, run ./scripts/pc-lab.ps1 dev. Regenerate with node scripts/generate-ram-ssd.mjs or pnpm asset:generate:ram-ssd. GPU generator remains pnpm asset:generate. Full checks: ./scripts/pc-lab.ps1 validate.

One coherent local commit follows b88bbf3; inspect git log -1 and git status --short. Command-scoped Codex <codex@local.invalid> identity only, no Git configuration changed. No remotes.

## Limitations and next goal

Models are illustrative, not commercial or manufacturing-accurate. Nine remaining procedural components, assembled occlusion, existing camera framing and fallback retry-by-reload remain. No loader/contract schema changes were needed. Recommended next bounded component: an original motherboard GLB, only with separate authorization; do not automatically start it.

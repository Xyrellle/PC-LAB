# PC LAB project state

## Current checkpoint — full 3D visual fidelity pass, September 9, 2026

Completed a coherent hardware visual pass from ef9bf05. All 13 existing logical components now use detailed original GLBs (10 unique files). PC LAB branding, charcoal/deep-green UI, emerald accents, inspector, selection synchronization and continuous transform engine remain. Local only: no remote, push, deployment or publication.

## Visible upgrades

- Motherboard: shaped PCB, 324 socket contacts, retention arm, VRM fins/chokes, capacitor bank, small packages/solder, traces, PCIe and DIMM sockets, battery, chipset sink, rear I/O, power and SATA headers.
- GPU: existing original dual-fan geometry refined with contrasting faceted rails, cooling apertures and fastener lands. Fan face is baked to +Z for a vertical display mount with chassis support shelf and riser. Root remains identity; catalog bounds and focus direction updated.
- Cooler: 32 aluminum fins, six copper heatpipes, swept-blade axial fan, hub, screws and retaining clips.
- PSU: vented housing, top fan, concentric grille, modular sockets and corner fasteners.
- Chassis: formed rails, perforated routing tray, grille bars, mounting standoffs, feet, GPU brackets, sleeved power runs, riser and cable combs.
- Three case fans share one original nine-blade GLB with open circular housing and screw mounts; their logical IDs remain separate.
- CPU: shaped spreader, substrate and contact detail. NVMe: keyed gold contacts, flash/controller packages, solder details and screw mount.
- RAM: retained original heatsink/chip/contact geometry, quieter satin-green material. SATA SSD: retained original detailed GLB. Both benefit from improved lighting and composition.
- Local studio environment generated from Lightformer panels (128 resolution, one capture), neutral key/fill plus green rim light, one 1024 shadow map, ground plane and distance fog. No external HDRI or texture downloads.

## Composition and interaction

Default camera now views from the open left/front quarter. The GPU fans are readable face-on; motherboard, RAM, cooler, PSU and storage remain distinct. Fan placement clears the GPU volume; motherboard placement aligns its socket/slots with CPU/RAM. In exploded view the camera eases outward and raises its target, the rear fan clears the motherboard, NVMe clears SATA SSD, and PSU stays above the floor. The same damped factor still drives all poses continuously.

PartEntity still owns picking, highlight and transforms. ModelAsset retains the existing URL cache, independent Clone nodes, shared immutable resources, dispose=null and per-path Suspense/error fallback. Only castShadow/receiveShadow flags were added to clones. No asset schema, backend or selection architecture change.

## Complexity and provenance

10 unique GLBs total 2,439,576 bytes (2.44 MB decimal). Unique geometry is 60,468 triangles; rendered hardware instances total 67,828 triangles across 65 material meshes. RAM is reused twice and the case fan three times. Shadow rendering adds a depth pass; 65 is the hardware main-pass mesh count, not whole-frame measured draw calls. Demand rendering and DPR cap 1.5 remain; no idle animation, compression or new dependency. No FPS/mobile benchmark claimed.

New system asset metrics, bounds and SHA-256: system-asset-report.json. Revised GPU and RAM metrics: gpu-asset-report.json and ram-ssd-asset-report.json. All geometry is original, locally authored with retained scripts; no external model, texture, logo or image incorporated. No public license assigned. See OPEN_SOURCE_ATTRIBUTION.md for provenance and separate dependency licenses.

## Validation performed

- TypeScript typecheck and ESLint passed without diagnostics.
- Vitest: five files, 16 tests passed. One combined system check parses all 10 unique GLBs with Three GLTFLoader, confirms centered bounds fit all 13 catalog instances and checks total geometry/payload budgets. Existing transform/catalog/GPU/RAM/SSD checks pass.
- Browser: assembled and full exploded scenes visually reviewed; direct cooler mesh picking selected matching sidebar/inspector; motherboard and GPU selection/focus/highlight checked; DIMM A/B independently selected with correct channels; focus button, labels off/on, reset and 50% keyboard slider checked. The camera follows selection during interpolation. Final console inspection returned no warnings/errors.
- Existing error/Suspense fallback architecture retained. No repeated synthetic failure test because that logic did not change; earlier checkpoint's RAM/SSD failure smoke remains documented in Git history.
- Production build completed; public GLB copies checked against source checksums before commit.

## Run and checkpoint

Preview: http://127.0.0.1:5173/. If stopped, run ./scripts/pc-lab.ps1 dev. The preview was restarted after verifying port 5173 had no listener. Regenerate new hardware using pnpm asset:generate:system (node scripts/generate-system.mjs); GPU and RAM/SSD generators retain their existing commands. Full checks: ./scripts/pc-lab.ps1 validate.

One local checkpoint follows ef9bf05; use git log -1 and git status --short for its identifier/state. Commit uses command-scoped Codex <codex@local.invalid>, without changing user Git configuration.

## Remaining visual gaps

The machine is a detailed educational open-service layout, not a manufacturing-accurate commercial build. Materials are texture-free: fine silkscreen, brushed normal detail and baked ambient occlusion are absent. Some hardware is naturally occluded assembled; the exploded view exposes it. Cable runs belong to the chassis and separate from component connectors during explosion; there is no cable simulation or collision solver, and intermediate straight-line poses can cross rails. No transparent side panels, liquid cooling, mobile GPU or exhaustive accessibility audit.

Next highest-value visual improvement, only on a separate request: original local PCB silkscreen/material-normal and subtle occlusion maps, plus a close-up pass on physical socket/connector seating. Do not automatically start another phase.

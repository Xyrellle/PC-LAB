# PC LAB project state

**Status: PAUSED — in development.** Application checkpoint: `ca862ff`. Private GitHub repository preservation is authorized; publication preparation changes documentation only. No deployment, release or further development is authorized by this publication task.

## Current checkpoint — case-first modular builder, September 12, 2026

Continues local baseline a1ae63a. The active application now resolves installed hardware from a selected case and parent-owned mounts. Existing dark technical UI, original assets/materials, loader/cache/fallback, selection, focus, labels, orbit and continuous explosion are retained. The application runs locally.

## Delivered behavior

- Original MS-01-style service enclosure with tray/standoffs, rear expansion/I/O frame, lower PSU/shroud, top/rear/side cooling mounts, routing apertures and two captive SATA trays.
- Case library and separate component, anchor, installation, build and preset definitions. Proper orientation composition supports future differently arranged cases.
- Add parts through sidebar and inspector/3D mount choices; occupied and incompatible mounts disabled. RAM, drives and fans support independent slot/location choice.
- Removal frees occupancy and removes dependent descendants; the action names attached-part removal. Case-owned parts survive motherboard removal.
- Default Empty first case and reusable My Current PC preset. Presets are validated through the installation API.
- My Current PC: Ryzen 7 PRO 4750G, BIOSTAR B450MHP, one 16GB TEAMGROUP DDR4 module, ASRock RX 9060 XT Steel Legend 16GB identity, Segotep GM750W, Kingston 128GB + Fanxiang 1TB SATA SSDs and dual-fan tower cooler. No M.2 anchor/NVMe installation and no external peripherals.
- Six current case fans remain unresolved inventory, including two confirmed Prism 9 Pro 120mm. Four fan sizes and all six positions are unconfirmed. Manual placement is explicitly a custom layout. Cooler fans do not occupy case mounts.

## Provenance and physical confidence

All GLBs/maps are original PC LAB work. One new MS-01-style case GLB; the existing cooler now includes its second fan. Other original hardware remains reused. Product names/specifications follow founder input; the retained GPU is visibly a generic dual-fan proxy, not an exact triple-fan ASRock model. Board artwork/detail remains generic, while its logical slot availability follows BIOSTAR input. No external model/code dependency or asset import; OPEN_SOURCE_ATTRIBUTION.md remains unchanged.

Reference diagram supports rear 120mm ×1 and side 120mm ×2, plus three top positions. Top 120mm size and scene coordinates are illustrative assumptions. Overall dimensions, exact mount measurements, clearances and factory SATA bracket positions remain unknown/unverified. See BUILD_ARCHITECTURE.md for the reference link and evidence boundaries. Empty case excludes permanent disconnected cables; glass is omitted for service access.

## Cost

Current preset: 8 unique GLBs / 3,088,692 bytes; 46,972 hardware triangles and 50 material meshes, including both SATA drive instances. A custom scene with six case fans and both DIMMs: 9 unique GLBs / 3,293,768 bytes; 66,636 triangles and 91 material meshes. Asset-budget check covers that populated scene. These are geometry/material counts, not measured FPS or total frame draw calls. Existing demand rendering, capped DPR, shared resource cache and 13 original surface maps remain. Archived legacy models are not downloaded by the active preset.

## Validation

Eight targeted builder tests passed: parent-dependent anchors, occupancy, invalid/stale installation rejection, cascade removal, fan inventory, exact preset membership, different-case/rotated-parent transforms, GPU orientation, inherited explosion and known-clearance handling. The asset test was migrated to a modular scene with all six fan positions and two DIMMs; all nine unique assets fit selection bounds and the chosen budget. Embedded PNG/UV structure and centered GLB geometry are checked through the retained helper.

Typecheck, targeted lint and production build passed. Browser smoke covered empty enclosure, motherboard installation by 3D marker, CPU, second-DIMM selection, horizontal GPU, PSU, second SATA tray and side fan installation; the occupied fan location became disabled. My Current PC exposed eight installed parts plus six unresolved fans. Final assembled and exploded preset views were visually inspected, including separated SATA drives and the dual-fan cooler. Direct GPU mesh picking synchronized the sidebar and inspector; its focus action and highlight were visually checked. No interaction regression was observed. The loader/fallback implementation was retained; failure injection was not repeated.

## Working and next step

Run pnpm dev for local preview and pnpm asset:surface to regenerate original geometry/materials and measured asset datums. Build state is in memory; reload intentionally starts empty. Application checkpoint ca862ff follows a1ae63a. At that checkpoint, no remote, push, PR, deployment or publication had occurred. The subsequent private GitHub preservation task retains this application checkpoint and existing history; inspect git status, log and remote for the actual publication state.

Highest-value next phase: verify MS-01 measurements and founder fan positions, then refine the case and exact hardware proxies around those verified datums. Do not start automatically. See ROADMAP.md.

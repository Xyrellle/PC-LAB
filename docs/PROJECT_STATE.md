# PC LAB project state

## Current checkpoint — material and surface realism, September 10, 2026

Completed from 6180003. All 13 component entities retain their geometry, catalog poses, selection/focus, labels, inspector, continuous explosion, GLB contract and procedural fallback. Local only; no remote, push, deployment or publication.

## Surface upgrades

Motherboard: original 512px PCB trace/silkscreen map, socket and slot identifiers, resistor references, mounting rings and authored contact-shadow mask. Socket metal, gold contacts, chips, VRM fins and board now have distinct PBR responses. The contact shadows are hand-authored masks aligned to component locations, not ray-traced baked AO.

GPU: graphite shroud markings/seams, dark polymer fans, brushed aluminum and gold contacts. RAM: spreader markings, distinct green PCB and contacts. SATA SSD: original casing label/borders with separate connector plastic. NVMe: PCB/label artwork with distinct chips and contacts; the label is partly occluded by existing packages. PSU: modular power markings, painted housing, grille metal, polymer fan and rubber mounts. Cooler and all case fans: polymer blades separated from aluminum fins/fasteners, copper pipes and rubber pads. Chassis/cables: paint grain, brushed structural metal and low-gloss cable finish.

Thirteen original generated PNG maps, 128–512px: base color, normal and packed roughness/AO/metalness. All source artwork and bitmap glyphs are locally authored. No external assets or fonts; OPEN_SOURCE_ATTRIBUTION.md is unchanged. docs/materials contains preview maps and hashes; asset reports contain per-GLB metrics and hashes.

## Composition, lighting and limits

Assembled view retains the readable open-service silhouette with clearer surface separation and restrained green accents. Exploded view exposes PCB markings, metal fins and component housings. Existing studio lighting/environment, shadow map, camera, UI and interaction code are unchanged. Some small markings require focus; labels projected onto side faces can stretch. Surface grain is deliberately subtle. No per-part unique unwrap, manufacturing accuracy, cable simulation, transparent panels or ray-traced AO.

## Cost

10 GLBs: 4,096,588 bytes, up from 2,439,576 (+1,657,012). Geometry remains 67,828 visible triangles; material meshes increase from 65 to 75 to separate blades/rubber. Unique source PNGs total 44,973 bytes; embedded copies total 262,468. Most payload growth is two UV streams. Estimated decoded RGBA8 texture storage with mipmaps is 9 MiB across unique GLBs, excluding geometry/framebuffers and driver overhead. RAM/fan instances still share their URL resources. No measured FPS/mobile claim; no new dependency or postprocessing.

## Validation

Typecheck and production build passed. Targeted ESLint passed. Seven asset tests passed: geometry/bounds/reuse/budgets plus embedded PNG payload decompression and UV counts. Node tests load geometry with texture bindings removed; actual texture loading/rendering is checked in the browser. The first test-helper attempt used a data URI and hit Node's missing ProgressEvent; switching the helper to an embedded binary GLB resolved it. No runtime workaround was added.

Browser checked assembled/exploded visuals, motherboard selection/focus/highlight, direct GPU mesh selection synchronized to sidebar/inspector, labels, reset and 50% continuous slider. No interaction regression observed; final browser console returned no warnings or errors. Loading/fallback logic was untouched and was not failure-injected again.

## Reproduce and checkpoint

Run pnpm asset:surface (node scripts/apply-surfaces.mjs) to regenerate base geometry and apply all surfaces; individual base generators alone overwrite surfaces. Preview http://127.0.0.1:5173/. One local checkpoint follows 6180003; use git log -1 for its identifier. No Git identity configuration changed.

Next separate phase: unique UV placement and closer connector seating, especially NVMe label visibility and GPU/PSU side-face markings. Do not automatically start it.

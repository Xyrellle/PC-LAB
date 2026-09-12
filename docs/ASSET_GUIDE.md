# PC LAB model contract

## Legacy inventory (before the case-first migration)

All 13 catalog entities use 10 original GLBs. GPU, RAM and SATA SSD retain category folders; seven additional files live under public/models/system. The RAM URL is shared by ram-a/ram-b and case-fan.glb by all three fan IDs. Exact metrics/bounds/checksums are recorded in gpu-asset-report.json, ram-ssd-asset-report.json and system-asset-report.json.

## Units and transforms

- Right-handed glTF/Three coordinates; exported GLBs use meters, identity root and a baked bounding-center pivot. The scene uses 1 unit = 0.1 meter; catalog asset.scale is 10 and offsets are zero.
- The system authoring helper accepts scene units and scales vertices by 0.1 before exporting; older GPU/RAM/SSD generators author directly in meters.
- GPU canonical geometry retains +Z fan face, +X long axis and now -Y contact edge. Its catalog X rotation of +90 degrees installs fans downward and contacts toward the motherboard. RAM long axis is Y and broad faces ±X. Board, CPU, SSD, NVMe and fans use +Z inspection faces. PSU fan is on +Y.
- Catalog dimensions must conservatively enclose centered scaled geometry. They drive highlight, labels and focus. Do not infer dimensions from filenames or old checkpoints.
- PartEntity owns assembled/exploded transforms. Position and scale interpolate linearly; rotation uses quaternion slerp through the existing damped factor. Asset animation tracks are unnecessary.
- Optional focusDirection uses world axes; GPU uses [0.65, 0.45, 1]. Geometry orientation changes require checking focus and bounds. Keep stable IDs even when revising positions for spacing.

## Resources, loading and selection

ModelAsset uses useGLTF(path, false, false) and Drei Clone inside asset-path-keyed error boundaries and Suspense. Geometry/material resources are cached and shared; independent clones own scene nodes. dispose=null prevents individual instances from disposing shared resources. Selection remains a separate bounding-edge overlay; do not mutate cached materials. Clones cast and receive the studio shadow pass.

Identical repeated components should reuse the exact asset URL. This saves payload and resource duplication but is not InstancedMesh draw batching. RAM contributes five material meshes per instance; each case fan six.

Pending and failed assets use the original procedural component under the same transform/picking wrapper. Selected components show category-driven Loading/Simplified labels. A changed URL resets the boundary; retrying a failed same URL requires reload. Draco/Meshopt, external textures, skins, LOD and cache eviction are outside the current contract.

## Authoring and validation

1. Verify exact source and asset license before importing external content; a repository code license is insufficient. Record modification/redistribution rights and required attribution separately.
2. Export a self-contained GLB with normals, opaque PBR materials, identity root and centered geometry. Merge by material and index vertices. Retain editable original sources.
3. Point the existing catalog entry at the file, set measured bounds and review assembled/exploded spacing and focus.
4. Parse the file through GLTFLoader; check bounds and combined scene cost. Smoke-test direct/sidebar selection, focus and explosion after visual changes. Recheck fallback if loading logic changes.

## Previous geometry-only checkpoint cost

2,439,576 bytes across 10 unique GLBs; 67,828 hardware triangles and 65 material meshes including repeated instances. The 1024 directional shadow map adds a depth pass, and a local 128-resolution environment is captured once. No texture assets or external HDRI. These are asset counts, not an FPS or whole-frame draw-call benchmark. Compression remains unnecessary for this local checkpoint.

## Original surface workflow

Run pnpm asset:surface to regenerate all geometry and apply embedded surfaces. The individual base generators overwrite textured GLBs. scripts/surface-maps.mjs authors compact PNGs with original bitmap glyphs; scripts/apply-surfaces.mjs embeds them, assigns PBR factors and updates reports. docs/materials previews are documentation, not additional runtime requests.

TEXCOORD_0 contains planar marking UVs (RAM uses its Y/Z broad face). TEXCOORD_1 contains repeating per-face finish UVs. Base color uses sRGB; normal and packed ORM are linear. ORM channels: R authored occlusion, G roughness, B metallic weight; PBR factors multiply map values. Only motherboard uses the AO binding; it is an authored contact mask, not a ray-traced bake. Repeat finish maps, clamp labels. All PNGs are 128, 256 or 512px; no external map/brand/font dependencies. Existing opaque material, cache, selection and fallback contracts apply unchanged. Future unique unwraps should replace stretched planar side-face marks without changing catalog transforms.

Surface checkpoint 6eabd4a cost: 4,096,588 bytes across ten GLBs; 67,828 visible hardware triangles and 75 material meshes. Thirteen unique PNGs total 44,973 bytes, embedded copies 262,468 bytes. Estimated RGBA8 decoded texture storage including mipmaps is 9 MiB; not a measured GPU-memory/FPS benchmark. Case fans now use six material batches; RAM remains five. See surface-report.json for baseline comparison. Tests validate embedded PNG and UV structure and geometry-only GLTF loading; browser smoke validates actual texture rendering.

## Mechanical anchors

assembly-layout.json defines front +X, rear -X, up +Y, open side +Z and the case/motherboard/socket hierarchy. Anchor offsets and withdrawal vectors are expressed in case axes; parent translations are inherited and parent datums remain unrotated. mounts.ts applies the existing XYZ installation rotation to the measured authored center before adding the mount origin. PartEntity still owns all independent interpolation and picking. Do not parent moving parts to moving scene meshes.

The generation reports now retain authoringCenterMeters. pnpm asset:surface writes compact asset-datums.json (scene-unit centers/bounds) for the runtime catalog. After geometry or layout changes regenerate before preview/build. This preserves centered GLBs, identity asset roots, scale 10 and zero asset offsets while accurately locating sockets/contact surfaces. Catalog bounds are measured, rounded outward and used in the part's local frame. Labels compensate for fixed installation rotation to remain above the component.

The motherboard PCB color/AO projection is tied to authored board coordinates so removing decorative cable geometry cannot move the silkscreen. New case holes, front/rear mounts and PSU/storage brackets share layout datums. Harness endpoints represent connected assembly and unplugged explosion; no physics is implied. Current mechanical checkpoint: 3,343,824 GLB bytes, 62,496 visible hardware triangles and 76 material meshes. Existing 13 maps and estimated 9 MiB texture memory remain.

## Case-first contract (current)

Active runtime assets are selected through ComponentDefinition and CaseDefinition, not the legacy fixed catalog above. MS-01 uses public/models/cases/ms01.glb. The new case and its runtime fan/storage anchors share ms01-case.json. Its coordinates are illustrative scene units; asset bounds must never be presented as verified commercial product dimensions.

Anchors now use their owner's authored coordinate frame with full parent rotation composition. A component-specific mounting adjustment locates the authored mesh origin from its mount. Only after composition does resolveBuild add the rotated measured authoring center. This supersedes the old case-axis-only runtime convention. Continue exporting centered meter GLBs with identity roots, scale 10 and zero asset offsets. PartEntity still interpolates independent resolved endpoints; scene nodes are not physically reparented.

The original cooler contains two fans in one asset. The empty MS-01 case excludes permanent component harnesses. Product IDs and visual model IDs remain distinct: named products can use original generic representations when clearly labeled. Do not add slots merely because a generic proxy has decorative slot geometry. B450MHP has no logical M.2 anchor.

Current preset: 8 unique GLBs, 3,088,692 bytes, 46,972 triangles, 50 material meshes. With six manually placed case fans and the second DIMM: 9 unique GLBs, 3,293,768 bytes, 66,636 triangles, 91 material meshes. Legacy original chassis and NVMe remain archived/reusable but are absent from the preset. See BUILD_ARCHITECTURE.md for ownership, preset inventory and evidence confidence.

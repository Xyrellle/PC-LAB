# PC LAB model contract

## Current inventory

All 13 catalog entities use 10 original GLBs. GPU, RAM and SATA SSD retain category folders; seven additional files live under public/models/system. The RAM URL is shared by ram-a/ram-b and case-fan.glb by all three fan IDs. Exact metrics/bounds/checksums are recorded in gpu-asset-report.json, ram-ssd-asset-report.json and system-asset-report.json.

## Units and transforms

- Right-handed glTF/Three coordinates; exported GLBs use meters, identity root and a baked bounding-center pivot. The scene uses 1 unit = 0.1 meter; catalog asset.scale is 10 and offsets are zero.
- The system authoring helper accepts scene units and scales vertices by 0.1 before exporting; older GPU/RAM/SSD generators author directly in meters.
- GPU now uses +Z fan face for its vertical display mount, +X long axis; bounds in scene units are enclosed by [2.23, 1.32, 0.54]. RAM long axis is Y and broad faces ±X. Board, CPU, SSD, NVMe and fans use +Z inspection faces. PSU fan is on +Y.
- Catalog dimensions must conservatively enclose centered scaled geometry. They drive highlight, labels and focus. Do not infer dimensions from filenames or old checkpoints.
- PartEntity owns assembled/exploded transforms. Position and scale interpolate linearly; rotation uses quaternion slerp through the existing damped factor. Asset animation tracks are unnecessary.
- Optional focusDirection uses world axes; GPU uses [0.45, 0.35, 1]. Geometry orientation changes require checking focus and bounds. Keep stable IDs even when revising positions for spacing.

## Resources, loading and selection

ModelAsset uses useGLTF(path, false, false) and Drei Clone inside asset-path-keyed error boundaries and Suspense. Geometry/material resources are cached and shared; independent clones own scene nodes. dispose=null prevents individual instances from disposing shared resources. Selection remains a separate bounding-edge overlay; do not mutate cached materials. Clones cast and receive the studio shadow pass.

Identical repeated components should reuse the exact asset URL. This saves payload and resource duplication but is not InstancedMesh draw batching. RAM contributes five material meshes per instance; each case fan four.

Pending and failed assets use the original procedural component under the same transform/picking wrapper. Selected components show category-driven Loading/Simplified labels. A changed URL resets the boundary; retrying a failed same URL requires reload. Draco/Meshopt, external textures, skins, LOD and cache eviction are outside the current contract.

## Authoring and validation

1. Verify exact source and asset license before importing external content; a repository code license is insufficient. Record modification/redistribution rights and required attribution separately.
2. Export a self-contained GLB with normals, opaque PBR materials, identity root and centered geometry. Merge by material and index vertices. Retain editable original sources.
3. Point the existing catalog entry at the file, set measured bounds and review assembled/exploded spacing and focus.
4. Parse the file through GLTFLoader; check bounds and combined scene cost. Smoke-test direct/sidebar selection, focus and explosion after visual changes. Recheck fallback if loading logic changes.

## Current cost

2,439,576 bytes across 10 unique GLBs; 67,828 hardware triangles and 65 material meshes including repeated instances. The 1024 directional shadow map adds a depth pass, and a local 128-resolution environment is captured once. No texture assets or external HDRI. These are asset counts, not an FPS or whole-frame draw-call benchmark. Compression remains unnecessary for this local checkpoint.

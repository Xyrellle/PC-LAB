# Independent GLB asset contract

## Unit and axes

- Right-handed Three.js/glTF coordinates: +X right, +Y up, +Z toward the open inspection side; rotations in XYZ radians.
- The V1 scene is schematic: one world unit represents 0.1 meter (10 cm), making the case about 45 cm tall. glTF convention is meters; set `asset.scale: 10` for a correctly meter-scaled file. If exporting other units, normalize them deliberately rather than changing camera behavior.
- Put the asset origin at the logical center of the component. Apply object transforms in the authoring tool. Author geometry around that center with identity root rotation. Internal corrections belong inside the GLB or asset offset/scale wrapper.
- `dimensions` is the conservative unrotated local bounding size in world units, after asset scale and including offset. It controls the selection box, label anchor, and camera distance. Check it when replacing a part.

## Catalog and replacement

The `PCComponent` record owns ID, category, metadata, assembled/exploded position, Euler rotation, and scale. Positions and dimensions are world units. Keep IDs stable when replacing geometry. Avoid a giant inseparable system-unit GLB.

1. Put a provenance-cleared model in `public/models/<category>/<part-id>.glb`.
2. Add `asset: { path: '/models/gpu/example.glb', scale: 10 }` to that catalog entry, using its correct conversion scale. This is a schema example; no such model is included.
3. Update dimensions and both poses. A model's meshes remain descendants of the existing selectable entity wrapper, so their raycast clicks select the same part.
4. The loader clones the cached glTF scene. Its materials/geometry may remain shared. Do not mutate shared materials for selection; the selection outline is a separate entity overlay.
5. Test both endpoints, halfway, 3D/sidebar selection, focus, label placement, and reset. Check the console and network for missing resources.

`PartEntity` owns the outer transform. `ImportedPart` owns local asset correction. Position and scale are linearly interpolated; rotations use quaternion slerp so wraparound takes the shortest arc. No animation timeline is required.

## Loading and failure

Each asset has its own Suspense placeholder and error boundary. The procedural part remains visible while loading or when an asset fails. Changing the asset path resets the boundary. An intentionally failed-asset case has not yet been exercised with an actual GLB; add that test with the first model. Error reporting is currently developer-console based.

## Materials and packaging

- Prefer glTF metallic-roughness PBR, reasonable roughness, opaque materials, and a small number of material slots. Avoid emissive lighting on every surface.
- Author normals, UVs, and sensible pivots; remove hidden interior geometry and unused nodes, cameras, lights, and animation tracks.
- Embed or colocate properly licensed textures; never hotlink assets. Record model and texture licenses separately from code.
- Start with ordinary GLB. Before enabling Draco/Meshopt or KTX2, bundle the corresponding decoder/transcoder locally and explicitly configure the loader. Do not assume decoder CDNs are available in local/offline use.
- No imported model, remote decoder, texture, animation clip, or third-party hardware asset is included in this checkpoint.

## Extension points

Category/kind types include HDD and cables, but the bootstrap catalog intentionally contains neither. Their geometry and routing remain future work. Optional manufacturer/model/compatibility data and the `BuildPreset` type are schema extension points, not implemented validation or replacement UI.

References: [Khronos glTF specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), [Drei useGLTF](https://drei.docs.pmnd.rs/loaders/gltf-use-gltf).

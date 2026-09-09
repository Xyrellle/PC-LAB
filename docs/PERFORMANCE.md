# Performance foundation

- `Canvas` uses demand rendering and caps DPR at 1.5. OrbitControls invalidates frames during input/damping. Explosion and camera easing request frames until settled; there is no idle fan animation.
- Animation state lives in refs. `useFrame` mutates object transforms with reusable vectors/quaternions rather than calling React state setters each frame.
- Position/scale interpolation and quaternion slerp are separate from model rendering. Procedural geometry remains mounted as the slider moves.
- Models load behind a lazy viewport and per-asset Suspense boundaries. Failed models retain their procedural fallback.
- R3F disposes declaratively owned procedural geometry/materials on unmount. Cached GLTF resources are shared; clones must not dispose or mutate resources owned by the loader cache. Manage cache eviction only when an actual replacement flow exists.
- The bootstrap has modest geometric detail but repeats some simple meshes/materials. Before adding many more fans or fins, profile calls and use shared geometry/materials or instancing where beneficial. No premature asset registry or LOD framework is installed.
- Suggested first detailed-asset budgets: approximately 150k total visible triangles, under 100 draw calls, mostly 1K textures (2K only where inspection proves necessary). These are starting targets, not measured guarantees.
- Later: mesh optimization, Meshopt/Draco, KTX2/Basis textures, selective LOD and adaptive quality. Configure local decoders and check unsupported-device fallback before shipping compressed files.
- Avoid real-time shadows and postprocessing until profiling demonstrates acceptable cost. Current lighting is ambient/hemisphere/directional without shadow maps or external HDR images.
- Desktop first. Narrow screens stack panels and retain touch orbit. Real mobile GPU performance and low-memory/context-loss recovery are not comprehensively tested.
- Respect reduced motion. No external font, image, API, analytics, or asset request is needed by the default app.

Following the official [R3F scaling performance guidance](https://r3f.docs.pmnd.rs/advanced/scaling-performance), invalidation schedules a frame; it does not synchronously render one. The frame loop must keep requesting frames while interpolation is active.

## Phase 2 GPU measurement

The first original GLB is 185,604 bytes (181.25 KiB), with 4,656 triangles and seven opaque material meshes. It has no texture memory or decoder/network dependency. Geometry is merged by material and indexed before export. This is a practical initial budget, not a measured FPS guarantee. See `gpu-asset-report.json` and `ASSET_GUIDE.md`.

The new `ModelAsset` loader explicitly disables Draco/Meshopt setup and keeps cloned cached resources under `dispose={null}`. The known-good procedural GPU remains its loading/error fallback. No rendering-loop or postprocessing change was made for this asset.

# Open-source attribution

## Original application work

The PC LAB UI, procedural hardware, catalog, and transform/selection integration were authored for this project. No code or hardware models were copied or adapted from another PC explorer. `brickshow/pc-anatomy` was suggested in the brief but was not fetched or reused; no attribution to it is claimed or required by this work.

## Documentation references

- React Three Fiber official documentation: https://r3f.docs.pmnd.rs/advanced/scaling-performance and https://r3f.docs.pmnd.rs/api/hooks. Used as technical reference for demand rendering/invalidation and frame hooks, not copied source.
- Vite official guide: https://vite.dev/guide/. Used to confirm runtime requirements.

## Package dependencies

React, React DOM, Three.js, React Three Fiber, and Drei are installed from npm as unmodified dependencies. Their package licenses and notices remain in `node_modules`; preserve required upstream notices when redistributing bundled software. TypeScript, Vite, ESLint, Vitest, Prettier and related plugins/types are development dependencies. The committed pnpm lockfile records exact installed versions and transitive dependencies.

Direct runtime package license fields verified locally: React 19.2.8, React DOM 19.2.8, Three.js 0.180.0, React Three Fiber 9.7.0, and Drei 10.7.8 each declare MIT. No upstream package source was modified.

No third-party models, textures, images, icon package, or font files are bundled in the app. The original SVG interface icons and cube mark are authored locally. The Founder-supplied screenshot is retained only as `docs/design-reference.png`, not served in the app or treated as licensed commercial hardware imagery. System font names are CSS fallbacks. The future model importer must record each asset's source URL, author, exact license, required notices, modified files, and changes here before inclusion. A repository code license must never be assumed to cover its assets.

## Phase 2 original GPU asset

- File: `public/models/gpu/pc-lab-dual-fan.glb`.
- Author/provenance: Codex for PC LAB, authored locally using the retained `scripts/generate-gpu.mjs` source. It is an original schematic unbranded GPU, not a reconstruction of a named commercial card.
- Source URL: not applicable; no external model was imported. A short search did not establish a suitable asset with verified provenance, so the Founder-authorized original-asset route was used.
- External asset license: none. There is no imported asset attribution, share-alike, or noncommercial condition. No public license has been assigned to the project-original GLB by this checkpoint; the Founder decides any later publication/license policy.
- Modification/redistribution: no third-party model license is being relied on or inherited. The editable generator is retained for PC LAB's future modifications. Do not describe the asset as CC0, CC-BY, or publicly licensed.
- Dependencies used to generate/export: existing Three.js geometry helpers, BufferGeometryUtils, and GLTFExporter (unmodified MIT-licensed dependency). No external mesh, texture, brand logo, font, or image is embedded.
- Geometry treatment: baked centered pivot; merged by material; indexed; unused UV data removed. Exact size, bounds, complexity, and checksum are in `docs/gpu-asset-report.json`.

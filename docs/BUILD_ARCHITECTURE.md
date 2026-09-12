# Case-first build architecture

## Runtime data and ownership

`src/types/build.ts` separates CaseDefinition, ComponentDefinition, MountAnchor, BuildInstallation, BuildState and BuildPreset. Product identity and specifications live in `src/data/components.ts`; reusable asset URLs and component mounting adjustments do not carry global installed positions. `src/data/cases.ts` is the case library; its first entry imports `ms01-case.json`.

The selected case is the physical root (`case`). Anchors have owner-local positions, XYZ Euler orientations, withdrawal vectors, mount types, format constraints and evidence notes. Runtime anchor keys combine the owner **instance ID** and local anchor ID. Two identical RAM, drive or fan products can have separate installations while sharing a GLB.

The case owns the motherboard tray, PSU bay, six fan positions, two SATA trays, expansion region, side radiator region and routing channel. The motherboard owns the AM4 socket, two DDR4 slots, PCIe x16 and a representative PCIe x1 anchor plus a connector region. BIOSTAR B450MHP intentionally exposes **no M.2 anchor**. A future board can expose `m2` anchors without changing the resolver. CPU owns the cooler contact anchor. Both fans inside the dual-fan cooler remain geometry within that assembly and never occupy case fan anchors.

## State, occupancy and mutation

BuildState holds selectedCaseId, a configuration label, installations and unresolved inventory. Each installation stores an instance ID, catalog component ID, parent instance ID and local mount ID. Occupancy is derived from installations, never cached separately. Parent anchors only exist while the parent is installed.

`install` resolves authoritative anchor data, rejects unknown parents, invalid types/formats, occupied mounts, duplicate instance IDs and unavailable inventory. Known GPU/PSU or anchor length constraints are checked only when both dimensions are known. Board form factor and a case expansion region are required. Unknown clearances remain visibly unverified; successful installation is not a dimensional, electrical or BIOS certification. Future radiator shared-region occupancy is intentionally not an active workflow: no radiator product can currently be installed.

`remove` cascades through all descendants. Its button names the number of attached parts that will also be removed. Independent case-owned parts remain. Removed preset fan inventory is returned to the unresolved list. Case/preset changes replace the in-memory build. Reload starts empty; persistence is outside this goal.

## Transform derivation

`authoredPose` recursively composes:

parent authored pose × anchor local transform × component mounting adjustment.

`mount-transform.ts` provides lightweight matrix/basis math, including rotated parents, without eagerly bundling Three in the UI entry. Independently tested against Three matrices. The final render transform adds the rotated measured authoring center from asset-datums.json. Thus centered identity-root GLBs retain their existing contract while logical anchors refer to actual authored sockets, contact edges and mounting planes.

The GPU uses its motherboard PCIe anchor plus a component-specific contact-edge adjustment; the first case tray and rear expansion region align that horizontal placement. New cases must author board and expansion datums coherently; there is no automatic arbitrary-case collision/fastener solver.

Exploded poses compose each ancestor's local withdrawal before descending. Board children inherit board withdrawal; cooler inherits CPU withdrawal. Fixed installation orientations persist. Existing PartEntity, GLB loading/cache/fallback and damped continuous interpolation remain. Temporary mount markers use the same factor. Selection/labels/focus consume the resolved installed parts, not the legacy fixed catalog.

## Presets and UI

`src/data/presets.ts` references real catalog IDs and owner/mount IDs. Loading goes through the same install validator. Empty first case is startup. My Current PC installs eight components: board, CPU, one RAM module, GPU, PSU, two SATA drives and dual-fan cooler. No NVMe or external peripherals. Six case fans remain inventory: two confirmed Prism 9 Pro 120mm; four have unknown size. All physical positions remain unconfirmed. Placing a confirmed fan creates a custom layout; unknown-size fans are blocked instead of assigned an invented size.

The sidebar selects a case/preset, switches Installed/Add parts and exposes unresolved inventory. The inspector becomes a mount chooser while adding. Green available markers and buttons install into a chosen location. Occupied/wrong-format locations are disabled with a reason. Removal, exploration, orbit, focus, labels and explode remain available.

## First case evidence and limits

The founder-supplied product images are physical-layout references. The [provided Shopee listing](https://shopee.ph/Jungle-Leopard-MS-01-MATX-PC-Case-Black-White-i.854953902.43211996815) identifies the MS-01; its accessible extracted content did not verify exact dimensions/clearances. The diagram shows three top positions, one rear 120mm position and two side 120mm positions / a 240 radiator designation. Top 120mm sizing is an illustrative assumption, explicitly annotated. Exact coordinates, overall dimensions, GPU/cooler/PSU clearances and factory drive brackets remain unverified. Two original captive SATA trays provide distinct logical and visible mounting hardware; their factory locations are not claimed.

The original open service enclosure omits glass and permanent cables so an empty case stays empty. All geometry/maps remain locally authored. No commercial logo or model was imported. Existing generic board markings and dual-fan GPU geometry are illustrative proxies, not exact BIOSTAR/ASRock reproductions.

## Migration and extending

`catalog.ts`, `mounts.ts` and assembly-layout.json remain legacy reference/asset-authoring fixtures; active App/Viewport use `resolveBuild`. Retained legacy chassis/NVMe assets are not loaded by the preset. No existing asset was discarded. Add a case definition and original model with measured authoring datums to extend the library; add component-owned anchors for new boards. Tests demonstrate a second, translated/rotated case map without rewriting build logic. Only MS-01 is currently offered in the UI.

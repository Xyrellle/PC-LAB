# PC LAB project state

## Current checkpoint — mechanical layout correction, September 10, 2026

Continued from approved 6eabd4a using the supplied real desktop photo as a physical layout reference only. No brands, commercial geometry or cosmetic design copied. Conventional tower topology now takes priority over display-style positioning. Local only; no remote, push, PR, deployment or publication.

## Installed relationships

Case axes: front +X, rear -X, up +Y, open service side +Z. The motherboard tray is at Z=-1.10, with the PCB at Z=-0.99 on six standoffs. Rear-facing I/O apertures align with a rear surround; expansion-slot rails now occupy the rear YZ plane. Front intake plates attach to structural rails; the upper rear exhaust plate has a cradle tied to the roof and rear upright.

CPU sits on the socket contact plane. The retained tower cooler is rotated so its cold plate contacts the CPU and its fan faces the front intake direction. Heatpipe bends remain above the contact face. Separate RAM IDs seat their contact edges in the two DIMM slots. NVMe lies parallel to the PCB on a modeled M.2 socket/standoff between CPU and PCIe.

GPU is installed horizontally, fans down, bracket toward the rear, length toward the front, edge contacts in the primary PCIe slot. The detailed GPU remains; its connector edge and auxiliary socket were corrected to the appropriate sides. The obsolete vertical support shelf and riser were removed.

PSU mounts bottom/rear on rails beneath a vented shroud, with its grille facing the shroud opening and modular ports facing the internal routing area. SATA SSD sits in a captive lower-front bracket attached to the floor. Original fan, PSU, CPU, NVMe, RAM and SSD GLBs remain byte-identical to 6eabd4a.

## Anchors and explosion

assembly-layout.json is the shared case-axis anchor specification used by the chassis authoring script and catalog. mounts.ts resolves parent translations and installation rotations; it does not reparent scene nodes. asset-datums.json is regenerated with measured authoring-center corrections and dimensions, so centered GLBs land on physical datums rather than guessed bounding centers. Parent datums (case, motherboard, CPU socket) remain unrotated; child orientations are specified in case axes.

CPU, cooler, RAM, GPU and NVMe withdraw outward from the board, inheriting its smaller tray withdrawal. Different outward distances expose the stack. Front fans separate forward, rear fan backward, PSU slides rearward, and SSD separates from its bracket toward the service side. Installation orientations remain fixed at both endpoints. The existing continuous damped interpolation engine is unchanged.

Default camera shows the installed tower from the front/open-side quarter. The exploded overview moves toward the rear/open-side quarter to expose the withdrawn PSU. Labels remain above rotated parts; highlight boxes rotate with their assets. Selection, inspector, focus, reset, loader/cache and procedural fallback remain intact.

## Cabling

Chassis-owned lightweight bundles originate at the PSU's modeled modular sockets and terminate at board 24-pin, EPS and GPU auxiliary plugs. SATA power/data reach the SSD and board SATA header. A front I/O lead runs from the top/front control block to the board header. Routing openings match behind-tray transitions. Cable curves use restrained tangents to avoid excessive overshoot. Harnesses remain with the chassis and are displayed unplugged during explosion; there is no cable physics or live endpoint attachment.

## Cost and provenance

All 13 entities still use 10 original GLBs. Only four GLB files changed: chassis, motherboard, GPU and cooler. All 13 original surface maps remain unchanged. Payload is 3,343,824 bytes (3.34 MB), versus 4,096,588 at 6eabd4a. Visible hardware is 62,496 triangles across 76 material meshes. Removed display mounts/decorative routing and revised chassis perforations offset new mounting geometry. Estimated decoded textures remain 9 MiB including mipmaps; no FPS or mobile benchmark claimed. No new external assets or dependencies.

## Validation

Typecheck, targeted lint and production build passed. Nineteen relevant catalog/asset/transform/mount tests passed. New checks cover socket/cold-plate contact, RAM and M.2 seating, horizontal GPU and fan normals, rear bracket alignment, centered-asset placement and selected major-part AABB clearances at 0/25/50/75/100%. These are targeted coarse checks, not a complete triangle-level collision simulation. Affected geometry/anchor checks were repeated only after final corrections.

Browser: assembled and exploded visuals inspected, PSU and GPU focus checked, direct GPU mesh picking synchronized to sidebar/inspector, partial slider and separate RAM selection checked. No observed interaction regression; final browser console contained no warnings or errors. Fallback logic was not changed or failure-injected again.

## Reproduce / remaining compromises

Run pnpm asset:surface after changing layout or authored geometry; it regenerates the GLBs, center datums and reports while preserving the surface workflow. Start the local preview with pnpm dev. One local checkpoint follows 6eabd4a; consult git log -1 for its hash. Command-scoped commit identity only.

This is an illustrative ATX-style service chassis, not a dimension-certified commercial enclosure. Mounting hardware and cable plugs are simplified; cables disconnect visually in exploded mode; not every small fastener is independently animated. Some seated hardware is naturally occluded. No exact screw threads, latch operation or exhaustive swept-volume collision solver. Existing planar marking limitations remain. Do not begin another phase automatically.

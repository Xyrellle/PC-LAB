import { cases } from "../data/cases";
import { componentById } from "../data/components";
import datums from "../data/asset-datums.json";
import type {
  AvailableAnchor,
  BuildInstallation,
  BuildState,
  ComponentDefinition,
} from "../types/build";
import type { PCComponent, Transform, Vec3 } from "../types/pc";
import { add, compose, euler, identity, rotate } from "./mount-transform";
import type { Pose } from "./mount-transform";

export function emptyBuild(caseId = "ms01"): BuildState {
  if (!cases[caseId]) throw Error("Unknown case");
  return {
    selectedCaseId: caseId,
    configuration: "Empty first case",
    installations: [],
    unassigned: [],
  };
}
export function anchorsFor(build: BuildState): AvailableAnchor[] {
  const owners = [
    { id: "case", anchors: cases[build.selectedCaseId].anchors },
    ...build.installations.map((i) => ({
      id: i.id,
      anchors: componentById[i.componentId].anchors,
    })),
  ];
  return owners.flatMap((owner) =>
    owner.anchors.map((a) => ({
      ...a,
      ownerId: owner.id,
      key: `${owner.id}:${a.id}`,
    })),
  );
}
export function compatibility(
  build: BuildState,
  component: ComponentDefinition,
  anchor: AvailableAnchor,
): { allowed: boolean; reason: string } {
  const reject = (reason: string) => ({ allowed: false, reason });
  const actual = anchorsFor(build).find((a) => a.key === anchor.key);
  if (!actual) return reject("Parent or mount is no longer available");
  // Resolve authoritative data instead of trusting a caller-supplied anchor.
  anchor = actual;
  if (
    build.installations.some(
      (i) =>
        i.parentComponentId === anchor.ownerId && i.mountAnchorId === anchor.id,
    )
  )
    return reject("Occupied");
  if (anchor.type !== component.mountType)
    return reject("Different mount type");
  if (!anchor.formats.includes(component.format))
    return reject(
      component.format === "unknown"
        ? "Fan size unconfirmed"
        : `Requires ${anchor.formats.join(" / ")}`,
    );
  const selectedCase = cases[build.selectedCaseId];
  if (
    component.kind === "board" &&
    !selectedCase.motherboardSupport.includes(component.format)
  )
    return reject("Case does not support this board format");
  if (
    component.kind === "gpu" &&
    !selectedCase.anchors.some(
      (a) => a.type === "expansion" && a.formats.includes(component.format),
    )
  )
    return reject("Case has no matching expansion region");
  const clearance =
    anchor.maxLengthMm ??
    (component.kind === "gpu"
      ? selectedCase.clearances.gpuLengthMm
      : component.kind === "psu"
        ? selectedCase.clearances.psuLengthMm
        : null);
  if (
    clearance != null &&
    component.lengthMm != null &&
    component.lengthMm > clearance
  )
    return reject("Exceeds known length clearance");
  return {
    allowed: true,
    reason: anchor.confidence
      ? `Available · ${anchor.confidence}`
      : "Available · exact clearances unverified",
  };
}
export function installationChoices(build: BuildState, componentId: string) {
  const component = componentById[componentId];
  if (!component) return [];
  return anchorsFor(build)
    .filter((a) => a.type === component.mountType)
    .map((a) => ({ ...a, ...compatibility(build, component, a) }));
}
export function install(
  build: BuildState,
  componentId: string,
  key: string,
  inventoryId?: string,
  requestedId?: string,
): BuildState {
  const definition = componentById[componentId],
    a = anchorsFor(build).find((a) => a.key === key);
  if (!definition || !a) throw Error("Component or parent mount unavailable");
  const result = compatibility(build, definition, a);
  if (!result.allowed) throw Error(result.reason);
  if (
    inventoryId &&
    !build.unassigned.some(
      (i) => i.id === inventoryId && i.componentId === componentId,
    )
  )
    throw Error("Inventory item unavailable");
  let suffix = 1;
  while (build.installations.some((i) => i.id === `${componentId}-${suffix}`))
    suffix++;
  const id = requestedId ?? `${componentId}-${suffix}`;
  if (id === "case" || build.installations.some((i) => i.id === id))
    throw Error("Duplicate installation ID");
  return {
    ...build,
    configuration: "Custom build",
    installations: [
      ...build.installations,
      {
        id,
        componentId,
        parentComponentId: a.ownerId,
        mountAnchorId: a.id,
        ...(inventoryId ? { inventoryId } : {}),
      },
    ],
    unassigned: build.unassigned.filter((i) => i.id !== inventoryId),
  };
}
export function removalIds(build: BuildState, id: string): Set<string> {
  const ids = new Set([id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const i of build.installations)
      if (ids.has(i.parentComponentId) && !ids.has(i.id)) {
        ids.add(i.id);
        changed = true;
      }
  }
  return ids;
}
export function remove(build: BuildState, id: string): BuildState {
  if (id === "case")
    throw Error("Choose an empty case to change the physical root");
  const ids = removalIds(build, id);
  return {
    ...build,
    configuration: "Custom build",
    installations: build.installations.filter((i) => !ids.has(i.id)),
    unassigned: [
      ...build.unassigned,
      ...build.installations
        .filter((i) => ids.has(i.id) && i.inventoryId)
        .map((i) => ({
          id: i.inventoryId!,
          componentId: i.componentId,
          note: "Current PC fan; physical position unconfirmed",
        })),
    ],
  };
}
export function authoredPose(
  build: BuildState,
  id: string,
  exploded = false,
  visited = new Set<string>(),
): Pose {
  if (id === "case") return identity();
  if (visited.has(id)) throw Error("Cyclic mounting relationship");
  visited.add(id);
  const i = build.installations.find((i) => i.id === id);
  if (!i) throw Error("Missing installation parent");
  const a = anchorsFor(build).find(
    (a) => a.ownerId === i.parentComponentId && a.id === i.mountAnchorId,
  );
  if (!a) throw Error("Missing mount");
  const parent = authoredPose(build, i.parentComponentId, exploded, visited);
  const mount = compose(
    parent,
    add(a.position, exploded ? a.withdraw : [0, 0, 0]),
    a.rotation,
  );
  const adjustment = componentById[i.componentId].adjustment;
  return compose(mount, adjustment.position, adjustment.rotation);
}
export function anchorPosition(
  build: BuildState,
  a: AvailableAnchor,
  exploded = false,
): Vec3 {
  return compose(
    authoredPose(build, a.ownerId, exploded),
    a.position,
    a.rotation,
  ).position;
}
function centered(pose: Pose, path: string): Transform {
  const datum = datums[path as keyof typeof datums];
  return {
    position: add(pose.position, rotate(pose.basis, datum.center as Vec3)),
    rotation: euler(pose.basis),
    scale: [1, 1, 1],
  };
}
export function resolveBuild(build: BuildState): PCComponent[] {
  const selectedCase = cases[build.selectedCaseId];
  const shape = (path: string) =>
    datums[path as keyof typeof datums].size.map(
      (v) => Math.ceil(v * 100) / 100 + 0.01,
    ) as Vec3;
  const root: PCComponent = {
    id: "case",
    name: selectedCase.name,
    category: "Case",
    kind: "case",
    color: "#859b93",
    asset: { path: selectedCase.assetPath, scale: 10, offset: [0, 0, 0] },
    dimensions: shape(selectedCase.assetPath),
    assembled: centered(identity(), selectedCase.assetPath),
    exploded: centered(identity(), selectedCase.assetPath),
    metadata: {
      description: selectedCase.metadata.model,
      specifications: {
        Format: selectedCase.category,
        Dimensions: selectedCase.dimensions.confidence,
        Clearances: "Unverified",
        Mounts: selectedCase.metadata.notes,
      },
    },
  };
  return [
    root,
    ...build.installations.map((i: BuildInstallation): PCComponent => {
      const c = componentById[i.componentId];
      const a = anchorsFor(build).find(
        (a) => a.ownerId === i.parentComponentId && a.id === i.mountAnchorId,
      )!;
      return {
        id: i.id,
        name: c.name,
        kind: c.kind,
        category: c.category,
        color: c.color,
        asset: c.asset,
        dimensions: shape(c.asset.path),
        assembled: centered(authoredPose(build, i.id), c.asset.path),
        exploded: centered(authoredPose(build, i.id, true), c.asset.path),
        metadata: {
          ...c.metadata,
          specifications: {
            ...c.metadata.specifications,
            Mount: a.label,
            "Visual representation": c.modelNote,
          },
        },
      };
    }),
  ];
}

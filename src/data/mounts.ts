import layout from "./assembly-layout.json";
import datums from "./asset-datums.json";
import type { Transform, Vec3 } from "../types/pc";

export type MountId = keyof typeof layout.mounts;
export const mounts = layout.mounts;

// Mechanical anchors use the case axes. Parent translation is inherited;
// installation orientation stays in case axes, so this adds no scene parenting.
// The parent datums (case, PCB and socket) deliberately remain unrotated.
export function mountingOrigin(id: MountId, exploded = false): Vec3 {
  const mount = mounts[id];
  const parent = mount.parent
    ? mountingOrigin(mount.parent as MountId, exploded)
    : [0, 0, 0];
  return mount.offset.map(
    (v, i) => v + parent[i] + (exploded ? mount.withdraw[i] : 0),
  ) as Vec3;
}

// XYZ Euler order, matching the existing Three transform contract. Applying
// Z, then Y, then X rotates the authored center into its installed orientation.
function rotateCenter(center: number[], rotation: number[]): Vec3 {
  let [x, y, z] = center;
  const [rx, ry, rz] = rotation;
  [x, y] = [
    Math.cos(rz) * x - Math.sin(rz) * y,
    Math.sin(rz) * x + Math.cos(rz) * y,
  ];
  [x, z] = [
    Math.cos(ry) * x + Math.sin(ry) * z,
    -Math.sin(ry) * x + Math.cos(ry) * z,
  ];
  [y, z] = [
    Math.cos(rx) * y - Math.sin(rx) * z,
    Math.sin(rx) * y + Math.cos(rx) * z,
  ];
  return [x, y, z];
}

export function mountedPose(
  id: MountId,
  path: string,
  exploded = false,
): Transform {
  const datum = datums[path as keyof typeof datums];
  const rotation = mounts[id].rotation as Vec3;
  const origin = mountingOrigin(id, exploded);
  const center = rotateCenter(datum.center, rotation);
  return {
    position: origin.map((v, i) => v + center[i]) as Vec3,
    rotation: [...rotation],
    scale: [1, 1, 1],
  };
}

export function assetDimensions(path: string): Vec3 {
  return datums[path as keyof typeof datums].size.map(
    (v) => Math.ceil(v * 100) / 100 + 0.01,
  ) as Vec3;
}

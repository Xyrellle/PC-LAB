import { expect, it } from "vitest";
import { Box3, Euler, Matrix4, Quaternion, Vector3 } from "three";
import { catalog, findComponent } from "./catalog";
import { mountingOrigin, mounts } from "./mounts";
import type { MountId } from "./mounts";
import type { Vec3 } from "../types/pc";
import { interpolateTransform } from "../lib/transforms";
import layout from "./assembly-layout.json";
import datums from "./asset-datums.json";

const mountingFrame = (id: MountId) => ({
  origin: new Vector3(...mountingOrigin(id)),
  rotation: new Quaternion().setFromEuler(
    new Euler(...(mounts[id].rotation as Vec3)),
  ),
});
const point = (id: MountId, p: Vec3) => {
  const frame = mountingFrame(id);
  return new Vector3(...p).applyQuaternion(frame.rotation).add(frame.origin);
};

it("seats the CPU, cooler contact plate, DIMM contacts and M.2 on motherboard datums", () => {
  expect(
    point("cpu", [0, 0, -0.0375]).distanceTo(
      point("motherboard", [-0.25, 0.55, 0.11]),
    ),
  ).toBeLessThan(0.001);
  expect(
    point("cooler", [0, -0.465, -0.08]).distanceTo(point("cpu", [0, 0, 0.055])),
  ).toBeLessThan(0.001);
  for (const [id, x] of [
    ["ram-a", 0.68],
    ["ram-b", 0.94],
  ] as const) {
    expect(
      point(id, [0, 0, -0.137]).distanceTo(
        point("motherboard", [x, 0.5, 0.113]),
      ),
    ).toBeLessThan(0.001);
  }
  expect(
    point("nvme", [-0.375, 0, -0.01]).distanceTo(
      point("motherboard", [-0.625, -0.25, 0.065]),
    ),
  ).toBeLessThan(0.001);
  expect(
    point("nvme", [0.358, 0, 0]).distanceTo(
      point("motherboard", [0.108, -0.25, 0.075]),
    ),
  ).toBeLessThan(0.001);
  expect(point("motherboard", [0, 0, 0]).z - layout.case.tray).toBeCloseTo(
    0.11,
  );
});

it("aligns a horizontal GPU to PCIe and the rear bracket, with front/rear fan normals", () => {
  const connector = point("gpu", [-0.35, -0.61, -0.2]);
  const slot = point("motherboard", [-0.12, -0.55, 0.13]);
  expect(connector.y).toBeCloseTo(slot.y);
  expect(connector.z).toBeCloseTo(slot.z);
  expect(Math.abs(connector.x - slot.x)).toBeLessThan(0.4);
  expect(
    Math.abs(point("gpu", [-1.1, 0, 0]).x - layout.case.rear),
  ).toBeLessThan(0.06);
  const normal = (id: MountId) =>
    new Vector3(0, 0, 1).applyQuaternion(mountingFrame(id).rotation);
  expect(normal("gpu").distanceTo(new Vector3(0, -1, 0))).toBeLessThan(1e-6);
  expect(normal("fan-top").distanceTo(new Vector3(-1, 0, 0))).toBeLessThan(
    1e-6,
  );
  expect(normal("fan-rear").distanceTo(new Vector3(1, 0, 0))).toBeLessThan(
    1e-6,
  );
});

it("keeps major independent hardware clear throughout the withdrawal sweep", () => {
  // Parent contact volumes and mounting hardware intentionally meet; do not use
  // whole-chassis/whole-board boxes as collision proxies for their open cavities.
  const pairs = [
    ["gpu", "cooler"],
    ["gpu", "psu"],
    ["gpu", "nvme"],
    ["psu", "ssd"],
    ["ram-a", "ram-b"],
    ["cooler", "ram-a"],
    ["cooler", "ram-b"],
    ["fan-top", "cooler"],
    ["fan-bottom", "gpu"],
    ["fan-rear", "cooler"],
  ];
  const bounds = (id: string, t: number) => {
    const p = findComponent(id)!;
    const pose = interpolateTransform(p.assembled, p.exploded, t);
    const half = new Vector3(...p.dimensions).multiplyScalar(0.5);
    return new Box3(half.clone().negate(), half).applyMatrix4(
      new Matrix4().compose(pose.position, pose.quaternion, pose.scale),
    );
  };
  for (const t of [0, 0.25, 0.5, 0.75, 1])
    for (const [a, b] of pairs)
      expect(
        bounds(a, t).intersectsBox(bounds(b, t)),
        `${a}/${b} at ${t}`,
      ).toBe(false);
  for (const p of catalog) {
    const center = datums[p.asset!.path as keyof typeof datums].center as Vec3;
    expect(
      new Vector3(...p.assembled.position).distanceTo(
        point(p.id as MountId, center),
      ),
    ).toBeLessThan(1e-6);
    const parent = mounts[p.id as MountId].parent;
    if (parent) expect(mounts[parent as MountId].rotation).toEqual([0, 0, 0]);
    expect(
      new Quaternion()
        .setFromEuler(new Euler(...p.assembled.rotation))
        .angleTo(
          new Quaternion().setFromEuler(new Euler(...p.exploded.rotation)),
        ),
    ).toBeLessThan(1e-6);
    if (["cpu", "cooler", "ram-a", "ram-b", "gpu", "nvme"].includes(p.id)) {
      expect(p.exploded.position[0]).toBeCloseTo(p.assembled.position[0]);
      expect(p.exploded.position[1]).toBeCloseTo(p.assembled.position[1]);
      expect(p.exploded.position[2]).toBeGreaterThan(p.assembled.position[2]);
    }
  }
});

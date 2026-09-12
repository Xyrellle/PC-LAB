import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { Box3, Mesh, Vector3 } from "three";
import { loadGeometry } from "./asset-test-helper";
import { loadPreset } from "./presets";
import { install, resolveBuild } from "../lib/build";
let full = loadPreset("current");
for (const mount of ["rear-120", "top-1", "top-2", "top-3", "side-1", "side-2"])
  full = install(full, "fan-120", "case:" + mount);
full = install(full, "delta-16", "motherboard:dimm-b");
const catalog = resolveBuild(full);

it("keeps every detailed part inside its selection bounds and the system geometry budget", async () => {
  expect(catalog.every((part) => part.asset)).toBe(true);
  const paths = new Map(catalog.map((part) => [part.asset!.path, part]));
  expect(paths.size).toBe(9);
  let visibleTriangles = 0,
    visibleMeshes = 0,
    uniqueBytes = 0;
  for (const [path, part] of paths) {
    const bytes = readFileSync(new URL(`../../public${path}`, import.meta.url));
    uniqueBytes += bytes.length;
    const { scene } = await loadGeometry(bytes);
    const bounds = new Box3().setFromObject(scene);
    expect(bounds.getCenter(new Vector3()).length()).toBeLessThan(1e-6);
    const size = bounds
      .getSize(new Vector3())
      .multiplyScalar(part.asset!.scale!);
    const instances = catalog.filter((item) => item.asset!.path === path);
    for (const instance of instances) {
      for (let axis = 0; axis < 3; axis++)
        expect(size.getComponent(axis)).toBeLessThanOrEqual(
          instance.dimensions[axis],
        );
    }
    scene.traverse((node) => {
      if (node instanceof Mesh) {
        visibleMeshes += instances.length;
        visibleTriangles +=
          (instances.length *
            (node.geometry.index?.count ??
              node.geometry.attributes.position.count)) /
          3;
      }
    });
  }
  expect(uniqueBytes).toBeLessThan(4_500_000);
  expect(visibleTriangles).toBeLessThan(100_000);
  expect(visibleMeshes).toBeLessThan(105);
});

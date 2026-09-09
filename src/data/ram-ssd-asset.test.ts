import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { Box3, Mesh, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { catalog, findComponent } from "./catalog";

it("adds only RAM and SATA SSD while preserving independent identities and poses", () => {
  expect(catalog.filter((p) => p.asset).map((p) => p.id)).toEqual([
    "gpu",
    "ram-a",
    "ram-b",
    "ssd",
  ]);
  const a = findComponent("ram-a")!,
    b = findComponent("ram-b")!,
    s = findComponent("ssd")!;
  expect(a.asset).toEqual(b.asset);
  expect(a.asset?.path).toBe("/models/ram/pc-lab-dimm.glb");
  expect(a.assembled.position).toEqual([0.68, 0.85, -0.67]);
  expect(b.assembled.position).toEqual([0.94, 0.85, -0.67]);
  expect(a.exploded.position).toEqual([1.55, 2.5, 0.1]);
  expect(b.exploded.position).toEqual([2.15, 2.5, 0.1]);
  expect(s.assembled.position).toEqual([0.88, -1.55, 0.65]);
  expect(s.exploded.position).toEqual([2.6, -1.4, 1.4]);
  expect(a.metadata.specifications.Channel).toBe("A");
  expect(b.metadata.specifications.Channel).toBe("B");
});

it.each(["ram-a", "ssd"])(
  "%s loads self-contained, centered, bounded geometry with reusable resources",
  async (id) => {
    const part = findComponent(id)!;
    const bytes = readFileSync(
      new URL(`../../public${part.asset!.path}`, import.meta.url),
    );
    expect(bytes.readUInt32LE(0)).toBe(0x46546c67);
    expect(bytes.readUInt32LE(4)).toBe(2);
    expect(bytes.readUInt32LE(8)).toBe(bytes.length);
    expect(bytes.length).toBeLessThan(100_000);
    const manifest = JSON.parse(
      bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString(),
    );
    expect(manifest.buffers).toHaveLength(1);
    expect(manifest.buffers[0].uri).toBeUndefined();
    for (const key of [
      "images",
      "textures",
      "animations",
      "extensionsRequired",
    ])
      expect(manifest[key] ?? []).toHaveLength(0);
    const { scene } = await new GLTFLoader().parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      "",
    );
    const bounds = new Box3().setFromObject(scene);
    expect(bounds.getCenter(new Vector3()).length()).toBeLessThan(1e-6);
    const size = bounds
      .getSize(new Vector3())
      .multiplyScalar(part.asset!.scale!);
    for (let axis = 0; axis < 3; axis++) {
      expect(size.getComponent(axis)).toBeLessThanOrEqual(
        part.dimensions[axis],
      );
      expect(size.getComponent(axis)).toBeGreaterThan(
        part.dimensions[axis] * 0.75,
      );
    }
    const meshes: Mesh[] = [];
    scene.traverse((node) => {
      if (node instanceof Mesh) meshes.push(node);
    });
    expect(meshes.length).toBe(id === "ram-a" ? 5 : 4);
    expect(
      meshes.reduce(
        (n, m) =>
          n +
          (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3,
        0,
      ),
    ).toBe(id === "ram-a" ? 1208 : 536);
    // Clone readiness: independent scene nodes, shared immutable GPU resources.
    const a = scene.clone(true),
      b = scene.clone(true);
    for (const mesh of meshes) {
      const am = a.getObjectByName(mesh.name) as Mesh,
        bm = b.getObjectByName(mesh.name) as Mesh;
      expect(am).not.toBe(bm);
      expect(am.geometry).toBe(bm.geometry);
      expect(am.material).toBe(bm.material);
    }
    a.position.set(1, 2, 3);
    expect(b.position.toArray()).toEqual([0, 0, 0]);
    expect(scene.position.toArray()).toEqual([0, 0, 0]);
  },
);

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Box3, Mesh, Vector3 } from "three";
import { loadGeometry } from "./asset-test-helper";
import { findComponent } from "./catalog";

const bytes = readFileSync(
  new URL("../../public/models/gpu/pc-lab-dual-fan.glb", import.meta.url),
);
const jsonLength = bytes.readUInt32LE(12);
const manifest = JSON.parse(
  bytes.subarray(20, 20 + jsonLength).toString("utf8"),
);

describe("first real GLB asset contract", () => {
  it("preserves the GPU asset identity and outward withdrawal", () => {
    const gpu = findComponent("gpu")!;
    expect(gpu.asset?.path).toBe("/models/gpu/pc-lab-dual-fan.glb");
    expect(gpu.exploded.position[2]).toBeGreaterThan(gpu.assembled.position[2]);
    expect(gpu.asset?.scale).toBe(10);
  });

  it("is a self-contained GLB v2 within the first-asset budget", () => {
    expect(bytes.readUInt32LE(0)).toBe(0x46546c67);
    expect(bytes.readUInt32LE(4)).toBe(2);
    expect(bytes.readUInt32LE(8)).toBe(bytes.length);
    expect(bytes.length).toBeLessThan(450_000);
    expect(manifest.buffers).toHaveLength(1);
    expect(manifest.buffers[0].uri).toBeUndefined();
    expect(manifest.images.length).toBeGreaterThan(0);
    expect(manifest.textures.length).toBeGreaterThan(0);
    expect(manifest.animations ?? []).toHaveLength(0);
    expect(manifest.extensionsRequired ?? []).toHaveLength(0);
    expect(manifest.materials.length).toBeLessThanOrEqual(8);
  });

  it("loads geometry with the Three loader and fits centered catalog selection bounds", async () => {
    const gltf = await loadGeometry(bytes);
    const gpu = findComponent("gpu")!;
    const box = new Box3().setFromObject(gltf.scene);
    expect(box.getCenter(new Vector3()).length()).toBeLessThan(0.000001);
    const size = box.getSize(new Vector3()).multiplyScalar(gpu.asset!.scale!);
    for (let axis = 0; axis < 3; axis++) {
      expect(size.getComponent(axis)).toBeLessThanOrEqual(gpu.dimensions[axis]);
      expect(size.getComponent(axis)).toBeGreaterThan(
        gpu.dimensions[axis] * 0.95,
      );
    }
    let triangles = 0;
    let meshes = 0;
    gltf.scene.traverse((node) => {
      if (node instanceof Mesh) {
        meshes++;
        triangles +=
          (node.geometry.index?.count ??
            node.geometry.attributes.position.count) / 3;
        expect(node.geometry.attributes.normal).toBeDefined();
        expect(node.material.transparent).toBe(false);
        node.geometry.dispose();
        node.material.dispose();
      }
    });
    expect(meshes).toBe(7);
    expect(triangles).toBeGreaterThan(1000);
    expect(triangles).toBeLessThan(10_000);
  });
});

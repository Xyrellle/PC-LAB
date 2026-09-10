// Offline original hardware authoring. Inputs use scene units; export uses meters.
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.();
    });
  }
};
const project = new URL("../", import.meta.url);

export function authorModel(name, palette) {
  const materials = Object.fromEntries(
    Object.entries(palette).map(([key, color]) => [
      key,
      new THREE.MeshStandardMaterial({
        name: key,
        ...(typeof color === "object" ? color : { color }),
        metalness:
          key === "metal" || key === "contacts" || key === "copper"
            ? 0.72
            : 0.22,
        roughness: key === "metal" ? 0.32 : 0.52,
      }),
    ]),
  );
  const buckets = new Map(Object.keys(materials).map((key) => [key, []]));
  function add(geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) {
    const object = new THREE.Object3D();
    object.position.set(...position);
    object.rotation.set(...rotation);
    object.updateMatrix();
    const baked = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    baked.applyMatrix4(object.matrix);
    baked.deleteAttribute("uv");
    baked.clearGroups();
    buckets.get(material).push(baked);
    geometry.dispose();
  }
  const box = (size, at, material) =>
    add(new THREE.BoxGeometry(...size), material, at);
  function chamferedPlate(width, height, depth, corner) {
    const w = width / 2,
      h = height / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-w + corner, -h);
    shape.lineTo(w - corner, -h);
    shape.lineTo(w, -h + corner);
    shape.lineTo(w, h - corner);
    shape.lineTo(w - corner, h);
    shape.lineTo(-w + corner, h);
    shape.lineTo(-w, h - corner);
    shape.lineTo(-w, -h + corner);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      steps: 1,
    });
    geometry.translate(0, 0, -depth / 2);
    return geometry;
  }
  async function save(relativePath, description) {
    const root = new THREE.Group();
    root.name = name;
    root.userData = {
      author: "Codex for PC LAB",
      provenance: "Original local geometry; no external assets",
      units: "meters",
      description,
    };
    for (const [key, geometries] of buckets) {
      if (!geometries.length) continue;
      const merged = mergeGeometries(geometries);
      const geometry = mergeVertices(merged, 0.0000001);
      const mesh = new THREE.Mesh(geometry, materials[key]);
      mesh.name = key;
      root.add(mesh);
      merged.dispose();
      geometries.forEach((item) => item.dispose());
    }
    root.children.forEach((mesh) => mesh.geometry.scale(0.1, 0.1, 0.1));
    root.updateMatrixWorld(true);
    const center = new THREE.Box3()
      .setFromObject(root)
      .getCenter(new THREE.Vector3());
    root.children.forEach((mesh) =>
      mesh.geometry.translate(-center.x, -center.y, -center.z),
    );
    const bounds = new THREE.Box3().setFromObject(root);
    const glb = await new GLTFExporter().parseAsync(root, {
      binary: true,
      onlyVisible: true,
    });
    const destination = new URL(relativePath, project);
    await mkdir(new URL("./", destination), { recursive: true });
    await writeFile(destination, Buffer.from(glb));
    const report = {
      file: relativePath,
      author: "Codex for PC LAB",
      source: "scripts/generate-system.mjs (original)",
      externalAssetLicense: null,
      bytes: glb.byteLength,
      sha256: createHash("sha256").update(Buffer.from(glb)).digest("hex"),
      triangles: root.children.reduce(
        (n, mesh) => n + mesh.geometry.index.count / 3,
        0,
      ),
      vertices: root.children.reduce(
        (n, mesh) => n + mesh.geometry.attributes.position.count,
        0,
      ),
      meshes: root.children.length,
      materials: root.children.length,
      nodes: root.children.length + 1,
      textures: 0,
      animations: 0,
      authoringCenterMeters: center.toArray(),
      boundsMeters: {
        min: bounds.min.toArray(),
        max: bounds.max.toArray(),
        size: bounds.getSize(new THREE.Vector3()).toArray(),
      },
    };
    root.children.forEach((mesh) => mesh.geometry.dispose());
    Object.values(materials).forEach((material) => material.dispose());
    return report;
  }
  return { add, box, chamferedPlate, save };
}

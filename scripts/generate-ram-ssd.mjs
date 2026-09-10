// Original unbranded PC LAB RAM + SSD. Offline authoring only; units are meters.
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

function authorModel(name, palette) {
  const materials = Object.fromEntries(
    Object.entries(palette).map(([key, color]) => [
      key,
      new THREE.MeshStandardMaterial({
        name: key,
        color,
        metalness: key === "contacts" ? 0.7 : 0.4,
        roughness: 0.48,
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
      source: "scripts/generate-ram-ssd.mjs (original)",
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

// DIMM long axis is +Y, broad faces are +/-X, contact edge is -Z.
const ram = authorModel("PC_LAB_Original_DIMM", {
  board: "#285c48",
  casing: "#36464a",
  chips: "#162022",
  contacts: "#c7a05d",
  trim: "#567e68",
});
ram.box([0.0016, 0.12, 0.027], [0, 0, 0], "board");
for (const side of [-1, 1]) {
  // Bake a chamfered Y/Z panel with its normal along X.
  const plate = ram.chamferedPlate(0.116, 0.023, 0.0015, 0.004);
  plate.applyMatrix4(
    new THREE.Matrix4().makeBasis(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(1, 0, 0),
    ),
  );
  ram.add(plate, "casing", [side * 0.0045, 0, 0.003]);
  for (let i = 0; i < 8; i++) {
    ram.box(
      [0.0014, 0.01, 0.012],
      [side * 0.0017, -0.048 + i * 0.0137, -0.002],
      "chips",
    );
    ram.box(
      [0.0007, 0.0075, 0.014],
      [side * 0.0055, -0.048 + i * 0.0137, 0.003],
      "casing",
    );
  }
  for (let i = 0; i < 32; i++) {
    if (i === 14 || i === 15) continue; // Contact key gap.
    ram.box(
      [0.00035, 0.0022, 0.004],
      [side * 0.001, -0.054 + i * 0.0035, -0.0127],
      "contacts",
    );
  }
}
ram.box([0.012, 0.122, 0.0025], [0, 0, 0.016], "trim");
for (const y of [-0.06, 0.06])
  ram.box([0.0105, 0.003, 0.022], [0, y, 0.003], "casing");
const ramReport = await ram.save(
  "public/models/ram/pc-lab-dimm.glb",
  "Canonical RAM shared by ram-a and ram-b; Y long axis, +/-X broad faces, -Z contact edge",
);

// SSD stays upright in the existing schematic: X width, Y height, +Z front face.
const ssd = authorModel("PC_LAB_Original_SATA_SSD", {
  casing: "#5b6a70",
  inset: "#24383b",
  contacts: "#c7a05d",
  trim: "#9cbdb1",
});
ssd.add(ssd.chamferedPlate(0.0555, 0.075, 0.0105, 0.003), "casing");
ssd.add(
  ssd.chamferedPlate(0.0515, 0.068, 0.0008, 0.002),
  "inset",
  [0, 0.0015, 0.0058],
);
ssd.add(
  ssd.chamferedPlate(0.039, 0.041, 0.0005, 0.001),
  "casing",
  [0, 0.004, 0.00645],
);
for (let i = 0; i < 4; i++)
  ssd.box(
    [0.024 - i * 0.003, 0.0006, 0.0002],
    [0, 0.012 - i * 0.004, 0.00685],
    "trim",
  );
for (const x of [-0.022, 0.022])
  for (const y of [-0.03, 0.03]) {
    ssd.add(
      new THREE.CylinderGeometry(0.0013, 0.0013, 0.0005, 8),
      "trim",
      [x, y, 0.006],
      [Math.PI / 2, 0, 0],
    );
    ssd.box([0.0016, 0.00025, 0.00025], [x, y, 0.00635], "inset");
  }
// Two distinct SATA connector sockets, not an NVMe edge connector.
for (const [x, width, pins] of [
  [-0.011, 0.018, 7],
  [0.012, 0.02, 10],
]) {
  ssd.box([width, 0.0035, 0.007], [x, -0.036, 0], "inset");
  for (let i = 0; i < pins; i++)
    ssd.box(
      [0.0007, 0.0036, 0.001],
      [x - width * 0.37 + (i * width * 0.74) / (pins - 1), -0.036, 0.001],
      "contacts",
    );
}
const ssdReport = await ssd.save(
  "public/models/storage/pc-lab-sata-ssd.glb",
  "Original schematic SATA SSD; X width, Y height, +Z inspection face",
);
const reports = { ram: ramReport, ssd: ssdReport };
await writeFile(
  new URL("docs/ram-ssd-asset-report.json", project),
  JSON.stringify(reports, null, 2) + "\n",
);
console.log(JSON.stringify(reports, null, 2));

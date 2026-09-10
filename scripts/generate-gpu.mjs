// Original PC LAB geometry. Units: meters. No external meshes, textures or logos.
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";

// Three's exporter expects the browser FileReader API for binary Blob packing.
// This local build-only adapter uses Node's native Blob; no browser polyfill ships.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.();
    });
  }
};

const materials = {
  shroud: new THREE.MeshStandardMaterial({
    name: "Graphite housing",
    color: "#323c42",
    metalness: 0.55,
    roughness: 0.4,
  }),
  dark: new THREE.MeshStandardMaterial({
    name: "Fan polymer and sockets",
    color: "#455157",
    metalness: 0.15,
    roughness: 0.55,
  }),
  metal: new THREE.MeshStandardMaterial({
    name: "Brushed aluminum",
    color: "#87969b",
    metalness: 0.78,
    roughness: 0.38,
  }),
  board: new THREE.MeshStandardMaterial({
    name: "PCB",
    color: "#205345",
    metalness: 0.1,
    roughness: 0.72,
  }),
  gold: new THREE.MeshStandardMaterial({
    name: "Electrical contacts",
    color: "#bd9857",
    metalness: 0.75,
    roughness: 0.42,
  }),
  copper: new THREE.MeshStandardMaterial({
    name: "Copper heatpipes",
    color: "#9c6140",
    metalness: 0.8,
    roughness: 0.35,
  }),
  accent: new THREE.MeshStandardMaterial({
    name: "Satin green trim",
    color: "#77bd96",
    metalness: 0.35,
    roughness: 0.4,
  }),
};
const buckets = new Map(Object.keys(materials).map((key) => [key, []]));
function add(geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.updateMatrix();
  const baked = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  baked.applyMatrix4(mesh.matrix);
  baked.deleteAttribute("uv"); // No textures; avoid unused vertex data.
  baked.clearGroups();
  buckets.get(material).push(baked);
  geometry.dispose();
}
const box = (size, position, material) =>
  add(new THREE.BoxGeometry(...size), material, position);
function plate(width, depth, bevel, thickness, material, y, holes = []) {
  const shape = new THREE.Shape();
  const x = width / 2,
    z = depth / 2;
  shape.moveTo(-x + bevel, -z);
  shape.lineTo(x - bevel, -z);
  shape.lineTo(x, -z + bevel);
  shape.lineTo(x, z - bevel);
  shape.lineTo(x - bevel, z);
  shape.lineTo(-x + bevel, z);
  shape.lineTo(-x, z - bevel);
  shape.lineTo(-x, -z + bevel);
  shape.closePath();
  for (const center of holes) {
    const hole = new THREE.Path();
    hole.absarc(center, 0, 0.042, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  add(
    new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.00065,
      bevelSize: 0.00065,
      bevelSegments: 1,
      steps: 1,
      curveSegments: 24,
    }),
    material,
    [0, y, 0],
    [-Math.PI / 2, 0, 0],
  );
}

// Three layers: exposed PCB and backplate, cooling core, open fan shroud.
box([0.205, 0.002, 0.116], [0, -0.02, 0], "board");
plate(0.206, 0.114, 0.007, 0.002, "shroud", -0.026);
plate(0.214, 0.126, 0.01, 0.005, "shroud", 0.016, [-0.052, 0.052]);
for (const z of [-0.059, 0.059]) {
  box([0.19, 0.023, 0.004], [0, 0.002, z], "shroud");
  box([0.158, 0.002, 0.0012], [0, 0.01, z * 1.042], "accent");
}
// Cooling fins are baked together into the aluminum mesh at export.
for (let i = 0; i < 39; i++)
  box([0.0011, 0.026, 0.096], [-0.091 + i * 0.0048, -0.003, 0], "metal");
for (const z of [-0.032, 0, 0.032]) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.095, -0.01, z),
    new THREE.Vector3(-0.08, -0.017, z),
    new THREE.Vector3(0.072, -0.017, z),
    new THREE.Vector3(0.095, -0.007, z),
  ]);
  add(new THREE.TubeGeometry(curve, 12, 0.0021, 6, false), "copper");
}
// Nine swept blades per fan. The top of the card is +Y, expansion length is X.
for (const x of [-0.052, 0.052]) {
  add(
    new THREE.TorusGeometry(0.041, 0.00125, 6, 48),
    "metal",
    [x, 0.022, 0],
    [-Math.PI / 2, 0, 0],
  );
  for (let blade = 0; blade < 9; blade++) {
    const shape = new THREE.Shape();
    shape.moveTo(0.008, -0.003);
    shape.bezierCurveTo(0.019, -0.001, 0.035, 0.009, 0.039, 0.018);
    shape.bezierCurveTo(0.027, 0.022, 0.017, 0.015, 0.007, 0.006);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.0013,
      bevelEnabled: false,
      curveSegments: 5,
    });
    geometry.rotateX(-Math.PI / 2);
    geometry.rotateY((blade * Math.PI * 2) / 9);
    add(geometry, "dark", [x, 0.021, 0]);
  }
  add(new THREE.CylinderGeometry(0.0105, 0.0105, 0.004, 24), "shroud", [
    x,
    0.023,
    0,
  ]);
  add(new THREE.CylinderGeometry(0.004, 0.004, 0.0005, 16), "metal", [
    x,
    0.0252,
    0,
  ]);
}

// Faceted face rails, small cooling apertures and contrasting fastener lands.
for (const z of [-0.056, 0.056]) {
  box([0.188, 0.0014, 0.004], [0, 0.023, z], "metal");
  for (let j = 0; j < 13; j++)
    box([0.006, 0.0015, 0.002], [-0.08 + j * 0.013, 0.024, z], "dark");
}
for (const x of [-0.1, 0, 0.1]) {
  box([0.007, 0.0015, 0.067], [x, 0.023, 0], "metal");
  for (const z of [-0.048, 0.048])
    box([0.012, 0.002, 0.011], [x, 0.023, z], "shroud");
}
// Expansion bracket, port sockets, screws, PCIe contacts and power connector.
box([0.003, 0.049, 0.131], [-0.11, 0, 0], "metal");
for (const z of [-0.044, -0.014, 0.016]) {
  box([0.0038, 0.01, 0.022], [-0.112, -0.01, z], "dark");
  box([0.004, 0.003, 0.016], [-0.1122, -0.01, z], "gold");
}
for (let i = 0; i < 7; i++)
  box([0.0035, 0.003, 0.008], [-0.112, 0.013, -0.043 + i * 0.014], "dark");
box([0.08, 0.002, 0.007], [-0.035, -0.02, 0.061], "board");
for (let i = 0; i < 22; i++)
  box([0.0021, 0.0007, 0.006], [-0.073 + i * 0.0034, -0.0184, 0.061], "gold");
box([0.025, 0.009, 0.014], [0.071, -0.01, -0.055], "dark");
for (const x of [-0.092, 0.092])
  for (const z of [-0.048, 0.048]) {
    add(new THREE.CylinderGeometry(0.002, 0.002, 0.0012, 8), "metal", [
      x,
      0.0225,
      z,
    ]);
  }
for (const x of [-0.065, 0.065])
  box([0.034, 0.0008, 0.02], [x, -0.027, 0], "dark");

const root = new THREE.Group();
root.name = "PC_LAB_Original_Dual_Fan_GPU";
root.userData = {
  componentId: "gpu",
  units: "meters",
  author: "Codex for PC LAB",
  provenance: "Original local geometry; no external assets",
  orientation:
    "+Z fan face; X long axis; -Y PCIe edge; installation rotation belongs to catalog",
};
for (const [key, geometries] of buckets) {
  const merged = mergeGeometries(geometries);
  const indexed = mergeVertices(merged, 0.000001);
  const mesh = new THREE.Mesh(indexed, materials[key]);
  mesh.name = key;
  root.add(mesh);
  merged.dispose();
  geometries.forEach((geometry) => geometry.dispose());
}
// Preserve canonical +Z fan face; catalog rotates the card into its PCIe installation.
root.children.forEach((mesh) => mesh.geometry.rotateX(Math.PI / 2));
// Bake exact bounding-center pivot into geometry; exported root stays identity.
root.updateMatrixWorld(true);
const center = new THREE.Box3()
  .setFromObject(root)
  .getCenter(new THREE.Vector3());
for (const mesh of root.children)
  mesh.geometry.translate(-center.x, -center.y, -center.z);
const bounds = new THREE.Box3().setFromObject(root);
const glb = await new GLTFExporter().parseAsync(root, {
  binary: true,
  onlyVisible: true,
});
const project = new URL("../", import.meta.url);
const output = new URL("public/models/gpu/pc-lab-dual-fan.glb", project);
await mkdir(new URL("public/models/gpu/", project), { recursive: true });
await writeFile(output, Buffer.from(glb));
const report = {
  file: "public/models/gpu/pc-lab-dual-fan.glb",
  author: "Codex for PC LAB",
  source: "scripts/generate-gpu.mjs (original)",
  externalAssetLicense: null,
  bytes: glb.byteLength,
  sha256: createHash("sha256").update(Buffer.from(glb)).digest("hex"),
  triangles: root.children.reduce(
    (sum, mesh) => sum + mesh.geometry.index.count / 3,
    0,
  ),
  vertices: root.children.reduce(
    (sum, mesh) => sum + mesh.geometry.attributes.position.count,
    0,
  ),
  meshes: root.children.length,
  materials: Object.keys(materials).length,
  textures: 0,
  animations: 0,
  authoringCenterMeters: center.toArray(),
  boundsMeters: {
    min: bounds.min.toArray(),
    max: bounds.max.toArray(),
    size: bounds.getSize(new THREE.Vector3()).toArray(),
  },
};
await writeFile(
  new URL("docs/gpu-asset-report.json", project),
  JSON.stringify(report, null, 2) + "\n",
);
console.log(
  JSON.stringify({ output: fileURLToPath(output), ...report }, null, 2),
);
root.children.forEach((mesh) => mesh.geometry.dispose());
Object.values(materials).forEach((material) => material.dispose());

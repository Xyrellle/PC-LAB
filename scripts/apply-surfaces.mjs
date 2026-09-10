// Offline GLB surface pass. Keeps topology, nodes, transforms and bounds intact.
import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { generatedMaps, writeMapPreviews } from "./surface-maps.mjs";
const root = new URL("../", import.meta.url);
for (const file of [
  "generate-gpu.mjs",
  "generate-ram-ssd.mjs",
  "generate-system.mjs",
])
  execFileSync(
    process.execPath,
    [fileURLToPath(new URL(file, import.meta.url))],
    { stdio: "pipe" },
  );
const reports = await Promise.all(
  ["gpu-asset-report", "ram-ssd-asset-report", "system-asset-report"].map(
    async (name) => [
      name,
      JSON.parse(await readFile(new URL(`docs/${name}.json`, root), "utf8")),
    ],
  ),
);
const all = [
  reports[0][1],
  ...Object.values(reports[1][1]),
  ...Object.values(reports[2][1]),
];
const align = (n) => (n + 3) & ~3;
function linear(hex) {
  return hex.match(/\w\w/g).map((x) => {
    const v = parseInt(x, 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
}
for (const report of all) {
  const bytes = await readFile(new URL(report.file, root));
  const jl = bytes.readUInt32LE(12),
    j = JSON.parse(bytes.subarray(20, 20 + jl).toString());
  const bin = bytes.subarray(28 + jl);
  const blocks = [bin];
  let length = bin.length;
  const append = (data, target) => {
    const pad = align(length) - length;
    if (pad) {
      blocks.push(Buffer.alloc(pad));
      length += pad;
    }
    const index = j.bufferViews.length;
    j.bufferViews.push({
      buffer: 0,
      byteOffset: length,
      byteLength: data.length,
      ...(target ? { target } : {}),
    });
    blocks.push(data);
    length += data.length;
    return index;
  };
  j.images = [];
  j.textures = [];
  j.samplers = [
    { magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 },
    { magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 },
  ];
  const used = new Map();
  function texture(name, clamp = false) {
    if (used.has(name)) return used.get(name);
    const map = generatedMaps.get(name);
    if (!map) throw Error(name);
    const source = j.images.length;
    j.images.push({
      name,
      mimeType: "image/png",
      bufferView: append(map.bytes),
    });
    const index = j.textures.length;
    j.textures.push({ source, sampler: clamp ? 1 : 0 });
    used.set(name, index);
    return index;
  }
  const path = report.file;
  const board = path.endsWith("/motherboard.glb"),
    gpu = path.includes("/gpu/"),
    ram = path.includes("/ram/"),
    ssd = path.includes("sata-ssd"),
    nvme = path.endsWith("/nvme.glb"),
    psu = path.endsWith("/power-supply.glb");
  for (const material of j.materials) {
    const name = material.name.toLowerCase();
    let finish = "paint",
      color = "364148",
      rough = 0.8,
      metal = 0.12;
    if (/metal|aluminum|brushed/.test(name)) {
      finish = "brushed";
      color = "b3bcc0";
      rough = 0.45;
      metal = 0.88;
    }
    if (/copper/.test(name)) {
      finish = "brushed";
      color = "b8845e";
      rough = 0.38;
      metal = 0.92;
    }
    if (/contact|gold/.test(name)) {
      finish = "brushed";
      color = "cbb478";
      rough = 0.36;
      metal = 0.95;
    }
    if (/pcb|board/.test(name)) {
      finish = "polymer";
      color = "294b3a";
      rough = 0.78;
      metal = 0.02;
    }
    if (/dark|polymer|chip|socket|inset/.test(name)) {
      finish = "polymer";
      color = "232a2f";
      rough = 0.86;
      metal = 0;
    }
    if (/accent|trim/.test(name)) {
      finish = "brushed";
      color = "5f997b";
      rough = 0.56;
      metal = 0.42;
    }
    if (name === "ink") {
      finish = "polymer";
      color = "b0b9b1";
      rough = 0.88;
      metal = 0;
    }
    // Distinct fan polymer, vibration pads and cable sheathing.
    if (name === "fan") {
      finish = "polymer";
      color = "69757a";
      rough = 0.76;
      metal = 0;
    }
    if (name === "rubber") {
      finish = "polymer";
      color = "19201f";
      rough = 0.98;
      metal = 0;
    }
    if (name === "cable") {
      finish = "polymer";
      color = "28312c";
      rough = 0.73;
      metal = 0;
    }
    let colorMap;
    if (board && name === "pcb") colorMap = "motherboard-color";
    if (gpu && /graphite/.test(name)) colorMap = "gpu-color";
    if (ram && name === "casing") colorMap = "ram-color";
    if (ssd && name === "inset") colorMap = "ssd-color";
    if (nvme && name === "pcb") colorMap = "nvme-color";
    if (psu && name === "housing") colorMap = "psu-color";
    const pbr = (material.pbrMetallicRoughness ??= {});
    pbr.baseColorFactor = [...(colorMap ? [1, 1, 1] : linear(color)), 1];
    pbr.roughnessFactor = rough;
    pbr.metallicFactor = metal;
    if (colorMap)
      pbr.baseColorTexture = { index: texture(colorMap, true), texCoord: 0 };
    const orm = board && name === "pcb" ? "motherboard-orm" : `${finish}-orm`;
    pbr.metallicRoughnessTexture = {
      index: texture(orm, orm === "motherboard-orm"),
      texCoord: orm === "motherboard-orm" ? 0 : 1,
    };
    material.normalTexture = {
      index: texture(`${finish}-normal`),
      texCoord: 1,
      scale: finish === "brushed" ? 0.28 : 0.16,
    };
    if (orm === "motherboard-orm")
      material.occlusionTexture = {
        index: texture(orm, true),
        texCoord: 0,
        strength: 0.65,
      };
    material.extras = {
      ...material.extras,
      surfaceFinish: finish,
      provenance: "PC LAB original generated surfaces",
    };
  }
  const bounds = report.boundsMeters.size;
  for (const mesh of j.meshes)
    for (const primitive of mesh.primitives) {
      const pa = j.accessors[primitive.attributes.POSITION],
        na = j.accessors[primitive.attributes.NORMAL];
      const pv = j.bufferViews[pa.bufferView],
        nv = j.bufferViews[na.bufferView];
      const uv = Buffer.alloc(pa.count * 8),
        tile = Buffer.alloc(pa.count * 8);
      for (let i = 0; i < pa.count; i++) {
        const read = (a, v, k) =>
          bin.readFloatLE(
            (v.byteOffset ?? 0) +
              (a.byteOffset ?? 0) +
              i * (v.byteStride ?? 12) +
              k * 4,
          );
        const p = [0, 1, 2].map((k) => read(pa, pv, k)),
          n = [0, 1, 2].map((k) => Math.abs(read(na, nv, k)));
        const u = board
            ? ((p[0] + report.authoringCenterMeters[0]) * 10 - 0.05) /
                2.4592474 +
              0.5
            : ram
              ? p[1] / bounds[1] + 0.5
              : p[0] / bounds[0] + 0.5,
          v = board
            ? 0.5 - ((p[1] + report.authoringCenterMeters[1]) * 10) / 2.858
            : ram
              ? 0.5 - p[2] / bounds[2]
              : 0.5 - p[1] / bounds[1];
        uv.writeFloatLE(u, i * 8);
        uv.writeFloatLE(v, i * 8 + 4);
        const axis = n.indexOf(Math.max(...n)),
          a = axis === 0 ? 2 : 0,
          b = axis === 1 ? 2 : 1;
        tile.writeFloatLE(p[a] * 100, i * 8);
        tile.writeFloatLE(p[b] * 100, i * 8 + 4);
      }
      for (const [key, data] of [
        ["TEXCOORD_0", uv],
        ["TEXCOORD_1", tile],
      ]) {
        const vi = append(data, 34962);
        primitive.attributes[key] = j.accessors.length;
        j.accessors.push({
          bufferView: vi,
          componentType: 5126,
          count: pa.count,
          type: "VEC2",
        });
      }
    }
  const padding = align(length) - length;
  if (padding) blocks.push(Buffer.alloc(padding));
  const binary = Buffer.concat(blocks);
  j.buffers[0].byteLength = binary.length;
  j.asset.extras = {
    ...j.asset.extras,
    surfaceSource: "scripts/apply-surfaces.mjs",
    surfaceVersion: 1,
  };
  const json = Buffer.from(JSON.stringify(j)),
    jsonPad = Buffer.alloc(align(json.length), 32);
  json.copy(jsonPad);
  const header = Buffer.alloc(20);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + jsonPad.length + binary.length, 8);
  header.writeUInt32LE(jsonPad.length, 12);
  header.writeUInt32LE(0x4e4f534a, 16);
  const bh = Buffer.alloc(8);
  bh.writeUInt32LE(binary.length, 0);
  bh.writeUInt32LE(0x004e4942, 4);
  const result = Buffer.concat([header, jsonPad, bh, binary]);
  await writeFile(new URL(report.file, root), result);
  report.bytes = result.length;
  report.sha256 = createHash("sha256").update(result).digest("hex");
  report.textures = j.textures.length;
  report.surfaceSource = "scripts/apply-surfaces.mjs";
  report.embeddedTextureBytes = [...used.keys()].reduce(
    (n, key) => n + generatedMaps.get(key).bytes.length,
    0,
  );
  report.maps = [...used.keys()];
}
for (const [name, data] of reports)
  await writeFile(
    new URL(`docs/${name}.json`, root),
    JSON.stringify(data, null, 2) + "\n",
  );
await writeMapPreviews();
const summary = {
  baseline: { bytes: 2439576, visibleTriangles: 67828, visibleMeshes: 65 },
  bytes: all.reduce((n, r) => n + r.bytes, 0),
  embeddedTextureBytes: all.reduce((n, r) => n + r.embeddedTextureBytes, 0),
  uniqueMapBytes: [...generatedMaps.values()].reduce(
    (n, r) => n + r.bytes.length,
    0,
  ),
  uniqueMaps: generatedMaps.size,
  visibleTriangles: all.reduce(
    (n, r) =>
      n +
      r.triangles *
        (r.file.includes("/ram/")
          ? 2
          : r.file.endsWith("/case-fan.glb")
            ? 3
            : 1),
    0,
  ),
  visibleMeshes: all.reduce(
    (n, r) =>
      n +
      r.meshes *
        (r.file.includes("/ram/")
          ? 2
          : r.file.endsWith("/case-fan.glb")
            ? 3
            : 1),
    0,
  ),
  estimatedDecodedTextureBytesWithMipmaps: Math.round(
    all.reduce(
      (n, r) =>
        n +
        r.maps.reduce((sum, name) => {
          const m = generatedMaps.get(name);
          return sum + (m.width * m.height * 4 * 4) / 3;
        }, 0),
      0,
    ),
  ),
  geometryChanged: true,
  materialCountChanged: true,
  source: "Original generated PNG maps and PBR values; no external assets",
};
await writeFile(
  new URL("docs/surface-report.json", root),
  JSON.stringify(summary, null, 2) + "\n",
);
console.log(summary);

await writeFile(
  new URL("src/data/asset-datums.json", root),
  JSON.stringify(
    Object.fromEntries(
      all.map((r) => [
        r.file.replace("public", ""),
        {
          center: r.authoringCenterMeters.map((v) => v * 10),
          size: r.boundsMeters.size.map((v) => v * 10),
        },
      ]),
    ),
    null,
    2,
  ) + "\n",
);

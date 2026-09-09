import { expect } from "vitest";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { inflateSync } from "node:zlib";

// Validate embedded PNG payloads and UV contracts in Node; actual texture decoding
// and material rendering are covered by the browser smoke check.
export async function loadGeometry(bytes: Buffer) {
  const length = bytes.readUInt32LE(12);
  const manifest = JSON.parse(bytes.subarray(20, 20 + length).toString());
  const binary = bytes.subarray(28 + length);
  for (const image of manifest.images) {
    expect(image.uri).toBeUndefined();
    const view = manifest.bufferViews[image.bufferView];
    const png = binary.subarray(
      view.byteOffset,
      view.byteOffset + view.byteLength,
    );
    expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    const width = png.readUInt32BE(16),
      height = png.readUInt32BE(20);
    expect(Math.max(width, height)).toBeLessThanOrEqual(512);
    const chunks: Buffer[] = [];
    for (let offset = 8; offset < png.length;) {
      const size = png.readUInt32BE(offset);
      if (png.toString("ascii", offset + 4, offset + 8) === "IDAT")
        chunks.push(png.subarray(offset + 8, offset + 8 + size));
      offset += size + 12;
    }
    expect(inflateSync(Buffer.concat(chunks)).length).toBe(
      (width * 4 + 1) * height,
    );
  }
  for (const mesh of manifest.meshes)
    for (const primitive of mesh.primitives) {
      const count = manifest.accessors[primitive.attributes.POSITION].count;
      for (const key of ["TEXCOORD_0", "TEXCOORD_1"])
        expect(manifest.accessors[primitive.attributes[key]].count).toBe(count);
    }
  // Geometry-only load avoids pretending Node implements browser image APIs.
  manifest.materials = manifest.materials.map(() => ({}));
  delete manifest.images;
  delete manifest.textures;
  const json = Buffer.from(JSON.stringify(manifest));
  const padded = Buffer.alloc((json.length + 3) & ~3, 32);
  json.copy(padded);
  const header = Buffer.alloc(20);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + padded.length + binary.length, 8);
  header.writeUInt32LE(padded.length, 12);
  header.writeUInt32LE(0x4e4f534a, 16);
  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(binary.length, 0);
  binHeader.writeUInt32LE(0x004e4942, 4);
  const glb = Buffer.concat([header, padded, binHeader, binary]);
  return new GLTFLoader().parseAsync(
    glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength),
    "",
  );
}

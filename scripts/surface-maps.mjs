// Original compact raster authoring: no external images, fonts or texture libraries.
import { deflateSync } from "node:zlib";
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const crcTable = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function chunk(name, data) {
  const type = Buffer.from(name),
    len = Buffer.alloc(4),
    crc = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  let c = 0xffffffff;
  for (const n of Buffer.concat([type, data]))
    c = crcTable[(c ^ n) & 255] ^ (c >>> 8);
  crc.writeUInt32BE((c ^ 0xffffffff) >>> 0);
  return Buffer.concat([len, type, data, crc]);
}
function png(w, h, pixels) {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head[8] = 8;
  head[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++)
    Buffer.from(pixels.buffer, pixels.byteOffset + y * w * 4, w * 4).copy(
      raw,
      y * (w * 4 + 1) + 1,
    );
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", head),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
const font = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["111", "010", "010", "010", "010", "010", "111"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["010", "110", "010", "010", "010", "010", "111"],
  2: ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["10010", "10010", "10010", "11111", "00010", "00010", "00010"],
  5: ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],
  6: ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  "-": ["000", "000", "000", "111", "000", "000", "000"],
  ".": ["0", "0", "0", "0", "0", "1", "1"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
};
function raster(size, base) {
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < data.length; i += 4) data.set([...base, 255], i);
  const rect = (x, y, w, h, c) => {
    for (
      let py = Math.max(0, Math.floor(y));
      py < Math.min(size, Math.ceil(y + h));
      py++
    )
      for (
        let px = Math.max(0, Math.floor(x));
        px < Math.min(size, Math.ceil(x + w));
        px++
      )
        data.set([...c, 255], (py * size + px) * 4);
  };
  const line = (x1, y1, x2, y2, c, width = 1) => {
    const steps = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)));
    for (let i = 0; i <= steps; i++) {
      const t = steps ? i / steps : 0;
      rect(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, width, width, c);
    }
  };
  const text = (label, x, y, scale = 1, c = [176, 188, 176]) => {
    for (const char of label.toUpperCase()) {
      const glyph = font[char];
      if (glyph) {
        glyph.forEach((row, dy) =>
          [...row].forEach((v, dx) => {
            if (v === "1")
              rect(x + dx * scale, y + dy * scale, scale, scale, c);
          }),
        );
        x += (glyph[0].length + 1) * scale;
      } else x += 4 * scale;
    }
  };
  return { size, data, rect, line, text };
}
const maps = new Map();
function register(name, r) {
  const bytes = png(r.size, r.size, r.data);
  maps.set(name, { bytes, width: r.size, height: r.size });
  return name;
}
// Reusable finish normals and packed maps: R authored occlusion, G roughness, B metalness.
for (const kind of ["brushed", "paint", "polymer"]) {
  const normal = raster(128, [128, 128, 255]),
    orm = raster(128, [255, 220, 255]);
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 128; x++) {
      const grain = ((x * 17 + y * 53 + ((x * y) % 31)) % 13) - 6;
      const wave = Math.sin(y * 2.71) * 8 + Math.sin(y * 0.42) * 5;
      const nx = kind === "brushed" ? 0 : grain,
        ny = kind === "brushed" ? wave : ((x * 31 + y * 7) % 11) - 5;
      normal.rect(x, y, 1, 1, [
        128 + Math.round(nx),
        128 + Math.round(ny),
        254,
      ]);
      const rough =
        kind === "brushed"
          ? 215 + Math.round(wave)
          : kind === "paint"
            ? 224 + grain
            : 236 + grain;
      orm.rect(x, y, 1, 1, [255, rough, 255]);
    }
  register(`${kind}-normal`, normal);
  register(`${kind}-orm`, orm);
}
const pcb = raster(512, [31, 51, 45]),
  pcbOrm = raster(512, [255, 235, 255]);
const xy = (x, y) => [
  ((x - 0.05) / 2.4592474) * 512 + 256,
  256 - (y / 2.858) * 512,
];
function boardLine(points, color, width = 1) {
  for (let i = 1; i < points.length; i++)
    pcb.line(...xy(...points[i - 1]), ...xy(...points[i]), color, width);
}
function boardText(t, x, y, scale = 1) {
  pcb.text(t, ...xy(x, y), scale, [173, 185, 167]);
}
// Authored contact shadows around existing socket, VRM, DIMMs and PCIe slots.
for (const [x, y, w, h] of [
  [-0.25, 0.55, 0.74, 0.74],
  [-0.77, 0.59, 0.28, 1.15],
  [-0.27, 1.14, 0.9, 0.3],
  [0.68, 0.5, 0.13, 1.4],
  [0.94, 0.5, 0.13, 1.4],
  [-0.12, -0.55, 1.68, 0.14],
  [-0.12, -1.13, 1.68, 0.14],
  [0.68, -0.81, 0.6, 0.56],
]) {
  const [px, py] = xy(x - w / 2, y + h / 2),
    pw = (w / 2.4592474) * 512,
    ph = (h / 2.858) * 512;
  for (let q = 7; q >= 0; q--)
    pcbOrm.rect(px - q, py - q, pw + q * 2, ph + q * 2, [
      Math.round(150 + q * 14),
      230,
      255,
    ]);
  boardLine(
    [
      [x - w / 2 - 0.02, y - h / 2 - 0.02],
      [x + w / 2 + 0.02, y - h / 2 - 0.02],
      [x + w / 2 + 0.02, y + h / 2 + 0.02],
    ],
    [79, 104, 88],
  );
}
for (let i = 0; i < 30; i++) {
  const x = -0.9 + i * 0.052;
  boardLine(
    [
      [x, -1.36],
      [x, -1.25],
      [x + 0.08, -1.17],
      [x + 0.08, -0.17],
    ],
    i % 3 === 0 ? [88, 99, 65] : [53, 78, 60],
  );
}
for (let i = 0; i < 14; i++)
  boardLine(
    [
      [-0.57 + i * 0.026, 0.12],
      [-0.57 + i * 0.026, -0.05],
      [-0.34 + i * 0.025, -0.28],
      [0.38, -0.28 - i * 0.025],
    ],
    [54, 80, 65],
  );
boardText("PC LAB / ATX", -0.7, 1.4, 2);
boardText("CPU SOCKET", -0.54, 0.15, 1);
boardText("DIMM A / B", 0.53, 1.25, 1);
boardText("PCIe X16", -0.89, -0.42, 2);
boardText("M.2", -0.64, -0.77, 1);
boardText("SATA", 0.79, -1.27, 1);
boardText("REV 01", -0.99, -1.3, 1);
boardText("DUAL CHANNEL", 0.18, -0.04, 1);
boardText("PWR", 1.0, 0.82, 1);
for (const x of [-1.06, 1.06])
  for (const y of [-1.3, 0, 1.3]) {
    const [px, py] = xy(x, y);
    for (let i = 0; i < 28; i++) {
      const a = (i * Math.PI * 2) / 28;
      pcb.rect(
        px + 9 * Math.cos(a),
        py + 9 * Math.sin(a),
        1,
        1,
        [155, 168, 139],
      );
    }
  }
for (let i = 0; i < 15; i++) {
  const [px, py] = xy(
    -0.97 + (i % 5) * 0.19,
    -0.18 - Math.floor(i / 5) * 0.075,
  );
  pcb.text(`R${10 + i}`, px, py, 1, [115, 137, 118]);
}
register("motherboard-color", pcb);
register("motherboard-orm", pcbOrm);
// Component-specific compact labels, panel borders and seams. Original technical marks only.
function panel(name, base, label, secondary) {
  const r = raster(256, base);
  r.line(12, 12, 244, 12, [92, 106, 109]);
  r.line(12, 12, 12, 244, [60, 74, 78]);
  r.line(244, 12, 244, 244, [17, 23, 25]);
  r.text(label, 24, 22, 2, [165, 177, 180]);
  r.text(secondary, 24, 45, 1, [133, 149, 149]);
  for (let i = 0; i < 18; i++)
    r.rect(25 + i * 3, 220, 1 + (i % 2), 10, [98, 117, 111]);
  r.text("PC LAB", 166, 226, 1, [121, 144, 134]);
  return register(name, r);
}
panel("ssd-color", [58, 69, 76], "SOLID STATE", "SATA / 2.5");
panel("psu-color", [35, 43, 49], "POWER UNIT", "MODULAR DC");
panel("gpu-color", [45, 53, 61], "GRAPHICS", "DUAL FAN / PCIe");
panel("ram-color", [49, 59, 66], "DIMM", "MEMORY MODULE");
const nvme = raster(256, [28, 53, 43]);
nvme.rect(80, 86, 103, 83, [155, 166, 157]);
nvme.text("PC LAB", 90, 98, 2, [35, 45, 40]);
nvme.text("NVMe", 91, 123, 2, [35, 45, 40]);
nvme.text("M.2 / PCIe", 91, 148, 1, [48, 57, 48]);
for (let i = 0; i < 20; i++)
  nvme.line(10 + i * 10, 210, 18 + i * 10, 200, [88, 117, 80]);
register("nvme-color", nvme);
export const generatedMaps = maps;
export async function writeMapPreviews() {
  const dir = new URL("../docs/materials/", import.meta.url);
  await mkdir(dir, { recursive: true });
  for (const [name, map] of maps)
    await writeFile(new URL(name + ".png", dir), map.bytes);
  await writeFile(
    new URL("maps.json", dir),
    JSON.stringify(
      [...maps].map(([name, m]) => ({
        name,
        width: m.width,
        height: m.height,
        bytes: m.bytes.length,
        sha256: createHash("sha256").update(m.bytes).digest("hex"),
        provenance: "Original generated raster; scripts/surface-maps.mjs",
      })),
      null,
      2,
    ) + "\n",
  );
}

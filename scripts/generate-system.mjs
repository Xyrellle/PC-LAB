// Original PC LAB hardware, authored in scene units and exported in meters.
// Material-batched solids, swept fan blades, perforated plates and routed tubes.
import * as T from "three";
import { readFile, writeFile } from "node:fs/promises";
import { authorModel } from "./author-model.mjs";
const palette = {
  metal: "#859397",
  fan: "#69757a",
  rubber: "#19201f",
  cable: "#202825",
  housing: "#303b40",
  dark: "#10191d",
  pcb: "#173c33",
  contacts: "#b59858",
  copper: "#ae7656",
  accent: "#64b68b",
  ink: "#a4b4b0",
};
const layout = JSON.parse(
  await readFile(
    new URL("../src/data/assembly-layout.json", import.meta.url),
    "utf8",
  ),
);
const boardOrigin = layout.mounts.motherboard.offset;
const atBoard = (p) => p.map((v, i) => v + boardOrigin[i]);
const reports = {};
const model = (name) => authorModel(`PC_LAB_${name}`, palette);
function tube(m, points, radius, mat = "cable", segments = 24) {
  m.add(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        points.map((p) => new T.Vector3(...p)),
        false,
        mat === "cable" || mat === "accent" ? "catmullrom" : "centripetal",
        0.12,
      ),
      segments,
      radius,
      6,
      false,
    ),
    mat,
  );
}
function ring(m, r, t, at, mat = "metal", rotation = [0, 0, 0]) {
  m.add(new T.TorusGeometry(r, t, 6, 40), mat, at, rotation);
}
function cylinder(
  m,
  r,
  h,
  at,
  mat = "metal",
  rotation = [Math.PI / 2, 0, 0],
  segments = 12,
) {
  m.add(new T.CylinderGeometry(r, r, h, segments), mat, at, rotation);
}
function screw(m, x, y, z, r = 0.022) {
  cylinder(m, r, 0.014, [x, y, z]);
  m.box([r * 1.25, 0.005, 0.004], [x, y, z + 0.01], "dark");
}
function plate(m, w, h, d, at, mat = "housing", holes = [], corner = 0.04) {
  const shape = new T.Shape();
  const x = w / 2,
    y = h / 2;
  shape.moveTo(-x + corner, -y);
  shape.lineTo(x - corner, -y);
  shape.lineTo(x, -y + corner);
  shape.lineTo(x, y - corner);
  shape.lineTo(x - corner, y);
  shape.lineTo(-x + corner, y);
  shape.lineTo(-x, y - corner);
  shape.lineTo(-x, -y + corner);
  shape.closePath();
  for (const [hx, hy, r] of holes) {
    const p = new T.Path();
    p.absarc(hx, hy, r, 0, 2 * Math.PI, true);
    shape.holes.push(p);
  }
  const g = new T.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 1,
    curveSegments: 12,
    steps: 1,
  });
  g.translate(0, 0, -d / 2);
  m.add(g, mat, at);
}
function fan(m, size, at = [0, 0, 0], rot = [0, 0, 0]) {
  // Build face-on fan in an isolated material batch; transform each primitive.
  const proxy = {
    add: (g, mat, p = [0, 0, 0], r = [0, 0, 0]) => {
      const o = new T.Object3D();
      o.position.set(...p);
      o.rotation.set(...r);
      o.updateMatrix();
      g.applyMatrix4(o.matrix);
      const parent = new T.Object3D();
      parent.position.set(...at);
      parent.rotation.set(...rot);
      parent.scale.setScalar(size);
      parent.updateMatrix();
      g.applyMatrix4(parent.matrix);
      m.add(g, mat);
    },
  };
  proxy.box = (s, p, mat) => proxy.add(new T.BoxGeometry(...s), mat, p);
  plate(proxy, 1, 1, 0.105, [0, 0, 0], "housing", [[0, 0, 0.437]], 0.085);
  ring(proxy, 0.435, 0.015, [0, 0, 0.067], "dark");
  ring(proxy, 0.451, 0.009, [0, 0, 0.06], "accent");
  for (let k = 0; k < 9; k++) {
    const sh = new T.Shape();
    sh.moveTo(0.11, -0.015);
    sh.bezierCurveTo(0.2, -0.105, 0.37, -0.17, 0.408, -0.08);
    sh.bezierCurveTo(0.405, 0.03, 0.27, 0.1, 0.12, 0.067);
    sh.closePath();
    const g = new T.ExtrudeGeometry(sh, {
      depth: 0.018,
      bevelEnabled: true,
      bevelSize: 0.004,
      bevelThickness: 0.004,
      bevelSegments: 1,
      curveSegments: 5,
    });
    g.rotateY(-0.1);
    proxy.add(g, "fan", [0, 0, 0.018], [0, 0, (k * Math.PI * 2) / 9]);
  }
  cylinder(proxy, 0.112, 0.06, [0, 0, 0.035], "dark", undefined, 24);
  cylinder(proxy, 0.073, 0.008, [0, 0, 0.07], "housing", undefined, 24);
  ring(proxy, 0.07, 0.003, [0, 0, 0.077], "metal");
  for (const x of [-0.415, 0.415])
    for (const y of [-0.415, 0.415]) {
      proxy.box([0.125, 0.125, 0.13], [x, y, 0], "rubber");
      screw(proxy, x, y, 0.075, 0.025);
    }
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 + 0.4;
    tube(
      proxy,
      [
        [0.1 * Math.cos(a), 0.1 * Math.sin(a), -0.05],
        [0.42 * Math.cos(a + 0.15), 0.42 * Math.sin(a + 0.15), -0.05],
      ],
      0.018,
      "housing",
      3,
    );
  }
}
// Motherboard: socket, VRM heatsinks, DIMM/PCIe slots, I/O, chipset and circuitry.
const b = model("ATX_Motherboard");
plate(b, 2.35, 2.85, 0.045, [0, 0, 0], "pcb", [], 0.025);
for (const x of [-1.06, 1.06])
  for (const y of [-1.3, 0, 1.3]) {
    ring(b, 0.035, 0.009, [x, y, 0.027], "contacts");
    screw(b, x, y, 0.04, 0.021);
  }
plate(b, 0.7, 0.7, 0.035, [-0.25, 0.55, 0.06], "metal", [], 0.035);
plate(b, 0.57, 0.57, 0.04, [-0.25, 0.55, 0.083], "dark", [], 0.014);
for (let row = 0; row < 18; row++)
  for (let col = 0; col < 18; col++) {
    b.box(
      [0.012, 0.012, 0.007],
      [-0.485 + col * 0.0275, 0.315 + row * 0.0275, 0.109],
      "contacts",
    );
  }

tube(
  b,
  [
    [0.13, 0.23, 0.11],
    [0.16, 0.27, 0.12],
    [0.16, 0.9, 0.12],
    [0.06, 0.97, 0.11],
  ],
  0.012,
  "metal",
  12,
);
for (const [x, y, w, h] of [
  [-0.77, 0.59, 0.22, 1.1],
  [-0.27, 1.14, 0.83, 0.26],
]) {
  plate(b, w, h, 0.12, [x, y, 0.1], "housing");
  for (let i = 0; i < 10; i++) {
    b.box(
      [w / 20, h * 0.86, 0.07],
      [x - w * 0.42 + i * w * 0.09, y, 0.2],
      "metal",
    );
  }
}
for (const x of [0.68, 0.94]) {
  b.box([0.09, 1.36, 0.085], [x, 0.5, 0.066], "dark");
  b.box([0.018, 1.22, 0.008], [x, 0.5, 0.113], "contacts");
  for (const y of [-0.2, 1.2]) {
    b.box([0.13, 0.09, 0.1], [x, y, 0.11], "ink");
  }
}
for (const [y, w] of [
  [-0.55, 1.6],
  [-0.89, 0.8],
  [-1.13, 1.6],
]) {
  b.box([w, 0.085, 0.095], [-0.12, y, 0.076], "dark");
  b.box([w * 0.95, 0.013, 0.015], [-0.12, y, 0.13], "metal");
  b.box([0.1, 0.14, 0.08], [w / 2 - 0.08, y, 0.11], "housing");
  for (let i = 0; i < 24; i++)
    b.box(
      [0.015, 0.02, 0.008],
      [-w * 0.46 + i * w * 0.036, y, 0.14],
      "contacts",
    );
}
plate(b, 0.55, 0.51, 0.08, [0.68, -0.81, 0.08], "housing");
for (let i = 0; i < 8; i++)
  b.box([0.38, 0.018, 0.035], [0.68, -0.98 + i * 0.048, 0.145], "metal");
cylinder(b, 0.115, 0.026, [-0.48, -0.91, 0.08], "metal", undefined, 24);
ring(b, 0.116, 0.013, [-0.48, -0.91, 0.1], "dark");
// Layered rear I/O port stack, dark apertures and connector tongues.
for (let i = 0; i < 5; i++) {
  b.box([0.3, 0.23, 0.24], [-1.095, 0.05 + i * 0.25, 0.14], "metal");
  b.box([0.012, 0.12, 0.19], [-1.252, 0.05 + i * 0.25, 0.14], "dark");
  b.box(
    [0.015, 0.024, 0.12],
    [-1.26, 0.05 + i * 0.25, 0.14],
    i % 2 ? "pcb" : "contacts",
  );
}
// Capacitors, chokes, small packages, exposed solder and silkscreen.
for (let i = 0; i < 19; i++) {
  const x = -0.7 + (i % 7) * 0.22,
    y = -1.29 + Math.floor(i / 7) * 0.23;
  cylinder(b, 0.027, 0.06, [x, y, 0.073], "metal");
  cylinder(b, 0.024, 0.008, [x, y, 0.108], "dark");
}
for (let i = 0; i < 9; i++) {
  b.box([0.07, 0.09, 0.055], [-0.57 + i * 0.14, 1.34, 0.058], "housing");
}
for (let i = 0; i < 65; i++) {
  const x = -0.87 + (i % 13) * 0.14,
    y = -0.13 - Math.floor(i / 13) * 0.12;
  if (x > -0.72 && x < 0.19 && y > -0.4 && y < -0.1) continue;
  b.box([0.053, 0.027, 0.018], [x, y, 0.037], "dark");
  for (const dx of [-0.031, 0.031])
    b.box([0.009, 0.024, 0.012], [x + dx, y, 0.036], "metal");
}
for (let i = 0; i < 22; i++) {
  const x = -1.02 + i * 0.075;
  tube(
    b,
    [
      [x, -1.36, 0.025],
      [x, -1.24, 0.025],
      [x + 0.08, -1.16, 0.025],
      [x + 0.08, -0.3, 0.025],
    ],
    0.0022,
    "contacts",
    5,
  );
}
for (let i = 0; i < 13; i++) {
  b.box([0.11, 0.009, 0.002], [-0.54 + i * 0.12, -1.39, 0.029], "ink");
}
// 24-pin power socket, SATA headers and four routed sleeved conductors.
b.box([0.13, 0.56, 0.13], [1.075, 0.38, 0.1], "dark");
for (let i = 0; i < 12; i++)
  for (const x of [1.05, 1.1])
    b.box([0.025, 0.029, 0.025], [x, 0.13 + i * 0.043, 0.18], "contacts");
for (let i = 0; i < 4; i++) {
  b.box([0.14, 0.12, 0.1], [0.98, -0.98 + i * 0.15, 0.07], "dark");
}
// M.2 keyed socket and threaded stand-off aligned to the retained NVMe asset.
b.box([0.09, 0.24, 0.07], [-0.625, -0.25, 0.065], "dark");
cylinder(b, 0.025, 0.05, [0.108, -0.25, 0.052], "contacts");
// CPU EPS and front-panel pin headers terminate the chassis-owned harness.
b.box([0.27, 0.12, 0.12], [-0.6, 1.3, 0.1], "dark");
b.box([0.23, 0.07, 0.06], [0.35, -1.32, 0.07], "dark");
reports.motherboard = await b.save(
  "public/models/system/motherboard.glb",
  "Original layered ATX-style board; component positions coordinated with the catalog.",
);
// Tower cooler: dense aluminum fin stack, six copper heatpipes, front axial fan.
const c = model("Tower_Cooler");
for (let i = 0; i < 32; i++) {
  c.add(
    c.chamferedPlate(0.88, 0.6, 0.009, 0.06),
    "metal",
    [0, -0.4 + i * 0.025, -0.06],
    [Math.PI / 2, 0, 0],
  );
}
for (const x of [-0.28, -0.17, -0.06, 0.06, 0.17, 0.28]) {
  tube(
    c,
    [
      [x, -0.42, -0.27],
      [x, -0.4, -0.2],
      [x, -0.41, 0.07],
      [x, 0.41, 0.07],
    ],
    0.022,
    "copper",
    20,
  );
  cylinder(c, 0.025, 0.035, [x, 0.42, 0.07], "metal", [0, 0, 0]);
}
c.box([0.54, 0.05, 0.5], [0, -0.44, -0.08], "metal");
fan(c, 0.83, [0, 0, 0.31]);
fan(c, 0.83, [0, 0, -0.43], [0, Math.PI, 0]);
for (const x of [-0.45, 0.45])
  tube(
    c,
    [
      [x, -0.3, 0.38],
      [x, -0.36, 0.17],
      [x, 0.35, 0.17],
      [x, 0.3, 0.38],
    ],
    0.009,
    "metal",
    8,
  );
reports.cooler = await c.save(
  "public/models/system/tower-cooler.glb",
  "32 aluminum fins, six swept heatpipes, nine-blade axial fan and retaining clips.",
);
// Shared case fan geometry.
const f = model("Case_Fan");
fan(f, 0.93);
reports.fan = await f.save(
  "public/models/system/case-fan.glb",
  "Canonical nine-blade case fan shared across three independent catalog entities.",
);
// CPU package with notched spreader and substrate contacts.
const cpu = model("Processor");
plate(cpu, 0.55, 0.55, 0.035, [0, 0, -0.016], "pcb", [], 0.025);
plate(cpu, 0.47, 0.47, 0.055, [0, 0, 0.021], "metal", [], 0.055);
for (const x of [-0.245, 0.245])
  for (let i = 0; i < 9; i++)
    cpu.box([0.025, 0.015, 0.007], [x, -0.2 + i * 0.05, 0.007], "contacts");
for (let i = 0; i < 3; i++)
  cpu.box([0.23 - i * 0.04, 0.008, 0.002], [0, 0.04 - i * 0.038, 0.054], "ink");
reports.cpu = await cpu.save(
  "public/models/system/processor.glb",
  "Original unbranded CPU package and metal heat spreader.",
);
// M.2 PCB, flash/controller packages, gold keyed contacts and retaining screw.
const n = model("NVMe");
plate(n, 0.79, 0.22, 0.014, [0, 0, 0], "pcb", [], 0.025);
for (const x of [-0.19, 0.04, 0.25]) {
  n.box([0.16, 0.16, 0.025], [x, 0, 0.019], "dark");
  for (let i = 0; i < 5; i++)
    n.box([0.018, 0.01, 0.004], [x - 0.06 + i * 0.03, -0.088, 0.012], "metal");
}
for (let i = 0; i < 12; i++) {
  if (i === 3) continue;
  n.box([0.08, 0.009, 0.002], [-0.355, -0.091 + i * 0.016, 0.009], "contacts");
}
ring(n, 0.028, 0.008, [0.358, 0, 0.017], "contacts");
screw(n, 0.358, 0, 0.024, 0.019);
n.box([0.1, 0.1, 0.002], [0.04, 0, 0.034], "ink");
reports.nvme = await n.save(
  "public/models/system/nvme.glb",
  "Original M.2 storage PCB with flash packages and keyed edge contacts.",
);
// PSU: vented housing, top fan grille, modular sockets and serial mark geometry.
const p = model("Power_Supply");
p.box([1.62, 0.76, 1.72], [0, 0, 0], "housing");
// Real circular fan assembly on top; raised grille keeps vent depth visible.
fan(p, 1.3, [0, 0.394, 0], [-Math.PI / 2, 0, 0]);
for (const r of [0.16, 0.25, 0.34, 0.43, 0.52])
  ring(p, r, 0.008, [0, 0.51, 0], "metal", [-Math.PI / 2, 0, 0]);
for (const x of [-0.5, 0.5])
  p.box([0.015, 0.012, 1.05], [x, 0.515, 0], "metal");
for (let row = 0; row < 7; row++)
  for (let col = 0; col < 16; col++) {
    p.add(
      new T.CylinderGeometry(0.022, 0.022, 0.005, 6),
      "dark",
      [-0.71 + col * 0.091, -0.28 + row * 0.09, 0.863],
      [Math.PI / 2, 0, 0],
    );
  }
for (const x of [-0.72, 0.72])
  for (const y of [-0.3, 0.3]) screw(p, x, y, 0.872);
p.box([0.52, 0.31, 0.012], [0.25, 0, -0.866], "dark");
for (let i = 0; i < 3; i++)
  p.box(
    [0.32 - i * 0.04, 0.014, 0.004],
    [0.25, 0.09 - i * 0.065, -0.876],
    "ink",
  );
for (let i = 0; i < 4; i++) {
  p.box([0.2, 0.13, 0.035], [-0.55 + i * 0.29, -0.18, -0.875], "dark");
  for (let j = 0; j < 4; j++)
    p.box(
      [0.02, 0.05, 0.007],
      [-0.62 + i * 0.29 + j * 0.045, -0.18, -0.897],
      "contacts",
    );
}
reports.psu = await p.save(
  "public/models/system/power-supply.glb",
  "Original vented PSU housing with top fan, grille, sockets and fasteners.",
);
// Retain the open service frame, with conventional front/rear planes and bays.
const k = model("Service_Chassis");
const { front, rear, top, floor, tray, shroud } = layout.case;
for (const x of [rear, front])
  for (const z of [-1.22, 1.03]) {
    k.box([0.065, 4.28, 0.075], [x, 0, z], "housing");
    k.box([0.023, 4.25, 0.015], [x + 0.044, 0, z + 0.044], "metal");
    for (const y of [-2.08, 2.08]) {
      k.box([0.17, 0.16, 0.13], [x, y, z], "housing");
      screw(k, x, y, z + 0.082, 0.032);
    }
  }
for (const y of [floor, top])
  for (const z of [-1.22, 1.03])
    k.box([3.3, 0.075, 0.1], [0.12, y, z], "housing");
for (const y of [floor, top])
  for (const x of [rear, front])
    k.box([0.1, 0.075, 2.3], [x, y, -0.09], "housing");
k.box([3.2, 0.06, 2.22], [0.12, floor, -0.09], "housing");
for (const x of [-1.23, 1.46])
  for (const z of [-0.88, 0.73]) {
    k.box([0.36, 0.17, 0.47], [x, -2.28, z], "rubber");
    k.box([0.33, 0.08, 0.44], [x, -2.18, z], "metal");
  }
for (let i = 0; i < 19; i++)
  k.box([0.022, 0.025, 1.88], [-1.26 + i * 0.154, top + 0.01, -0.1], "metal");
// Routing openings align to the power loom, EPS lead and front panel lead.
const routing = [
  [1.15, -1.47, 0.17],
  [0.7, -1.51, 0.17],
  [1.23, 0.76, 0.14],
  [-0.78, 1.92, 0.13],
  [1.23, -0.7, 0.13],
  [0.75, -1.25, 0.12],
];
plate(
  k,
  3.1,
  4.13,
  0.035,
  [0.1, 0, tray],
  "housing",
  routing.map(([x, y, r]) => [x - 0.1, y, r]),
  0.06,
);
for (const [x, y, r] of routing)
  ring(k, r, 0.014, [x, y, tray + 0.022], "rubber");
for (const x of [-1.06, 1.06])
  for (const y of [-1.3, 0, 1.3]) {
    const p = atBoard([x, y, -0.057]);
    cylinder(k, 0.035, 0.065, p, "contacts");
  }
// Transform a perforated plate onto a front/rear YZ mounting plane.
function endPlate(at, w, h, holes) {
  const proxy = {
    add: (g, mat, p = [0, 0, 0]) => {
      g.translate(...p);
      g.rotateY(Math.PI / 2);
      g.translate(...at);
      k.add(g, mat);
    },
  };
  plate(proxy, w, h, 0.03, [0, 0, 0], "housing", holes, 0.03);
}
for (const id of ["fan-top", "fan-bottom", "fan-rear"]) {
  const m = layout.mounts[id];
  const rearFan = id === "fan-rear";
  endPlate([rearFan ? rear : front, m.offset[1], m.offset[2]], 1.04, 1.04, [
    [0, 0, 0.415],
  ]);
}
// Front fan rails physically join the frames to the case floor and roof.
for (const z of [-0.49, 0.59])
  k.box([0.05, 3.22, 0.065], [front, 0.47, z], "housing");
// Rear exhaust cradle joins its plate to the roof and open-side rear upright.
for (const y of [0.76, 1.84])
  k.box([0.05, 0.05, 1.36], [rear, y, 0.35], "housing");
k.box([0.05, 1.41, 0.05], [rear, 1.445, -0.31], "housing");
// Rear I/O surround: apertures face -X, beside the rear exhaust fan.
for (const z of [-1.12, -0.66])
  k.box([0.04, 1.5, 0.045], [rear, 0.93, z], "metal");
for (const y of [0.18, 1.68])
  k.box([0.04, 0.04, 0.6], [rear, y, -0.94], "metal");
// Rear expansion slots are on the rear YZ wall, not the motherboard tray.
for (const y of [-0.075, -0.69, -0.91, -1.1])
  k.box([0.05, 0.035, 2.25], [rear, y, -0.095], "metal");
for (const z of [-1.0, 0.52])
  k.box([0.065, 1.05, 0.045], [rear, -0.57, z], "housing");
for (const y of [-0.16, -0.38, -0.6, -0.82])
  cylinder(k, 0.025, 0.015, [rear + 0.025, y, 0.53], "metal", [
    0,
    0,
    Math.PI / 2,
  ]);
// PSU rear flange and lower slide rails. Fan draws through the vented shroud.
for (const z of [-0.87, 0.87])
  k.box([1.9, 0.045, 0.09], [-0.53, -2.1, z], "metal");
for (const y of [-2.16, -1.17])
  k.box([0.04, 0.04, 2.25], [rear, y, -0.095], "housing");
for (const z of [-0.9, 0.9])
  k.box([0.04, 0.87, 0.065], [rear, -1.655, z], "housing");
const deck = {
  add: (g, mat, p = [0, 0, 0]) => {
    g.translate(...p);
    g.rotateX(Math.PI / 2);
    g.translate(-0.53, shroud, 0);
    k.add(g, mat);
  },
};
plate(deck, 1.9, 1.91, 0.035, [0, 0, 0], "housing", [[0, 0, 0.57]], 0.025);
for (let i = -5; i <= 5; i++)
  k.box([1.17, 0.018, 0.022], [-0.53, shroud + 0.025, i * 0.1], "metal");
// Open inspection window in the PSU shroud side.
for (const y of [-1.23, -2.03])
  k.box([1.9, 0.17, 0.035], [-0.53, y, 0.96], "housing");
for (const x of [-1.42, 0.36])
  k.box([0.12, 0.72, 0.035], [x, -1.63, 0.96], "housing");
// Captive SATA drive bracket in the lower front storage bay.
const drive = layout.mounts.ssd.offset;
k.box([0.68, 0.88, 0.04], [drive[0], drive[1], drive[2] - 0.084], "housing");
for (const dx of [-0.3, 0.3]) {
  k.box(
    [0.045, 0.83, 0.13],
    [drive[0] + dx, drive[1], drive[2] - 0.035],
    "metal",
  );
  for (const dy of [-0.32, 0.32])
    screw(k, drive[0] + dx, drive[1] + dy, drive[2] + 0.03, 0.018);
}
k.box([0.68, 0.1, 0.16], [drive[0], -2.09, drive[2] - 0.08], "housing");
// Routed harnesses are attached to case channels; shown unplugged when exploded.
// Each bundle starts at a modeled modular PSU socket and ends at a modeled plug.
function bundle(points, count = 4, radius = 0.012) {
  for (let i = 0; i < count; i++)
    tube(
      k,
      points.map((p, j) => [
        p[0],
        p[1] + (i - (count - 1) / 2) * 0.027,
        p[2] + (j === 0 ? i * 0.018 : 0),
      ]),
      radius,
      i === 1 ? "accent" : "cable",
      28,
    );
}
const psu = layout.mounts.psu.offset;
const powerStart = (z) => [psu[0] + 0.897, psu[1] - 0.18, z];
const main = atBoard([1.075, 0.38, 0.22]);
bundle(
  [
    powerStart(-0.55),
    [0.64, -1.93, -0.55],
    [1.23, -1.4, -1.19],
    [1.23, 0.76, -1.19],
    [1.23, 0.76, -0.87],
    main,
  ],
  6,
);
k.box([0.13, 0.5, 0.1], main, "dark");
const eps = atBoard([-0.6, 1.3, 0.21]);
bundle(
  [
    powerStart(-0.26),
    [0.62, -1.95, -0.3],
    [0.7, -1.45, -1.19],
    [-0.78, 1.92, -1.19],
    [-0.78, 1.92, -0.83],
    eps,
  ],
  4,
  0.01,
);
k.box([0.27, 0.12, 0.1], eps, "dark");
// GPU auxiliary socket is now on the open-side edge of the horizontal card.
const gpuPower = [0.38, -0.27, 0.3];
bundle(
  [
    powerStart(0.03),
    [0.66, -1.86, 0.12],
    [0.72, -0.88, 0.6],
    [0.56, -0.3, 0.6],
    gpuPower,
  ],
  4,
  0.014,
);
k.box([0.25, 0.1, 0.14], gpuPower, "dark");
// SATA power and data terminate at the two lower-edge sockets.
bundle(
  [
    powerStart(0.32),
    [0.76, -1.94, 0.35],
    [0.97, -2.04, 0.53],
    [1.0, -1.98, 0.55],
  ],
  3,
  0.008,
);
tube(
  k,
  [
    [1.23, -1.98, 0.55],
    [1.4, -1.86, 0.45],
    [1.4, -0.7, -0.85],
    atBoard([0.98, -0.68, 0.13]),
  ],
  0.016,
  "cable",
  26,
);
// Front I/O lead: top/front control block to motherboard bottom-edge header.
k.box([0.18, 0.1, 0.28], [front - 0.12, top - 0.07, 0.55], "dark");
tube(
  k,
  [
    [front - 0.12, top - 0.12, 0.55],
    [1.47, 1.8, -0.85],
    [1.23, 0.76, -0.85],
    [1.23, 0.76, -1.19],
    [0.75, -1.25, -1.19],
    [0.75, -1.25, -0.91],
    atBoard([0.35, -1.32, 0.12]),
  ],
  0.018,
  "cable",
  32,
);
for (const y of [-1.0, -0.3, 0.4])
  k.box([0.24, 0.06, 0.05], [1.23, y, -1.16], "housing");
reports.case = await k.save(
  "public/models/system/chassis.glb",
  "Original service frame corrected to conventional tower topology: tray standoffs, rear I/O and expansion openings, vented PSU shroud, front/rear fan mounts, captive SSD bracket and terminated harnesses.",
);

{
  // MS-01 reference-informed open service enclosure. No permanent component cables.
  const caseSpec = JSON.parse(
    await readFile(
      new URL("../src/data/ms01-case.json", import.meta.url),
      "utf8",
    ),
  );
  const mk = model("MS01_Service_Case");
  const rear = -1.48,
    front = 2.26,
    back = -1.12,
    side = 1.12,
    roof = 2.17,
    floor = -2.17;
  // Thin folded steel frame; panoramic corner stays open.
  for (const y of [roof, floor])
    for (const z of [back, side])
      mk.box(
        [front - rear, 0.085, 0.085],
        [(front + rear) / 2, y, z],
        "housing",
      );
  for (const x of [rear, front])
    for (const y of [roof, floor])
      mk.box([0.09, 0.085, side - back], [x, y, 0], "housing");
  for (const z of [back, side])
    mk.box([0.075, roof - floor, 0.075], [rear, 0, z], "housing");
  mk.box([0.1, roof - floor, 0.1], [front, 0, back], "housing");
  // Bottom skirt, service opening and rubber feet.
  mk.box(
    [front - rear, 0.22, 0.06],
    [(front + rear) / 2, -2.1, side],
    "housing",
  );
  mk.box([0.06, 0.4, side - back], [front, -1.99, 0], "housing");
  mk.box(
    [front - rear, 0.04, side - back],
    [(front + rear) / 2, floor, 0],
    "housing",
  );
  for (const x of [rear + 0.2, front - 0.2])
    for (const z of [-0.88, 0.88])
      cylinder(mk, 0.13, 0.13, [x, -2.27, z], "rubber", [0, 0, 0], 16);
  // Tray with cable openings and a CPU backplate access opening.
  plate(mk, 2.72, 3.02, 0.025, [-0.12, 0.38, back], "housing", [
    [0, 0.55, 0.43],
    [1.1, 0.8, 0.13],
    [1.1, 0.1, 0.13],
    [1.1, -0.6, 0.13],
  ]);
  for (const x of [-1.23, 0.95])
    for (const y of [-0.85, 0.4, 1.65])
      cylinder(mk, 0.035, 0.11, [x, y, -1.055], "contacts");
  // Rear I/O perimeter. The center is an actual opening.
  for (const y of [0.23, 1.21])
    mk.box([0.055, 0.035, 0.46], [rear, y, -0.84], "metal");
  for (const z of [-1.08, -0.6])
    mk.box([0.055, 0.98, 0.035], [rear, 0.72, z], "housing");
  for (let i = 0; i < 5; i++)
    mk.box([0.055, 0.025, 1.4], [rear, -0.16 - i * 0.205, -0.3], "metal");
  mk.box([0.075, 1.03, 0.08], [rear, -0.57, 0.45], "housing");
  // Vented lower shroud, PSU vent opening and paired captive SATA brackets.
  for (let x = rear; x < front; x += 0.11)
    mk.box([0.065, 0.035, 2.1], [x, -1.14, 0], "housing");
  mk.box(
    [front - rear, 0.6, 0.025],
    [(front + rear) / 2, -1.48, 1.08],
    "housing",
  );
  // Access window in the service skirt is represented by shorter cover strips.
  mk.box([1.58, 0.07, 0.035], [-0.54, -1.18, 1.09], "metal");
  for (const id of ["ssd-1", "ssd-2"]) {
    const { position: p } = caseSpec.anchors.find((a) => a.id === id);
    mk.box([0.64, 0.82, 0.024], [p[0], p[1], p[2] - 0.09], "housing");
    for (const dx of [-0.315, 0.315])
      mk.box([0.025, 0.83, 0.16], [p[0] + dx, p[1], p[2] - 0.03], "metal");
    mk.box([0.64, 0.025, 0.2], [p[0], p[1] - 0.415, p[2] - 0.04], "housing");
  }
  // Cooling brackets follow the exact same local anchor data used at runtime.
  for (const a of caseSpec.anchors.filter((a) => a.type === "fan")) {
    const proxy = {
      add: (g, mat, p = [0, 0, 0]) => {
        g.translate(...p);
        mk.add(g, mat, a.position, a.rotation);
      },
    };
    proxy.box = (size, p, mat) => proxy.add(new T.BoxGeometry(...size), mat, p);
    plate(proxy, 1.035, 1.035, 0.025, [0, 0, -0.09], "housing", [
      [0, 0, 0.435],
    ]);
    for (const x of [-0.415, 0.415])
      for (const y of [-0.415, 0.415]) screw(proxy, x, y, -0.07, 0.025);
  }
  // Side bank support rails and top perforation-like slats, clear of mounting holes.
  for (const x of [1.08, 2.17])
    mk.box([0.04, 2.3, 0.045], [x, 0.7, -0.98], "metal");
  for (const z of [-0.78, 0.78])
    for (let x = rear + 0.08; x < front - 0.05; x += 0.095)
      mk.box([0.032, 0.025, 0.53], [x, roof, z], "housing");
  // Lower front controls; neutral material, no third-party labels or logo.
  for (let i = 0; i < 2; i++)
    mk.box([0.09, 0.028, 0.018], [0.9 + i * 0.24, -2.02, side + 0.028], "dark");
  cylinder(mk, 0.03, 0.013, [1.47, -2.02, side + 0.033], "metal");
  reports.ms01 = await mk.save(
    "public/models/cases/ms01.glb",
    "Original MS-01-style open enclosure. Approximate proportions, side/top/rear cooling anchors and two illustrative captive SATA trays; no product dimensional certification.",
  );
}

await writeFile(
  new URL("../docs/system-asset-report.json", import.meta.url),
  JSON.stringify(reports, null, 2) + "\n",
);
console.log(
  Object.fromEntries(
    Object.entries(reports).map(([id, r]) => [
      id,
      {
        bytes: r.bytes,
        triangles: r.triangles,
        meshes: r.meshes,
        bounds: r.boundsMeters.size,
      },
    ]),
  ),
);

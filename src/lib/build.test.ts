import { afterEach, expect, it } from "vitest";
import { Euler, Matrix4, Vector3 } from "three";
import { cases } from "../data/cases";
import { componentById } from "../data/components";
import { loadPreset } from "../data/presets";
import {
  anchorsFor,
  authoredPose,
  compatibility,
  emptyBuild,
  install,
  installationChoices,
  remove,
  resolveBuild,
} from "./build";
import { euler } from "./mount-transform";
afterEach(() => {
  delete cases.test;
});

it("starts empty and exposes child mounts only after their parent is installed", () => {
  let b = emptyBuild();
  expect(resolveBuild(b).map((p) => p.kind)).toEqual(["case"]);
  expect(installationChoices(b, "4750g")).toHaveLength(0);
  b = install(b, "b450mhp", "case:board");
  const board = b.installations[0];
  expect(
    anchorsFor(b).filter((a) => a.ownerId === board.id && a.type === "dimm"),
  ).toHaveLength(2);
  expect(anchorsFor(b).some((a) => a.type === "m2")).toBe(false);
  expect(() => install(b, "nvme-generic", `${board.id}:m2`)).toThrow();
  expect(() => install(b, "4750g", "case:board")).toThrow();
});
it("rejects occupied, wrong-format and stale anchors, without modifying the input", () => {
  const b = loadPreset("current");
  expect(() => install(b, "delta-16", "motherboard:dimm-a")).toThrow(
    "Occupied",
  );
  expect(() => install(b, "9060xt", "motherboard:pcie-x1")).toThrow(
    "Requires PCIe x1",
  );
  expect(() => install(b, "fan-unconfirmed", "case:side-1")).toThrow(
    "Fan size unconfirmed",
  );
  const next = install(b, "delta-16", "motherboard:dimm-b");
  expect(b.installations).toHaveLength(8);
  expect(next.installations).toHaveLength(9);
  const stale = anchorsFor(b).find((a) => a.key === "motherboard:dimm-b")!;
  expect(
    compatibility(remove(b, "motherboard"), componentById["delta-16"], stale)
      .allowed,
  ).toBe(false);
});
it("frees occupancy, cascades motherboard children and retains case-owned drives/PSU", () => {
  const b = loadPreset("current"),
    next = remove(b, "motherboard");
  expect(next.installations.map((i) => i.id).sort()).toEqual([
    "psu",
    "ssd-data",
    "ssd-os",
  ]);
  expect(installationChoices(next, "b450mhp")[0].allowed).toBe(true);
  expect(anchorsFor(next).some((a) => a.type === "cpu")).toBe(false);
  expect(() => install(b, "gm750", "case:psu", undefined, "case")).toThrow();
});
it("tracks independently chosen fan mounts and restores removed preset inventory", () => {
  let b = loadPreset("current");
  expect(
    installationChoices(b, "prism-120").filter((a) => a.allowed),
  ).toHaveLength(6);
  b = install(b, "prism-120", "case:side-2", "current-fan-1");
  b = install(b, "fan-120", "case:rear-120");
  expect(b.unassigned).toHaveLength(5);
  expect(
    installationChoices(b, "prism-120").filter((a) => a.allowed),
  ).toHaveLength(4);
  b = remove(
    b,
    b.installations.find((i) => i.inventoryId === "current-fan-1")!.id,
  );
  expect(b.unassigned).toHaveLength(6);
  expect(
    installationChoices(b, "prism-120").find((a) => a.id === "side-2")!.allowed,
  ).toBe(true);
});
it("loads the exact supplied preset membership and leaves uncertain fan positions unresolved", () => {
  const b = loadPreset("current");
  expect(b.installations.map((i) => i.componentId).sort()).toEqual(
    [
      "4750g",
      "9060xt",
      "b450mhp",
      "delta-16",
      "fanxiang-1tb",
      "gm750",
      "kingston-128",
      "tower-dual",
    ].sort(),
  );
  expect(
    b.installations.filter((i) => componentById[i.componentId].kind === "ram"),
  ).toHaveLength(1);
  expect(
    b.installations
      .filter((i) => componentById[i.componentId].kind === "ssd")
      .map((i) => i.mountAnchorId),
  ).toEqual(["ssd-1", "ssd-2"]);
  expect(b.unassigned).toHaveLength(6);
  expect(
    b.unassigned.filter((i) => i.componentId === "prism-120"),
  ).toHaveLength(2);
  expect(
    b.installations.filter((i) => componentById[i.componentId].kind === "fan"),
  ).toHaveLength(0);
  expect(
    new Set(
      b.installations.map((i) => `${i.parentComponentId}:${i.mountAnchorId}`),
    ).size,
  ).toBe(8);
});
it("uses a different case coordinate map and composes rotated parents, matching independent Three matrices", () => {
  const c = structuredClone(cases.ms01);
  c.id = "test";
  const a = c.anchors.find((a) => a.id === "board")!;
  a.position = [2, 1, -3];
  a.rotation = [0.3, -0.5, 0.2];
  cases.test = c;
  let b = emptyBuild("test");
  b = install(b, "b450mhp", "case:board", undefined, "board");
  b = install(b, "4750g", "board:cpu", undefined, "cpu");
  const matrix = (p: number[], r: number[]) =>
    new Matrix4()
      .makeRotationFromEuler(new Euler(r[0], r[1], r[2]))
      .setPosition(p[0], p[1], p[2]);
  const ca = componentById.b450mhp.anchors.find((a) => a.id === "cpu")!;
  const adjustment = componentById["4750g"].adjustment;
  const expected = matrix(a.position, a.rotation)
    .multiply(matrix(ca.position, ca.rotation))
    .multiply(matrix(adjustment.position, adjustment.rotation));
  const actual = authoredPose(b, "cpu");
  expect(
    new Vector3(...actual.position).distanceTo(
      new Vector3().setFromMatrixPosition(expected),
    ),
  ).toBeLessThan(1e-9);
  const normal = new Vector3(0, 0, 1).transformDirection(expected);
  expect(
    new Vector3(0, 0, 1)
      .applyEuler(new Euler(...euler(actual.basis)))
      .distanceTo(normal),
  ).toBeLessThan(1e-9);
  expect(
    resolveBuild(b).find((p) => p.id === "cpu")!.assembled.position[0],
  ).not.toBeCloseTo(
    resolveBuild(loadPreset("current")).find((p) => p.id === "cpu")!.assembled
      .position[0],
  );
});
it("keeps GPU fans downward and explosion rooted in the installation hierarchy", () => {
  const b = loadPreset("current"),
    parts = resolveBuild(b),
    gpu = parts.find((p) => p.id === "gpu")!;
  expect(
    new Vector3(0, 0, 1).applyEuler(new Euler(...gpu.assembled.rotation)).y,
  ).toBeCloseTo(-1);
  expect(gpu.exploded.position[2] - gpu.assembled.position[2]).toBeCloseTo(
    2.75,
  );
  expect(
    parts.find((p) => p.id === "cooler")!.exploded.position[2] -
      parts.find((p) => p.id === "cooler")!.assembled.position[2],
  ).toBeCloseTo(3.05);
  expect(gpu.exploded.rotation).toEqual(gpu.assembled.rotation);
});
it("enforces known clearances and form factors without fabricating unknown dimensions", () => {
  const c = structuredClone(cases.ms01);
  c.id = "test";
  c.clearances.gpuLengthMm = 250;
  c.motherboardSupport = ["Mini-ITX"];
  cases.test = c;
  const b = emptyBuild("test"),
    a = anchorsFor(b).find((a) => a.type === "board")!;
  expect(compatibility(b, componentById.b450mhp, a).allowed).toBe(false);
  const full = { ...loadPreset("current"), selectedCaseId: "test" };
  const slot = anchorsFor(full).find((a) => a.key === "motherboard:pcie-x16")!;
  const noGpu = remove(full, "gpu");
  expect(
    compatibility(noGpu, { ...componentById["9060xt"], lengthMm: 280 }, slot)
      .allowed,
  ).toBe(false);
  expect(compatibility(noGpu, componentById["9060xt"], slot).allowed).toBe(
    true,
  );
});

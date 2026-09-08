import { describe, expect, it } from "vitest";
import { catalog, defaultBuild, findComponent } from "./catalog";
describe("component catalog", () => {
  it("has unique stable IDs and a resolvable build preset", () => {
    expect(new Set(catalog.map((p) => p.id)).size).toBe(catalog.length);
    expect(defaultBuild.componentIds.length).toBe(catalog.length);
    for (const id of defaultBuild.componentIds)
      expect(findComponent(id)?.id).toBe(id);
  });
  it("rejects stale selection IDs and supports deselection", () => {
    expect(findComponent("missing")).toBeUndefined();
    expect(findComponent(null)).toBeUndefined();
  });
  it("provides finite transforms, positive dimensions and useful metadata", () => {
    for (const part of catalog) {
      for (const pose of [part.assembled, part.exploded]) {
        for (const vector of [pose.position, pose.rotation, pose.scale]) {
          expect(vector).toHaveLength(3);
          expect(vector.every(Number.isFinite)).toBe(true);
        }
        expect(pose.scale.every((n) => n > 0)).toBe(true);
      }
      expect(part.dimensions.every((n) => n > 0)).toBe(true);
      expect(part.metadata.description.length).toBeGreaterThan(30);
      expect(
        Object.keys(part.metadata.specifications).length,
      ).toBeGreaterThanOrEqual(2);
    }
  });
  it("covers the required placeholder categories with independently movable internals", () => {
    expect(new Set(catalog.map((p) => p.category))).toEqual(
      new Set([
        "Case",
        "Motherboard",
        "CPU",
        "CPU cooler",
        "GPU",
        "RAM",
        "PSU",
        "Storage",
        "Case fans",
      ]),
    );
    for (const part of catalog.filter((p) => p.kind !== "case"))
      expect(part.exploded.position).not.toEqual(part.assembled.position);
  });
});

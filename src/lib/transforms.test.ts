import { describe, expect, it } from "vitest";
import { Euler, Quaternion } from "three";
import {
  applyInterpolatedTransform,
  clampFactor,
  interpolateTransform,
} from "./transforms";
import type { Transform } from "../types/pc";
const a: Transform = {
  position: [0, 2, -4],
  rotation: [0, 0, 0],
  scale: [1, 1, 1],
};
const b: Transform = {
  position: [4, -2, 6],
  rotation: [0, Math.PI, 0],
  scale: [2, 3, 4],
};
describe("component transforms", () => {
  it("preserves both endpoints", () => {
    for (const [factor, pose] of [
      [0, a],
      [1, b],
    ] as const) {
      const value = interpolateTransform(a, b, factor);
      expect(value.position.toArray()).toEqual(pose.position);
      expect(value.scale.toArray()).toEqual(pose.scale);
      expect(
        value.quaternion.angleTo(
          new Quaternion().setFromEuler(new Euler(...pose.rotation)),
        ),
      ).toBeCloseTo(0);
    }
  });
  it("interpolates position, scale and rotation at the midpoint", () => {
    const value = interpolateTransform(a, b, 0.5);
    expect(value.position.toArray()).toEqual([2, 0, 1]);
    expect(value.scale.toArray()).toEqual([1.5, 2, 2.5]);
    expect(
      value.quaternion.angleTo(
        new Quaternion().setFromEuler(new Euler(0, Math.PI / 2, 0)),
      ),
    ).toBeCloseTo(0);
  });
  it("takes the shortest rotation arc across the Euler wrap", () => {
    const x = {
      ...a,
      rotation: [0, (Math.PI * 179) / 180, 0] as [number, number, number],
    };
    const y = {
      ...b,
      rotation: [0, (-Math.PI * 179) / 180, 0] as [number, number, number],
    };
    expect(
      interpolateTransform(x, y, 0.5).quaternion.angleTo(
        new Quaternion().setFromEuler(new Euler(0, Math.PI, 0)),
      ),
    ).toBeCloseTo(0);
  });
  it("bounds out-of-range and nonfinite input", () => {
    expect([-1, 2, NaN, Infinity].map(clampFactor)).toEqual([0, 1, 0, 0]);
    expect(interpolateTransform(a, b, 5).position.toArray()).toEqual(
      b.position,
    );
  });
  it("mutates only the output and is repeatable with reused objects", () => {
    const before = JSON.stringify([a, b]);
    const out = interpolateTransform(a, b, 0);
    applyInterpolatedTransform(a, b, 0.8, out);
    applyInterpolatedTransform(a, b, 0.2, out);
    expect(out.position.toArray()).toEqual(
      interpolateTransform(a, b, 0.2).position.toArray(),
    );
    expect(JSON.stringify([a, b])).toBe(before);
  });
});

import type { Vec3 } from "../types/pc";
type Basis = [Vec3, Vec3, Vec3];
export interface Pose {
  position: Vec3;
  basis: Basis;
}
export const add = (a: Vec3, b: Vec3): Vec3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];
export function rotate(b: Basis, v: Vec3): Vec3 {
  return b.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]) as Vec3;
}
export function basis([x, y, z]: Vec3): Basis {
  const a = Math.cos(x),
    b = Math.sin(x),
    c = Math.cos(y),
    d = Math.sin(y),
    e = Math.cos(z),
    f = Math.sin(z);
  return [
    [c * e, -c * f, d],
    [a * f + b * e * d, a * e - b * f * d, -b * c],
    [b * f - a * e * d, b * e + a * f * d, a * c],
  ];
}
export const identity = (): Pose => ({
  position: [0, 0, 0],
  basis: basis([0, 0, 0]),
});
export function compose(parent: Pose, position: Vec3, rotation: Vec3): Pose {
  const local = basis(rotation);
  return {
    position: add(parent.position, rotate(parent.basis, position)),
    basis: parent.basis.map((row) =>
      [0, 1, 2].map((j) => row.reduce((n, v, k) => n + v * local[k][j], 0)),
    ) as Basis,
  };
}
export function euler(b: Basis): Vec3 {
  const y = Math.asin(Math.max(-1, Math.min(1, b[0][2])));
  return Math.abs(b[0][2]) < 0.9999999
    ? [Math.atan2(-b[1][2], b[2][2]), y, Math.atan2(-b[0][1], b[0][0])]
    : [Math.atan2(b[2][1], b[1][1]), y, 0];
}

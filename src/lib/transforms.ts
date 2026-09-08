import { Euler, Quaternion, Vector3 } from "three";
import type { Transform } from "../types/pc";
import { clampFactor } from "./clampFactor";
export { clampFactor } from "./clampFactor";
/** Writes into reusable Three.js objects. Euler input uses XYZ radians; quaternion slerp takes the shortest arc. */
export function applyInterpolatedTransform(
  a: Transform,
  b: Transform,
  factor: number,
  target: { position: Vector3; quaternion: Quaternion; scale: Vector3 },
  scratch = { a: new Quaternion(), b: new Quaternion(), euler: new Euler() },
) {
  const t = clampFactor(factor);
  target.position.set(...a.position).lerp(newPosition.set(...b.position), t);
  target.scale.set(...a.scale).lerp(newScale.set(...b.scale), t);
  scratch.a.setFromEuler(scratch.euler.set(...a.rotation));
  scratch.b.setFromEuler(scratch.euler.set(...b.rotation));
  target.quaternion.slerpQuaternions(scratch.a, scratch.b, t);
}
// Synchronous scratch vectors shared across calls; never retained by consumers.
const newPosition = new Vector3();
const newScale = new Vector3();
export function interpolateTransform(
  a: Transform,
  b: Transform,
  factor: number,
) {
  const result = {
    position: new Vector3(),
    quaternion: new Quaternion(),
    scale: new Vector3(),
  };
  applyInterpolatedTransform(a, b, factor, result);
  return result;
}

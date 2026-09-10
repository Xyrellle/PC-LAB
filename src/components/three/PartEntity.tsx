import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges, Html } from "@react-three/drei";
import { Euler, Group, Quaternion, Vector3, Matrix4 } from "three";
import type { PCComponent } from "../../types/pc";
import { applyInterpolatedTransform } from "../../lib/transforms";
import ProceduralPart from "./ProceduralPart";
import ModelAsset from "./ModelAsset";
export function PartEntity({
  part,
  factor,
  selected,
  showLabel,
  onSelect,
}: {
  part: PCComponent;
  factor: { current: number };
  selected: boolean;
  showLabel: boolean;
  onSelect: (id: string) => void;
}) {
  const group = useRef<Group>(null);
  const scratch = useMemo(
    () => ({ a: new Quaternion(), b: new Quaternion(), euler: new Euler() }),
    [],
  );
  useFrame(() => {
    if (group.current)
      applyInterpolatedTransform(
        part.assembled,
        part.exploded,
        factor.current,
        group.current,
        scratch,
      );
  });
  const labelPosition = useMemo(() => {
    const q = new Quaternion().setFromEuler(
      new Euler(...part.assembled.rotation),
    );
    const m = new Matrix4().makeRotationFromQuaternion(q).elements;
    const height = part.dimensions.reduce(
      (n, d, i) => n + Math.abs(m[i * 4 + 1]) * d,
      0,
    );
    return new Vector3(0, height / 2 + 0.22, 0)
      .applyQuaternion(q.invert())
      .toArray();
  }, [part]);
  const fallback = <ProceduralPart part={part} />;
  return (
    <group
      ref={group}
      position={part.assembled.position}
      rotation={part.assembled.rotation}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(part.id);
      }}
    >
      {part.asset ? (
        <ModelAsset
          asset={part.asset}
          fallback={fallback}
          showStatus={selected}
          statusPosition={[0, -part.dimensions[1] / 2 - 0.18, 0]}
          category={part.category}
        />
      ) : (
        fallback
      )}
      {selected && (
        <mesh raycast={() => null}>
          <boxGeometry
            args={
              part.dimensions.map((v) => v + 0.09) as [number, number, number]
            }
          />
          <meshBasicMaterial visible={false} />
          <Edges color="#b8e795" raycast={() => null} depthTest={false} />
        </mesh>
      )}
      {showLabel && (
        <Html
          position={labelPosition}
          center
          zIndexRange={[20, 0]}
          style={{ pointerEvents: "none" }}
        >
          <span className={`scene-label ${selected ? "active" : ""}`}>
            {part.category}
          </span>
        </Html>
      )}
    </group>
  );
}

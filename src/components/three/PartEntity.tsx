import { Component, Suspense, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Clone, Edges, Html, useGLTF } from "@react-three/drei";
import { Euler, Group, Quaternion } from "three";
import type { PCComponent } from "../../types/pc";
import { applyInterpolatedTransform } from "../../lib/transforms";
import ProceduralPart from "./ProceduralPart";

function ImportedPart({ asset }: { asset: NonNullable<PCComponent["asset"]> }) {
  const { scene } = useGLTF(asset.path);
  return (
    <group position={asset.offset ?? [0, 0, 0]} scale={asset.scale ?? 1}>
      <Clone object={scene} />
    </group>
  );
}
class AssetBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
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
  const fallback = <ProceduralPart part={part} />;
  return (
    <group
      ref={group}
      position={part.assembled.position}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(part.id);
      }}
    >
      {part.asset ? (
        <AssetBoundary key={part.asset.path} fallback={fallback}>
          <Suspense fallback={fallback}>
            <ImportedPart asset={part.asset} />
          </Suspense>
        </AssetBoundary>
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
          position={[0, part.dimensions[1] / 2 + 0.22, 0]}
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

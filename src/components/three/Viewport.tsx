import { Component, Suspense, useEffect, useMemo, useRef } from "react";
import type { ComponentRef, ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Vector3 } from "three";
import { catalog, findComponent } from "../../data/catalog";
import { PartEntity } from "./PartEntity";

type Props = {
  explosion: number;
  selectedId: string | null;
  focusToken: number;
  resetToken: number;
  reducedMotion: boolean;
  showLabels: boolean;
  onSelect: (id: string | null) => void;
};
const home = new Vector3(5.8, 3.2, 8.4);
function Scene({
  explosion,
  selectedId,
  focusToken,
  resetToken,
  reducedMotion,
  showLabels,
  onSelect,
}: Props) {
  const factor = useRef(0);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera, invalidate } = useThree();
  const focusing = useRef(false);
  const desired = useMemo(
    () => ({
      position: home.clone(),
      target: new Vector3(),
      offset: new Vector3(3, 1.7, 4),
      point: new Vector3(),
    }),
    [],
  );
  useEffect(() => {
    focusing.current = true;
    invalidate();
  }, [explosion, invalidate]);
  useEffect(() => {
    focusing.current = true;
    invalidate();
  }, [focusToken, resetToken, invalidate]);
  useFrame((_, delta) => {
    const alpha = reducedMotion ? 1 : 1 - Math.exp(-delta * 7);
    const diff = explosion - factor.current;
    factor.current =
      Math.abs(diff) < 0.0005 ? explosion : factor.current + diff * alpha;
    if (factor.current !== explosion) invalidate();
    if (!controls.current || !focusing.current) return;
    const part = findComponent(selectedId);
    if (part) {
      desired.target
        .set(...part.assembled.position)
        .lerp(desired.point.set(...part.exploded.position), factor.current);
      const distance =
        part.kind === "case"
          ? 8
          : Math.max(2.6, Math.max(...part.dimensions) * 2.1);
      desired.position.copy(desired.target).add(
        desired.offset
          .set(...(part.focusDirection ?? [0.65, 0.35, 1]))
          .normalize()
          .multiplyScalar(distance),
      );
    } else {
      desired.target.set(0, 0, 0);
      desired.position.copy(home);
    }
    camera.position.lerp(desired.position, alpha);
    controls.current.target.lerp(desired.target, alpha);
    controls.current.update();
    if (
      camera.position.distanceTo(desired.position) < 0.015 &&
      controls.current.target.distanceTo(desired.target) < 0.015 &&
      factor.current === explosion
    )
      focusing.current = false;
    else invalidate();
  }, -1);
  return (
    <>
      <ambientLight intensity={0.8} />
      <hemisphereLight args={["#e1fff0", "#28313a", 1.6]} />
      <directionalLight position={[3, 6, 5]} intensity={3.0} />
      <directionalLight position={[-4, 2, -3]} color="#9ab9da" intensity={2} />
      {catalog.map((part) => (
        <PartEntity
          key={part.id}
          part={part}
          factor={factor}
          selected={selectedId === part.id}
          showLabel={
            showLabels &&
            (selectedId === part.id ||
              (!selectedId &&
                explosion > 0.95 &&
                ["motherboard", "cooler", "gpu", "psu"].includes(part.id)))
          }
          onSelect={onSelect}
        />
      ))}
      <gridHelper
        args={[18, 36, "#354440", "#242e2d"]}
        position={[0, -2.45, 0]}
      />
      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.09}
        minDistance={1.5}
        maxDistance={18}
        maxPolarAngle={Math.PI * 0.88}
        enablePan
        onStart={() => {
          focusing.current = false;
        }}
      />
    </>
  );
}
class ViewportBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="viewport-fallback" role="alert">
        <h2>3D view unavailable</h2>
        <p>
          Your browser needs WebGL to display the system. You can still explore
          the component list.
        </p>
        <button onClick={() => window.location.reload()}>Try again</button>
      </div>
    ) : (
      this.props.children
    );
  }
}
export default function Viewport(props: Props) {
  return (
    <ViewportBoundary>
      <Canvas
        aria-label="Interactive 3D computer. Select parts using the component list or pointer."
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ position: [5.8, 3.2, 8.4], fov: 42, near: 0.05, far: 100 }}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => props.onSelect(null)}
        fallback={
          <div className="viewport-fallback">
            Interactive hardware view. Use the component list to explore this
            build.
          </div>
        }
      >
        <Suspense fallback={null}>
          <Scene {...props} />
        </Suspense>
      </Canvas>
    </ViewportBoundary>
  );
}

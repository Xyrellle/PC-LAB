import { Component, Suspense, useEffect, useMemo, useRef } from "react";
import type { ComponentRef, ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Html,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import { Group, Vector3 } from "three";
import type { PCComponent, Vec3 } from "../../types/pc";
import { PartEntity } from "./PartEntity";

type Marker = {
  key: string;
  label: string;
  allowed: boolean;
  position: Vec3;
  exploded: Vec3;
};
type Props = {
  parts: PCComponent[];
  markers: Marker[];
  onMount: (key: string) => void;
  explosion: number;
  selectedId: string | null;
  focusToken: number;
  resetToken: number;
  reducedMotion: boolean;
  showLabels: boolean;
  onSelect: (id: string | null) => void;
};
function MountMarker({
  marker,
  factor,
  onMount,
}: {
  marker: Marker;
  factor: { current: number };
  onMount: (key: string) => void;
}) {
  const group = useRef<Group>(null);
  useFrame(() => {
    if (group.current)
      group.current.position.set(
        ...(marker.position.map(
          (v, i) => v + (marker.exploded[i] - v) * factor.current,
        ) as Vec3),
      );
  });
  return (
    <group ref={group} position={marker.position}>
      <Html center zIndexRange={[20, 0]}>
        <button
          className={"mount-marker " + (marker.allowed ? "" : "occupied")}
          disabled={!marker.allowed}
          onClick={() => onMount(marker.key)}
          aria-label={"Install at " + marker.label}
        >
          {marker.allowed ? "＋" : "●"} {marker.label}
        </button>
      </Html>
    </group>
  );
}
const home = new Vector3(3.3, 2.0, 6.5);
function Scene({
  parts,
  markers,
  onMount,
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
    const part = parts.find((p) => p.id === selectedId);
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
      desired.target.set(0, 0, factor.current * 0.9);
      desired.position.copy(home).multiplyScalar(1 + factor.current * 0.23);
      desired.position.x -= factor.current * 7;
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
      <color attach="background" args={["#101c19"]} />
      <fog attach="fog" args={["#101c19", 18, 35]} />
      <ambientLight intensity={0.4} />
      <hemisphereLight args={["#dce8e7", "#18221f", 0.65]} />
      <directionalLight
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-normalBias={0.025}
        position={[-3, 7, 5]}
        intensity={3.6}
        color="#fff2dc"
      />
      <directionalLight position={[-4, 2, 1]} color="#afc6da" intensity={2.4} />
      <directionalLight position={[1, 3, -4]} color="#70bd98" intensity={1.3} />
      <Environment resolution={128} frames={1} environmentIntensity={1.05}>
        <Lightformer
          form="rect"
          intensity={3}
          position={[0, 5, 3]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2}
          position={[-5, 1, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#b7d9ca"
          position={[4, 2, -3]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[3, 6, 1]}
        />
      </Environment>
      {parts.map((part) => (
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
                ["board", "cooler", "gpu", "psu"].includes(part.kind)))
          }
          onSelect={onSelect}
        />
      ))}
      {markers.map((m) => (
        <MountMarker key={m.key} marker={m} factor={factor} onMount={onMount} />
      ))}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -2.46, 0]}
        receiveShadow
        raycast={() => null}
      >
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial
          color="#050a08"
          roughness={0.95}
          metalness={0.1}
        />
      </mesh>
      <gridHelper
        args={[18, 36, "#293833", "#1b2825"]}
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
        shadows
        aria-label="Interactive 3D computer. Select parts using the component list or pointer."
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ position: [3.3, 2.0, 6.5], fov: 42, near: 0.05, far: 100 }}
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

import { Component, Suspense } from "react";
import type { ReactNode } from "react";
import { Clone, Html, useGLTF } from "@react-three/drei";
import type { PCComponent, Vec3 } from "../../types/pc";

type Asset = NonNullable<PCComponent["asset"]>;

function ImportedModel({ asset }: { asset: Asset }) {
  // This first contract accepts ordinary, self-contained GLBs. No remote decoders.
  const { scene } = useGLTF(asset.path, false, false);
  return (
    <group
      position={asset.offset ?? [0, 0, 0]}
      scale={asset.scale ?? 1}
      dispose={null}
    >
      <Clone object={scene} dispose={null} castShadow receiveShadow />
    </group>
  );
}

class ModelBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; path: string },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    console.warn(
      `PC LAB: model ${this.props.path} failed; procedural fallback retained.`,
      error.message,
    );
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Geometry-only boundary: transform, picking, focus and highlighting stay in PartEntity. */
export default function ModelAsset({
  asset,
  fallback,
  showStatus,
  statusPosition,
  category,
}: {
  asset: Asset;
  fallback: ReactNode;
  showStatus: boolean;
  statusPosition: Vec3;
  category: string;
}) {
  const placeholder = (message: string) => (
    <>
      {fallback}
      {showStatus && (
        <Html
          position={statusPosition}
          center
          zIndexRange={[20, 0]}
          style={{ pointerEvents: "none" }}
        >
          <span className="scene-label" role="status">
            {message}
          </span>
        </Html>
      )}
    </>
  );
  return (
    <ModelBoundary
      key={asset.path}
      path={asset.path}
      fallback={placeholder(`Simplified ${category} model`)}
    >
      <Suspense fallback={placeholder(`Loading ${category} model…`)}>
        <ImportedModel asset={asset} />
      </Suspense>
    </ModelBoundary>
  );
}

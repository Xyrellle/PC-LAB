import { lazy, Suspense, useCallback, useMemo, useState } from "react";
import BuilderSidebar from "../components/ui/BuilderSidebar";
import MountChooser from "../components/ui/MountChooser";
import Inspector from "../components/ui/Inspector";
import {
  emptyBuild,
  resolveBuild,
  install,
  remove,
  removalIds,
  installationChoices,
  anchorPosition,
} from "../lib/build";
import { loadPreset } from "../data/presets";
import { clampFactor } from "../lib/clampFactor";
import { useReducedMotion } from "../hooks/useReducedMotion";
const Viewport = lazy(() => import("../components/three/Viewport"));
export default function App() {
  const [build, setBuild] = useState(() => emptyBuild());
  const parts = useMemo(() => resolveBuild(build), [build]);
  const [pending, setPending] = useState<{
    componentId: string;
    inventoryId?: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [explosion, setExplosion] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusToken, setFocusToken] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [showLabels, setShowLabels] = useState(true);
  const reducedMotion = useReducedMotion();
  const select = useCallback((id: string | null) => {
    setSelectedId(id);
    setPending(null);
    setFocusToken((n) => n + 1);
  }, []);
  const reset = () => {
    setSelectedId(null);
    setResetToken((n) => n + 1);
  };
  const addPart = (componentId: string, inventoryId?: string) => {
    setPending({ componentId, inventoryId });
    setError("");
    setExplosion(0);
    reset();
  };
  const doInstall = (key: string) => {
    if (!pending) return;
    try {
      const next = install(
        build,
        pending.componentId,
        key,
        pending.inventoryId,
      );
      setBuild(next);
      select(next.installations[next.installations.length - 1].id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Installation unavailable");
    }
  };
  const preset = (id: string) => {
    setBuild(loadPreset(id));
    setPending(null);
    setExplosion(0);
    reset();
  };
  const markers = pending
    ? installationChoices(build, pending.componentId).map((a) => ({
        key: a.key,
        label: a.label,
        allowed: a.allowed,
        position: anchorPosition(build, a),
        exploded: anchorPosition(build, a, true),
      }))
    : [];
  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="./" aria-label="PC LAB home">
          <svg
            className="brand-mark"
            viewBox="0 0 32 36"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="M16 2 30 10v16L16 34 2 26V10z M2 10l14 8 14-8 M16 18v16" />
          </svg>
          PC LAB
        </a>
        <nav aria-label="Workspace">
          <span className="active-nav" aria-current="page">
            3D Builder
          </span>
        </nav>
        <div className="build-label">
          <span className="status-dot" />
          LOCAL BUILD <b>01</b>
        </div>
      </header>
      <main>
        <BuilderSidebar
          build={build}
          parts={parts}
          selectedId={selectedId}
          onSelect={select}
          onPreset={preset}
          onAdd={addPart}
          onCase={(id) => {
            setBuild(emptyBuild(id));
            setPending(null);
            setExplosion(0);
            reset();
          }}
        />
        <section className="workspace" aria-label="Interactive 3D system unit">
          <div className="viewport-heading">
            <div>
              <div className="eyebrow">SYSTEM UNIT / 01</div>
              <h1>
                Build from the case<span>.</span>
              </h1>
            </div>
            <button
              className="reset-button"
              onClick={() => setShowLabels((value) => !value)}
              aria-pressed={showLabels}
            >
              Labels
            </button>
          </div>
          <div className="viewport">
            <Suspense
              fallback={
                <div className="viewport-fallback" role="status">
                  Preparing your workspace…
                </div>
              }
            >
              <Viewport
                parts={parts}
                markers={markers}
                onMount={doInstall}
                explosion={explosion}
                selectedId={selectedId}
                focusToken={focusToken}
                resetToken={resetToken}
                reducedMotion={reducedMotion}
                showLabels={showLabels}
                onSelect={select}
              />
            </Suspense>
          </div>
          <div className="viewport-caption">
            <span>
              <i className="status-dot" />
              {explosion === 0
                ? "ASSEMBLED"
                : explosion === 1
                  ? "EXPLODED VIEW"
                  : "ASSEMBLY IN TRANSITION"}
            </span>
            <span>
              Drag to orbit <b>·</b> Scroll to zoom <b>·</b> Click to inspect
            </span>
          </div>
          <div className="explosion-controls">
            <div className="control-title">
              <label htmlFor="explosion">Exploded view</label>
            </div>
            <button
              onClick={() => setExplosion(0)}
              aria-pressed={explosion === 0}
            >
              Assemble
            </button>
            <input
              id="explosion"
              type="range"
              min="0"
              max="100"
              step="1"
              value={Math.round(explosion * 100)}
              onChange={(e) =>
                setExplosion(clampFactor(Number(e.target.value) / 100))
              }
              aria-valuetext={`${Math.round(explosion * 100)} percent exploded`}
            />
            <output htmlFor="explosion">
              {Math.round(explosion * 100)}
              <span>%</span>
            </output>
            <button
              className="accent-button"
              onClick={() => {
                setExplosion(1);
                reset();
              }}
              aria-pressed={explosion === 1}
            >
              Explode ↗
            </button>
            <button className="bar-reset" onClick={reset}>
              ↺ Reset view
            </button>
          </div>
        </section>
        {pending ? (
          <MountChooser
            build={build}
            componentId={pending.componentId}
            error={error}
            onInstall={doInstall}
            onCancel={() => setPending(null)}
          />
        ) : (
          <Inspector
            part={parts.find((p) => p.id === selectedId)}
            count={build.installations.length}
            removeCount={selectedId ? removalIds(build, selectedId).size : 0}
            onRemove={
              selectedId && selectedId !== "case"
                ? () => {
                    setBuild(remove(build, selectedId));
                    select(null);
                  }
                : undefined
            }
            onClear={() => select(null)}
            onFocus={() => setFocusToken((n) => n + 1)}
          />
        )}
      </main>
      <footer>
        <span>
          PC LAB <b>/</b> CASE-FIRST BUILDER
        </span>
        <span>
          V1.0 <b>·</b> SYSTEM UNIT ONLY
        </span>
      </footer>
    </div>
  );
}

import { lazy, Suspense, useCallback, useState } from "react";
import ComponentList from "../components/ui/ComponentList";
import Inspector from "../components/ui/Inspector";
import { findComponent } from "../data/catalog";
import { clampFactor } from "../lib/clampFactor";
import { useReducedMotion } from "../hooks/useReducedMotion";
const Viewport = lazy(() => import("../components/three/Viewport"));
export default function App() {
  const [explosion, setExplosion] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusToken, setFocusToken] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [showLabels, setShowLabels] = useState(true);
  const reducedMotion = useReducedMotion();
  const select = useCallback((id: string | null) => {
    setSelectedId(findComponent(id)?.id ?? null);
    setFocusToken((n) => n + 1);
  }, []);
  const reset = () => {
    setSelectedId(null);
    setResetToken((n) => n + 1);
  };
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
            3D Explorer
          </span>
        </nav>
        <div className="build-label">
          <span className="status-dot" />
          LAB BUILD <b>01</b>
        </div>
      </header>
      <main>
        <ComponentList selectedId={selectedId} onSelect={select} />
        <section className="workspace" aria-label="Interactive 3D system unit">
          <div className="viewport-heading">
            <div>
              <div className="eyebrow">SYSTEM UNIT / 01</div>
              <h1>
                Hardware explorer<span>.</span>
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
        <Inspector
          part={findComponent(selectedId)}
          onClear={() => select(null)}
          onFocus={() => setFocusToken((n) => n + 1)}
        />
      </main>
      <footer>
        <span>
          PC LAB <b>/</b> INTERACTIVE FOUNDATION
        </span>
        <span>
          V1.0 <b>·</b> SYSTEM UNIT ONLY
        </span>
      </footer>
    </div>
  );
}

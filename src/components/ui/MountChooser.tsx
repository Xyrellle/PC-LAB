import { componentById } from "../../data/components";
import { installationChoices } from "../../lib/build";
import type { BuildState } from "../../types/build";
export default function MountChooser({
  build,
  componentId,
  onInstall,
  onCancel,
  error,
}: {
  build: BuildState;
  componentId: string;
  onInstall: (key: string) => void;
  onCancel: () => void;
  error: string;
}) {
  const c = componentById[componentId],
    choices = installationChoices(build, componentId);
  return (
    <aside
      className="inspector mount-chooser"
      aria-label="Choose installation mount"
    >
      <div className="panel-heading">
        CHOOSE MOUNT
        <button
          className="icon-button"
          aria-label="Cancel installation"
          onClick={onCancel}
        >
          ×
        </button>
      </div>
      <h2>{c.name}</h2>
      <p>
        Select an available location here or use a green marker in the scene.
      </p>
      <div className="mount-legend">
        <span className="available">● Available</span>
        <span>● Occupied / incompatible</span>
      </div>
      {choices.length === 0 && (
        <p role="status">
          {c.kind === "nvme"
            ? "BIOSTAR B450MHP has no onboard M.2 slot. This drive cannot be installed."
            : "Install the parent component first to expose its mounting locations."}
        </p>
      )}
      <div className="mount-choices">
        {choices.map((a) => (
          <button
            key={a.key}
            disabled={!a.allowed}
            onClick={() => onInstall(a.key)}
            className={a.allowed ? "available-mount" : ""}
          >
            <strong>{a.label}</strong>
            <small>{a.reason}</small>
          </button>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      <p className="fine-print">
        Physical mount checks only. Product dimensions, electrical compatibility
        and BIOS support are not certified. {c.modelNote}
      </p>
      <button onClick={onCancel}>Cancel installation</button>
    </aside>
  );
}

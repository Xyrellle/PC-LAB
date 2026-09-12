import { useState } from "react";
import { cases } from "../../data/cases";
import { components, componentById } from "../../data/components";
import { installationChoices } from "../../lib/build";
import type { BuildState } from "../../types/build";
import type { PCComponent } from "../../types/pc";
import PartIcon from "./PartIcon";

export default function BuilderSidebar({
  build,
  parts,
  selectedId,
  onSelect,
  onCase,
  onPreset,
  onAdd,
}: {
  build: BuildState;
  parts: PCComponent[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCase: (id: string) => void;
  onPreset: (id: string) => void;
  onAdd: (id: string, inventoryId?: string) => void;
}) {
  const [tab, setTab] = useState<"installed" | "add">("installed");
  return (
    <aside
      className="component-sidebar builder-sidebar"
      aria-label="Computer components"
    >
      <div className="builder-setup">
        <label htmlFor="case-choice" className="section-label">
          01 / CHOOSE CASE
        </label>
        <select
          id="case-choice"
          value={build.selectedCaseId}
          onChange={(e) => onCase(e.target.value)}
        >
          {Object.values(cases).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="preset-buttons">
          <button onClick={() => onPreset("empty")}>Empty case</button>
          <button onClick={() => onPreset("current")}>My Current PC</button>
        </div>
        <p className="build-status">
          {build.configuration} · {build.installations.length} installed
        </p>
      </div>
      <div className="builder-tabs">
        <button
          aria-pressed={tab === "installed"}
          onClick={() => setTab("installed")}
        >
          Installed
        </button>
        <button aria-pressed={tab === "add"} onClick={() => setTab("add")}>
          ＋ Add parts
        </button>
      </div>
      {tab === "installed" ? (
        <>
          <div className="component-list">
            {parts.map((part) => (
              <button
                key={part.id}
                className={`part-row ${selectedId === part.id ? "selected" : ""}`}
                aria-pressed={selectedId === part.id}
                onClick={() => onSelect(part.id)}
              >
                <PartIcon kind={part.kind} />
                <span className="part-copy">
                  <strong>{part.name}</strong>
                  <small>
                    {part.metadata.specifications.Mount ?? part.category}
                  </small>
                </span>
              </button>
            ))}
          </div>
          {build.installations.length === 0 && (
            <p className="builder-note">
              Start with “Add parts” to install a motherboard into the tray.
            </p>
          )}
          {build.unassigned.length > 0 && (
            <div className="inventory">
              <h3 className="section-label">
                UNASSIGNED FANS · {build.unassigned.length}
              </h3>
              <p>
                Real positions are unconfirmed. Choosing a mount creates a
                custom layout.
              </p>
              {build.unassigned.map((i, index) => (
                <button
                  key={i.id}
                  onClick={() => {
                    onAdd(i.componentId, i.id);
                  }}
                >
                  <strong>
                    {index + 1}. {componentById[i.componentId].name}
                  </strong>
                  <small>{i.note}</small>
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="component-list catalog-list">
          {components
            .filter((c) => c.id !== "fan-unconfirmed")
            .map((c) => {
              const choices = installationChoices(build, c.id),
                free = choices.filter((a) => a.allowed).length;
              const reason =
                c.kind === "nvme"
                  ? "No onboard M.2 on this board"
                  : !choices.length
                    ? "Install the parent component first"
                    : choices.every((a) => a.reason === "Occupied")
                      ? "All mounts occupied"
                      : "No compatible mount";
              return (
                <button
                  key={c.id}
                  className="part-row"
                  onClick={() => onAdd(c.id)}
                >
                  <PartIcon kind={c.kind} />
                  <span className="part-copy">
                    <strong>{c.name}</strong>
                    <small className={free ? "available" : "unavailable"}>
                      {free
                        ? `${free} available mount${free === 1 ? "" : "s"}`
                        : reason}
                    </small>
                  </span>
                </button>
              );
            })}
        </div>
      )}
      <p className="builder-note">
        Reference-informed geometry. Exact case measurements and clearances are
        unverified.
      </p>
    </aside>
  );
}

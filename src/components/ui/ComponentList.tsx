import { catalog } from "../../data/catalog";
import PartIcon from "./PartIcon";
export default function ComponentList({
  selectedId,
  onSelect,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <aside className="component-sidebar" aria-label="Computer components">
      <div className="panel-heading">
        <span>SYSTEM COMPONENTS</span>
        <span className="count">{catalog.length}</span>
      </div>
      <div className="component-list">
        {catalog.map((part) => (
          <button
            key={part.id}
            className={`part-row ${selectedId === part.id ? "selected" : ""}`}
            aria-pressed={selectedId === part.id}
            onClick={() => onSelect(part.id)}
          >
            <PartIcon kind={part.kind} />
            <span className="part-copy">
              <strong>{part.name}</strong>
              <small>{part.category}</small>
            </span>
            <span className="part-dot" style={{ background: part.color }} />
          </button>
        ))}
      </div>
      <div className="sidebar-note">
        <span className="status-dot" />
        PROCEDURAL BUILD<span>Independent parts. One system.</span>
      </div>
    </aside>
  );
}

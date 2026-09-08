import type { PCComponent } from "../../types/pc";
import PartIcon from "./PartIcon";
export default function Inspector({
  part,
  onClear,
  onFocus,
}: {
  part: PCComponent | undefined;
  onClear: () => void;
  onFocus: () => void;
}) {
  return (
    <aside
      className="inspector"
      aria-label="Component information"
      aria-live="polite"
    >
      {part ? (
        <>
          <div className="panel-heading">
            <span>COMPONENT DETAILS</span>
            <button
              className="icon-button"
              onClick={onClear}
              aria-label="Clear selection"
            >
              ×
            </button>
          </div>
          <div className="selected-part-header">
            <PartIcon kind={part.kind} />
            <span>{part.category}</span>
            <span className="selected-badge">Selected</span>
          </div>
          <h2>{part.name}</h2>
          <h3 className="section-label">OVERVIEW</h3>
          <p>{part.metadata.description}</p>
          <h3 className="section-label">SPECIFICATIONS</h3>
          <dl>
            {Object.entries(part.metadata.specifications).map(
              ([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ),
            )}
          </dl>
          <button className="focus-button" onClick={onFocus}>
            ◎ <span>Focus component</span>
            <span>↗</span>
          </button>
          <p className="fine-print">
            Concept geometry and illustrative specifications. No commercial part
            is represented.
          </p>
        </>
      ) : (
        <>
          <div className="panel-heading">SYSTEM OVERVIEW</div>
          <div className="overview-symbol">◎</div>
          <h2>Explore the hardware.</h2>
          <p>
            Select a part in the scene or component list to see what it does.
          </p>
          <div className="overview-stat">
            <strong>13</strong>
            <span>individual components</span>
          </div>
          <div className="mini-instructions">
            <span>01</span> Separate the assembly.
            <br />
            <span>02</span> Select a component.
            <br />
            <span>03</span> Explore what’s inside.
          </div>
        </>
      )}
    </aside>
  );
}

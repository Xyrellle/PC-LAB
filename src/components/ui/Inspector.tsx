import type { PCComponent } from "../../types/pc";
import PartIcon from "./PartIcon";
export default function Inspector({
  part,
  onClear,
  onFocus,
  count,
  onRemove,
  removeCount,
}: {
  count: number;
  onRemove?: () => void;
  removeCount: number;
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
          {onRemove && (
            <button className="remove-button" onClick={onRemove}>
              {removeCount > 1
                ? "Remove with " + (removeCount - 1) + " attached parts"
                : "Remove component"}
            </button>
          )}
          <p className="fine-print">
            Product identity follows supplied specifications. Original
            illustrative models may differ in shape, finish and dimensions.
            Physical clearances remain unverified.
          </p>
        </>
      ) : (
        <>
          <div className="panel-heading">SYSTEM OVERVIEW</div>
          <div className="overview-symbol">◎</div>
          <h2>Your case. Your build.</h2>
          <p>
            Add components using the sidebar. Select installed hardware to
            inspect, focus or remove it.
          </p>
          <div className="overview-stat">
            <strong>{count}</strong>
            <span>installed components</span>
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

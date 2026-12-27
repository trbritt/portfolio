import mark from "../../design/mark.json";

/**
 * The mark: one lattice cell with a green rim and a purple ring offset one unit
 * to the left. Geometry comes from design/mark.json.
 */
export function Mark() {
  return (
    <svg className="cell-mark" viewBox={`0 0 ${mark.grid} ${mark.grid}`} aria-hidden="true">
      <polygon className="ring" points={mark.full.ring} />
      <polygon className="rim" points={mark.full.rim} />
    </svg>
  );
}

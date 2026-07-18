/** Commit → tree → blobs/trees object relationship diagram */
export default function ObjectModelDiagram() {
  return (
    <svg viewBox="0 0 560 280" className="learn-diagram-svg" role="img" aria-label="Git object model: commit points to tree, tree points to blobs and trees">
      {/* Commit */}
      <rect x="210" y="16" width="140" height="44" rx="8" className="diag-node diag-commit" />
      <text x="280" y="36" textAnchor="middle" className="diag-label">commit</text>
      <text x="280" y="50" textAnchor="middle" className="diag-sub">a1b2c3d…</text>

      {/* Arrow commit → tree */}
      <line x1="280" y1="60" x2="280" y2="96" className="diag-edge" markerEnd="url(#om-arrow)" />

      {/* Root tree */}
      <rect x="210" y="100" width="140" height="44" rx="8" className="diag-node diag-tree" />
      <text x="280" y="120" textAnchor="middle" className="diag-label">tree (root)</text>
      <text x="280" y="134" textAnchor="middle" className="diag-sub">f7c8d9e…</text>

      {/* Arrows to children */}
      <line x1="240" y1="144" x2="100" y2="190" className="diag-edge" markerEnd="url(#om-arrow)" />
      <line x1="280" y1="144" x2="280" y2="190" className="diag-edge" markerEnd="url(#om-arrow)" />
      <line x1="320" y1="144" x2="460" y2="190" className="diag-edge" markerEnd="url(#om-arrow)" />

      {/* Blob README */}
      <rect x="30" y="194" width="140" height="44" rx="8" className="diag-node diag-blob" />
      <text x="100" y="214" textAnchor="middle" className="diag-label">blob</text>
      <text x="100" y="228" textAnchor="middle" className="diag-sub">README.md</text>

      {/* Blob index */}
      <rect x="210" y="194" width="140" height="44" rx="8" className="diag-node diag-blob" />
      <text x="280" y="214" textAnchor="middle" className="diag-label">blob</text>
      <text x="280" y="228" textAnchor="middle" className="diag-sub">index.js</text>

      {/* Subtree */}
      <rect x="390" y="194" width="140" height="44" rx="8" className="diag-node diag-tree" />
      <text x="460" y="214" textAnchor="middle" className="diag-label">tree</text>
      <text x="460" y="228" textAnchor="middle" className="diag-sub">src/</text>

      <defs>
        <marker id="om-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="rgba(255,255,255,0.35)" />
        </marker>
      </defs>
    </svg>
  );
}

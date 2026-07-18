/** Branch pointers moving along a commit chain */
export default function BranchPointerDiagram() {
  return (
    <svg viewBox="0 0 560 220" className="learn-diagram-svg" role="img" aria-label="Branches as pointers to commits">
      {/* Commit nodes */}
      <circle cx="100" cy="120" r="18" className="diag-commit-dot" />
      <text x="100" y="124" textAnchor="middle" className="diag-hash">C1</text>

      <line x1="118" y1="120" x2="202" y2="120" className="diag-edge" />

      <circle cx="220" cy="120" r="18" className="diag-commit-dot" />
      <text x="220" y="124" textAnchor="middle" className="diag-hash">C2</text>

      <line x1="238" y1="120" x2="322" y2="120" className="diag-edge" />

      <circle cx="340" cy="120" r="18" className="diag-commit-dot diag-head-dot" />
      <text x="340" y="124" textAnchor="middle" className="diag-hash">C3</text>

      {/* main branch label */}
      <rect x="300" y="40" width="80" height="28" rx="14" className="diag-branch-pill" />
      <text x="340" y="58" textAnchor="middle" className="diag-branch-text">main</text>
      <line x1="340" y1="68" x2="340" y2="100" className="diag-edge" markerEnd="url(#bp-arrow)" />

      {/* feature branch label */}
      <rect x="180" y="40" width="80" height="28" rx="14" className="diag-branch-pill diag-branch-alt" />
      <text x="220" y="58" textAnchor="middle" className="diag-branch-text">feature</text>
      <line x1="220" y1="68" x2="220" y2="100" className="diag-edge" markerEnd="url(#bp-arrow)" />

      {/* HEAD */}
      <text x="340" y="170" textAnchor="middle" className="diag-caption">HEAD → main → C3</text>
      <text x="280" y="198" textAnchor="middle" className="diag-sub">
        A branch is a file containing a commit hash
      </text>

      <defs>
        <marker id="bp-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="rgba(255,255,255,0.35)" />
        </marker>
      </defs>
    </svg>
  );
}

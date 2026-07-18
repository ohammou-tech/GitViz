/** Working directory ↔ staging area ↔ repository diagram */
export default function ThreeAreasDiagram() {
  return (
    <svg viewBox="0 0 560 200" className="learn-diagram-svg" role="img" aria-label="Git three areas: working directory, staging area, and repository">
      {/* Working Directory */}
      <rect x="20" y="40" width="150" height="120" rx="10" className="diag-area diag-working" />
      <text x="95" y="70" textAnchor="middle" className="diag-label">Working Dir</text>
      <text x="95" y="100" textAnchor="middle" className="diag-sub">files on disk</text>
      <text x="95" y="120" textAnchor="middle" className="diag-mono">README.md</text>
      <text x="95" y="138" textAnchor="middle" className="diag-mono">src/app.js</text>

      {/* Arrow add */}
      <line x1="178" y1="100" x2="212" y2="100" className="diag-edge" markerEnd="url(#ta-arrow)" />
      <text x="195" y="88" textAnchor="middle" className="diag-caption">add</text>

      {/* Staging Area */}
      <rect x="220" y="40" width="150" height="120" rx="10" className="diag-area diag-staging" />
      <text x="295" y="70" textAnchor="middle" className="diag-label">Staging / Index</text>
      <text x="295" y="100" textAnchor="middle" className="diag-sub">next commit</text>
      <text x="295" y="120" textAnchor="middle" className="diag-mono">.git/index</text>

      {/* Arrow commit */}
      <line x1="378" y1="100" x2="412" y2="100" className="diag-edge" markerEnd="url(#ta-arrow)" />
      <text x="395" y="88" textAnchor="middle" className="diag-caption">commit</text>

      {/* Repository */}
      <rect x="420" y="40" width="120" height="120" rx="10" className="diag-area diag-repo" />
      <text x="480" y="70" textAnchor="middle" className="diag-label">Repository</text>
      <text x="480" y="100" textAnchor="middle" className="diag-sub">objects DB</text>
      <text x="480" y="120" textAnchor="middle" className="diag-mono">.git/objects</text>

      <defs>
        <marker id="ta-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="rgba(255,255,255,0.35)" />
        </marker>
      </defs>
    </svg>
  );
}

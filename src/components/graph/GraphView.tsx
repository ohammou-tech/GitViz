import { useMemo, useRef, useEffect, useState } from 'react';
import { useGitStore } from '../../store/gitStore';
import { computeLayout } from './layoutEngine';
import type { NodeLayout, EdgeLayout } from './layoutEngine';

const BRANCH_COLORS = [
  '#00d4ff', '#ff6bd6', '#a8ff00', '#ffaa00', '#ff5555',
  '#55ffaa', '#aa88ff', '#ff8844', '#44ddff', '#ffdd44',
];

function getBranchColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) & 0xffffffff;
  return BRANCH_COLORS[Math.abs(hash) % BRANCH_COLORS.length];
}

function EdgePath({ edge }: { edge: EdgeLayout }) {
  const d = useMemo(() => {
    if (edge.points.length < 2) return '';
    const pts = edge.points;
    let path = `M ${pts[0].x} ${pts[0].y}`;
    if (pts.length === 2) {
      path += ` L ${pts[1].x} ${pts[1].y}`;
    } else {
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const midX = (prev.x + curr.x) / 2;
        path += ` C ${midX} ${prev.y}, ${midX} ${curr.y}, ${curr.x} ${curr.y}`;
      }
    }
    return path;
  }, [edge.points]);

  return (
    <g className="graph-edge">
      <path d={d} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" markerEnd="url(#arrowhead)" />
    </g>
  );
}

function CommitNode({ node }: { node: NodeLayout }) {
  const [hovered, setHovered] = useState(false);
  const radius = node.isMerge ? 16 : 13;
  const mainColor = node.isHead
    ? '#00d4ff'
    : node.isMerge
    ? '#ff6bd6'
    : '#8b9dc3';

  return (
    <g
      className="commit-node"
      style={{ transform: `translate(${node.x}px, ${node.y}px)` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Glow for HEAD */}
      {node.isHead && (
        <circle r={radius + 6} fill="none" stroke="#00d4ff" strokeWidth="2" opacity="0.4" className="head-glow" />
      )}
      {/* Merge ring */}
      {node.isMerge && (
        <circle r={radius + 3} fill="none" stroke="#ff6bd6" strokeWidth="1.5" opacity="0.6" />
      )}
      {/* Main circle */}
      <circle r={radius} fill={mainColor} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
      {/* Hash label */}
      <text y={radius + 18} textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize="10" fontFamily="'JetBrains Mono', monospace">
        {node.hash.slice(0, 7)}
      </text>
      {/* Branch labels */}
      {node.branches.map((name, i) => (
        <g key={name} style={{ transform: `translate(0px, ${-radius - 16 - i * 22}px)` }}>
          <rect x={-name.length * 3.5 - 8} y={-9} width={name.length * 7 + 16} height={18} rx={9} fill={getBranchColor(name)} opacity="0.9" />
          <text textAnchor="middle" y={4} fill="#000" fontSize="10" fontWeight="bold" fontFamily="'Inter', sans-serif">
            {name}
          </text>
        </g>
      ))}
      {/* Tag labels */}
      {node.tags.map((name, i) => (
        <g key={name} style={{ transform: `translate(0px, ${-radius - 16 - (node.branches.length + i) * 22}px)` }}>
          <rect x={-name.length * 3.5 - 8} y={-9} width={name.length * 7 + 16} height={18} rx={4} fill="#ffaa00" opacity="0.9" />
          <text textAnchor="middle" y={4} fill="#000" fontSize="10" fontWeight="bold" fontFamily="'Inter', sans-serif">
            🏷 {name}
          </text>
        </g>
      ))}
      {/* Remote branch labels */}
      {node.remoteBranches.map((name, i) => (
        <g key={name} style={{ transform: `translate(0px, ${-radius - 16 - (node.branches.length + node.tags.length + i) * 22}px)` }}>
          <rect x={-name.length * 3 - 8} y={-9} width={name.length * 6 + 16} height={18} rx={9} fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
          <text textAnchor="middle" y={4} fill="rgba(255,255,255,0.7)" fontSize="9" fontFamily="'Inter', sans-serif">
            {name}
          </text>
        </g>
      ))}
      {/* HEAD indicator */}
      {node.isHead && (
        <g style={{ transform: `translate(${radius + 8}px, 0px)` }}>
          <rect x={0} y={-9} width={38} height={18} rx={4} fill="#00d4ff" />
          <text x={19} y={4} textAnchor="middle" fill="#000" fontSize="10" fontWeight="bold" fontFamily="'Inter', sans-serif">
            HEAD
          </text>
        </g>
      )}
      {/* Hover tooltip */}
      {hovered && (
        <g style={{ transform: `translate(0px, ${radius + 34}px)` }}>
          <rect x={-80} y={-8} width={160} height={24} rx={6} fill="rgba(0,0,0,0.85)" stroke="rgba(255,255,255,0.2)" />
          <text textAnchor="middle" y={8} fill="#fff" fontSize="11" fontFamily="'Inter', sans-serif">
            {node.message.length > 22 ? node.message.slice(0, 22) + '…' : node.message}
          </text>
        </g>
      )}
    </g>
  );
}

export default function GraphView() {
  const gitState = useGitStore(s => s.state);
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const layout = useMemo(() => computeLayout(gitState), [gitState]);

  // Auto-scroll to rightmost (newest) commit
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollLeft = containerRef.current.scrollWidth;
    }
  }, [layout]);

  if (layout.nodes.length === 0) {
    return (
      <div className="graph-empty">
        <div className="graph-empty-icon">⎇</div>
        <p>No commits yet</p>
        <p className="graph-empty-hint">Type <code>git init</code> then <code>git commit -m "first"</code></p>
      </div>
    );
  }

  return (
    <div className="graph-container" ref={containerRef}>
      <svg
        ref={svgRef}
        width={Math.max(layout.width, 400)}
        height={Math.max(layout.height, 200)}
        className="graph-svg"
      >
        <defs>
          <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="rgba(255,255,255,0.3)" />
          </marker>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {layout.edges.map((edge, i) => (
          <EdgePath key={`${edge.from}-${edge.to}-${i}`} edge={edge} />
        ))}
        {layout.nodes.map(node => (
          <CommitNode key={node.hash} node={node} />
        ))}
      </svg>
    </div>
  );
}

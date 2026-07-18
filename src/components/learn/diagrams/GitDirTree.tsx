/** .git directory structure tree diagram */
export default function GitDirTreeDiagram() {
  const rows = [
    { indent: 0, name: '.git/', note: 'the repository' },
    { indent: 1, name: 'objects/', note: 'blobs, trees, commits' },
    { indent: 2, name: 'a1/', note: 'first 2 hex chars' },
    { indent: 3, name: 'b2c3d4…', note: 'object content' },
    { indent: 1, name: 'refs/', note: '' },
    { indent: 2, name: 'heads/', note: 'branch pointers' },
    { indent: 3, name: 'main', note: 'commit hash' },
    { indent: 2, name: 'tags/', note: 'tag pointers' },
    { indent: 1, name: 'HEAD', note: 'current branch ref' },
    { indent: 1, name: 'index', note: 'staging area' },
  ];

  const rowH = 22;
  const startY = 28;
  const height = startY + rows.length * rowH + 16;

  return (
    <svg viewBox={`0 0 560 ${height}`} className="learn-diagram-svg" role="img" aria-label=".git directory structure">
      <rect x="12" y="8" width="536" height={height - 16} rx="10" className="diag-area diag-repo" />
      {rows.map((row, i) => {
        const y = startY + i * rowH;
        const x = 36 + row.indent * 28;
        return (
          <g key={`${row.name}-${i}`}>
            <text x={x} y={y} className="diag-mono diag-tree-name">{row.name}</text>
            {row.note && (
              <text x={x + row.name.length * 8.5 + 16} y={y} className="diag-sub">
                — {row.note}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

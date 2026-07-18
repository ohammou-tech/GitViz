
import { useGitStore } from '../../store/gitStore';

export default function WorkingDirectory() {
  const gitState = useGitStore(s => s.state);

  if (!gitState.initialized) return null;


  const staged = Object.keys(gitState.stagingArea);
  const working = Object.keys(gitState.workingDirectory).filter(f => !staged.includes(f));

  return (
    <div className="sidebar-panel">
      <h3 className="sidebar-title">Working Directory</h3>
      <div className="file-section">
        <div className="file-section-label staged-label">Staged ({staged.length})</div>
        {staged.map(f => (
          <div key={f} className="file-pill staged">{f}</div>
        ))}
        {staged.length === 0 && <div className="file-empty">No staged files</div>}
      </div>
      <div className="file-section">
        <div className="file-section-label working-label">Working ({working.length})</div>
        {working.map(f => (
          <div key={f} className="file-pill modified">{f}</div>
        ))}
        {working.length === 0 && <div className="file-empty">Clean</div>}
      </div>
    </div>
  );
}

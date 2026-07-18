import { Link } from 'react-router-dom';
import GraphView from './components/graph/GraphView';
import Terminal from './components/terminal/Terminal';
import WorkingDirectory from './components/sidebar/WorkingDirectory';
import { useGitStore } from './store/gitStore';

export default function App() {
  const resetRepo = useGitStore(s => s.resetRepo);

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-logo">
          <span className="logo-icon">⎇</span>
          <h1>GitViz</h1>
          <span className="logo-sub">Interactive Git Visualizer</span>
        </div>
        <div className="app-actions">
          <Link to="/learn" className="btn-learn">Learn</Link>
          <button className="btn-reset" onClick={resetRepo} title="Reset repository">
            ↻ Reset
          </button>
        </div>
      </header>
      <main className="app-main">
        <section className="panel-graph">
          <div className="panel-label">Commit Graph</div>
          <GraphView />
        </section>
        <section className="panel-right">
          <div className="panel-terminal">
            <Terminal />
          </div>
          <div className="panel-sidebar">
            <WorkingDirectory />
          </div>
        </section>
      </main>
    </div>
  );
}

import { Link } from 'react-router-dom';
import Head from '../components/learn/Head';
import '../learn.css';

const COMMAND_GROUPS = [
  { cat: 'Setup', cmds: [{ slug: 'git-init', label: 'git init' }, { slug: 'git-clone', label: 'git clone' }] },
  { cat: 'Snapshotting', cmds: [{ slug: 'git-add', label: 'git add' }, { slug: 'git-commit', label: 'git commit' }, { slug: 'git-commit-amend', label: 'git commit --amend' }, { slug: 'git-status', label: 'git status' }, { slug: 'git-diff', label: 'git diff' }, { slug: 'git-stash', label: 'git stash' }] },
  { cat: 'Branching & Merging', cmds: [{ slug: 'git-branch', label: 'git branch' }, { slug: 'git-checkout', label: 'git checkout' }, { slug: 'git-switch', label: 'git switch' }, { slug: 'git-merge', label: 'git merge' }, { slug: 'git-rebase', label: 'git rebase' }, { slug: 'git-tag', label: 'git tag' }] },
  { cat: 'Inspection', cmds: [{ slug: 'git-log', label: 'git log' }, { slug: 'git-show', label: 'git show' }, { slug: 'git-reflog', label: 'git reflog' }] },
  { cat: 'Sharing', cmds: [{ slug: 'git-remote', label: 'git remote' }, { slug: 'git-fetch', label: 'git fetch' }, { slug: 'git-pull', label: 'git pull' }, { slug: 'git-push', label: 'git push' }] },
  { cat: 'Undoing', cmds: [{ slug: 'git-reset', label: 'git reset' }, { slug: 'git-revert', label: 'git revert' }, { slug: 'git-cherry-pick', label: 'git cherry-pick' }] },
];

export default function LearnLanding() {
  return (
    <>
      <Head
        title="Learn Git From First Principles — GitViz"
        description="A structured, professor-style curriculum teaching Git internals, the object model, and every command from the ground up."
        canonical="https://gitviz.dev/learn"
        jsonLd={{ '@context': 'https://schema.org', '@type': 'Course', name: 'Learn Git From First Principles', description: 'A structured curriculum teaching Git internals and commands.', provider: { '@type': 'Organization', name: 'GitViz' } }}
      />
      <div className="learn-page">
        <header className="learn-header">
          <div className="learn-header-inner">
            <Link to="/" className="learn-logo">
              <span className="logo-icon">⎇</span>
              <span className="logo-text">GitViz</span>
            </Link>
            <nav className="learn-nav">
              <Link to="/learn" className="learn-nav-link active">Learn</Link>
              <Link to="/" className="learn-nav-link">Visualizer</Link>
            </nav>
          </div>
        </header>
        <main className="learn-main">
          <section className="learn-hero">
            <h1>Learn Git From First Principles</h1>
            <p className="learn-hero-sub">
              Not a cheat sheet. Not a tutorial. A structured curriculum that teaches you how Git
              actually works — from content-addressable storage to the commands you use every day.
            </p>
          </section>

          <section className="learn-pillars">
            <Link to="/learn/gits-story" className="pillar-card">
              <div className="pillar-icon">📜</div>
              <h2>Git's Story</h2>
              <p>Why Linus Torvalds built Git in 2005, the BitKeeper fallout, and how its design philosophy shaped everything.</p>
            </Link>
            <Link to="/learn/internals" className="pillar-card">
              <div className="pillar-icon">🔬</div>
              <h2>How Git Actually Works</h2>
              <p>The object database, blobs, trees, commits, the .git directory, what branches and HEAD really are.</p>
            </Link>
            <Link to="/learn/git-init" className="pillar-card">
              <div className="pillar-icon">⌨️</div>
              <h2>Command Reference</h2>
              <p>Every command explained: what it does in plain English, what happens in .git, and try it live.</p>
            </Link>
          </section>

          <section className="learn-commands-grid">
            <h2>Command Reference</h2>
            {COMMAND_GROUPS.map(g => (
              <div key={g.cat} className="cmd-group">
                <h3>{g.cat}</h3>
                <div className="cmd-cards">
                  {g.cmds.map(c => (
                    <Link key={c.slug} to={`/learn/${c.slug}`} className="cmd-card">
                      <code>{c.label}</code>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </section>
        </main>
      </div>
    </>
  );
}

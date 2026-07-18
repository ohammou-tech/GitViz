import { Link, useParams, Navigate } from 'react-router-dom';
import Head from '../components/learn/Head';
import { getCommand, getAdjacentCommands } from '../data/commands';
import { CATEGORIES } from '../data/learnTypes';
import '../learn.css';

export default function CommandPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const entry = getCommand(slug);

  if (!entry) {
    return <Navigate to="/learn" replace />;
  }

  const { prev, next } = getAdjacentCommands(slug);
  const category = CATEGORIES.find(c => c.id === entry.category);

  return (
    <>
      <Head
        title={`${entry.title} | GitViz`}
        description={entry.metaDescription}
        canonical={`https://gitviz.dev/learn/${entry.slug}`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: entry.title,
          description: entry.metaDescription,
          author: { '@type': 'Organization', name: 'GitViz' },
        }}
      />
      <div className="learn-page">
        <header className="learn-header">
          <div className="learn-header-inner">
            <Link to="/" className="learn-logo">
              <span className="logo-icon">⎇</span>
              <span className="logo-text">GitViz</span>
            </Link>
            <nav className="learn-nav">
              <Link to="/learn" className="learn-nav-link">Learn</Link>
              <Link to="/" className="learn-nav-link">Visualizer</Link>
            </nav>
          </div>
        </header>

        <main className="learn-main learn-prose">
          <nav className="learn-breadcrumb" aria-label="Breadcrumb">
            <Link to="/learn">Learn</Link> <span>/</span>
            {category && <><span>{category.label}</span> <span>/</span></>}
            <span>{entry.command}</span>
          </nav>

          <article>
            <p className="cmd-category">{category?.icon} {category?.label}</p>
            <h1><code>{entry.command}</code></h1>
            <p className="learn-lede">{entry.definition}</p>

            <h2 id="synopsis">Synopsis</h2>
            <pre className="learn-code">{entry.synopsis}</pre>

            <h2 id="internals">What Happens in .git</h2>
            <ul>
              {entry.internals.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <h2 id="mistakes">Common Mistakes</h2>
            <ul>
              {entry.commonMistakes.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <h2 id="try-it">Try It Live</h2>
            <p>Open the visualizer and run these commands to see the graph update:</p>
            <pre className="learn-code">{entry.tryItCommands.join('\n')}</pre>
            <p>
              <Link to="/" className="learn-cta">Open Visualizer →</Link>
            </p>

            {entry.related.length > 0 && (
              <>
                <h2 id="related">Related Commands</h2>
                <div className="cmd-related">
                  {entry.related.map(rel => (
                    <Link key={rel} to={`/learn/${rel}`} className="cmd-card">
                      <code>{rel.replace(/^git-/, 'git ').replace(/-/g, ' ')}</code>
                    </Link>
                  ))}
                </div>
              </>
            )}

            <div className="learn-nav-footer">
              {prev ? (
                <Link to={`/learn/${prev.slug}`} className="learn-nav-prev">← {prev.command}</Link>
              ) : (
                <Link to="/learn/internals" className="learn-nav-prev">← Internals</Link>
              )}
              {next ? (
                <Link to={`/learn/${next.slug}`} className="learn-nav-next">{next.command} →</Link>
              ) : (
                <Link to="/learn" className="learn-nav-next">Learn Home →</Link>
              )}
            </div>
          </article>
        </main>
      </div>
    </>
  );
}

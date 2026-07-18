import { Link } from 'react-router-dom';
import Head from '../components/learn/Head';
import '../learn.css';

export default function GitStory() {
  return (
    <>
      <Head
        title="The Story of Git — Why Linus Torvalds Built It | GitViz"
        description="The history of Git: the BitKeeper crisis of 2005, why CVS and SVN failed at scale, and how Torvalds' design decisions created the most widely used version control system."
        canonical="https://gitviz.dev/learn/gits-story"
        jsonLd={{ '@context': 'https://schema.org', '@type': 'TechArticle', headline: 'The Story of Git', author: { '@type': 'Organization', name: 'GitViz' }, datePublished: '2025-01-01' }}
      />
      <div className="learn-page">
        <header className="learn-header">
          <div className="learn-header-inner">
            <Link to="/" className="learn-logo"><span className="logo-icon">⎇</span><span className="logo-text">GitViz</span></Link>
            <nav className="learn-nav">
              <Link to="/learn" className="learn-nav-link">Learn</Link>
              <Link to="/" className="learn-nav-link">Visualizer</Link>
            </nav>
          </div>
        </header>
        <main className="learn-main learn-prose">
          <nav className="learn-breadcrumb" aria-label="Breadcrumb">
            <Link to="/learn">Learn</Link> <span>/</span> <span>Git's Story</span>
          </nav>
          <article>
            <h1>The Story of Git</h1>
            <p className="learn-lede">
              Git wasn't born from a desire to build a better version control system. It was born from a crisis — and the stubbornness of one programmer who decided that if no existing tool met his standards, he'd write one in two weeks. He nearly did.
            </p>

            <h2>The World Before Git</h2>
            <p>
              By 2005, software teams had been using version control for decades, but the dominant systems — CVS (1990) and its successor Subversion (2000) — shared a fundamental architectural assumption: <strong>a single, central server owns the canonical history</strong>. Every developer checked out a working copy from that server, made changes, and committed them back. If the server went down, nobody could commit. If the network was slow, every operation crawled. If two people edited the same file, one of them lost.
            </p>
            <p>
              This <em>centralized model</em> made sense when networks were reliable and teams were small. But the Linux kernel — by 2005, one of the largest collaborative software projects in history, with thousands of contributors across every timezone — had long since outgrown it. CVS couldn't handle the volume. Subversion was too slow for a project that received dozens of patches per hour.
            </p>

            <h2>The BitKeeper Arrangement</h2>
            <p>
              Starting in 2002, the Linux kernel team used BitKeeper, a proprietary distributed version control system created by Larry McVoy. BitKeeper was technically excellent: it understood that developers need full local copies of the repository, that branching and merging are the primary workflow (not an exception), and that performance matters more than anything when your repository has millions of objects.
            </p>
            <p>
              McVoy offered BitKeeper to the kernel team free of charge, under a controversial license that prohibited reverse-engineering. For three years, this arrangement held. Then, in April 2005, Andrew Tridgell — the creator of Samba — wrote a client that interacted with BitKeeper's protocol. McVoy considered this a license violation and revoked the kernel team's free access.
            </p>
            <p>
              In a single day, the largest open-source project in the world lost its version control system.
            </p>

            <h2>Torvalds' Design Decisions</h2>
            <p>
              Linus Torvalds looked at every existing open-source alternative — Monotone, GNU Arch, Darcs, Mercurial (which was started the same month) — and found them all too slow. His requirements were precise and non-negotiable:
            </p>
            <ul>
              <li><strong>Speed.</strong> Patching operations that took 30 seconds in other systems needed to take under a second.</li>
              <li><strong>Distributed.</strong> Every clone is a full repository. No central server required.</li>
              <li><strong>Data integrity.</strong> Every object is identified by the SHA-1 hash of its content. Corruption is detectable.</li>
              <li><strong>Support for non-linear development.</strong> Thousands of parallel branches, merged frequently.</li>
            </ul>
            <p>
              On April 3, 2005, Torvalds started writing Git. By April 7, it was self-hosting — Git was managing its own source code. By April 29, it could handle the performance benchmarks he'd set: applying 6.7 patches per second, versus Monotone's one patch every 45 seconds. By June 16, the Linux kernel 2.6.12 release was managed entirely with Git.
            </p>

            <h2>Snapshots, Not Diffs</h2>
            <p>
              The most consequential design decision — the one that distinguishes Git from nearly every version control system that came before it — is that <strong>Git stores snapshots, not diffs</strong>.
            </p>
            <p>
              In CVS and Subversion, a commit records "what changed" — a delta, a diff, a patch. The repository stores the initial version of each file and then a chain of changes applied on top. To reconstruct any given version, the system replays the diffs from the beginning. This is space-efficient but computationally expensive, and it makes branching and merging inherently difficult because you're operating on sequences of changes rather than states.
            </p>
            <p>
              Git takes the opposite approach. Every commit is a complete snapshot of every file in the project at that moment. If a file hasn't changed, Git doesn't store a new copy — it stores a pointer to the previous identical blob (since blobs are content-addressed by their SHA-1 hash, identical content always produces the same hash). This means:
            </p>
            <ul>
              <li>Checking out any commit is a constant-time operation — no diff replay needed.</li>
              <li>Comparing two commits means comparing two snapshots, not computing cumulative deltas.</li>
              <li>Branching is free (it's just a new pointer), and merging compares trees directly.</li>
            </ul>

            <h2>Content-Addressable Storage</h2>
            <p>
              Git's object database is a <strong>content-addressable filesystem</strong>. Every object — blob, tree, commit, or tag — is stored under a key that is the SHA-1 hash (now optionally SHA-256) of its content. This has profound implications:
            </p>
            <ul>
              <li><strong>Deduplication is automatic.</strong> Two files with identical content, regardless of their name or path, produce the same blob hash and are stored once.</li>
              <li><strong>Integrity is guaranteed.</strong> If any byte in any object is corrupted, its hash won't match, and Git will detect it.</li>
              <li><strong>History is immutable.</strong> A commit's hash depends on its tree, its parent commit hashes, its message, and its timestamp. Changing any of these changes the hash, which changes every descendant commit's hash. You can't secretly rewrite history.</li>
            </ul>
            <p>
              This is the foundation that everything else — branches, merges, rebases, the reflog — builds upon. Before you learn any commands, you need to understand this model. That's what the <Link to="/learn/internals">internals chapter</Link> covers next.
            </p>

            <h2>Impact</h2>
            <p>
              Git's adoption was initially driven by the Linux kernel, but its design proved universally applicable. GitHub (2008) made Git the default for open-source collaboration. By 2023, over 97% of developers used Git as their primary version control system (Stack Overflow Developer Survey). Its influence extends beyond code: Git's content-addressable storage model inspired systems like IPFS, Nix, and Docker's layer system.
            </p>
            <p>
              What started as one programmer's two-week sprint to solve an immediate problem became the infrastructure that modern software development runs on. Understanding <em>why</em> Git was designed this way — not just <em>how</em> to use it — is the first step toward mastering it.
            </p>

            <div className="learn-nav-footer">
              <Link to="/learn" className="learn-nav-prev">← Learn Home</Link>
              <Link to="/learn/internals" className="learn-nav-next">How Git Actually Works →</Link>
            </div>
          </article>
        </main>
      </div>
    </>
  );
}

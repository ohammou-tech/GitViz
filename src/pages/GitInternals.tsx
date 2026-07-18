import { Link } from 'react-router-dom';
import Head from '../components/learn/Head';
import ObjectModelDiagram from '../components/learn/diagrams/ObjectModel';
import ThreeAreasDiagram from '../components/learn/diagrams/ThreeAreas';
import BranchPointerDiagram from '../components/learn/diagrams/BranchPointer';
import GitDirTreeDiagram from '../components/learn/diagrams/GitDirTree';
import '../learn.css';

export default function GitInternals() {
  return (
    <>
      <Head
        title="How Git Actually Works — Object Model, .git Directory, Branches | GitViz"
        description="Understand Git's internals: the object database (blobs, trees, commits, tags), content-addressable storage, the .git directory structure, what branches and HEAD really are, and the staging area."
        canonical="https://gitviz.dev/learn/internals"
        jsonLd={{ '@context': 'https://schema.org', '@type': 'TechArticle', headline: 'How Git Actually Works — Internals', author: { '@type': 'Organization', name: 'GitViz' }, datePublished: '2025-01-01' }}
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
            <Link to="/learn">Learn</Link> <span>/</span> <span>Internals</span>
          </nav>
          <article>
            <h1>How Git Actually Works</h1>
            <p className="learn-lede">
              Before you learn any Git commands, you need to understand the data model they operate on.
              Git is, at its core, a content-addressable filesystem with a version control user interface bolted on top.
              Every command you'll ever run manipulates one of four object types, a handful of reference files, or the index. That's it.
            </p>

            <h2 id="object-database">The Object Database</h2>
            <p>
              Git stores everything in an <strong>object database</strong> — a directory (<code>.git/objects/</code>) full of files, each named by the SHA-1 hash of its content. There are exactly four types of objects:
            </p>

            <h3 id="blobs">Blobs</h3>
            <p>
              A <strong>blob</strong> (binary large object) stores the content of a single file — just the raw bytes, with no filename or metadata attached. Two files with identical content, even in different directories with different names, produce the same blob hash and are stored exactly once.
            </p>
            <p>
              When Git hashes a blob, it prepends a header: <code>blob {'<size>'}\\0</code> followed by the content, then computes SHA-1 over the whole thing. The resulting 40-character hex string is the blob's address in the object database.
            </p>

            <h3 id="trees">Trees</h3>
            <p>
              A <strong>tree</strong> object represents a directory. It contains a list of entries, each with a file mode, a name, and a pointer (SHA-1 hash) to either a blob (for files) or another tree (for subdirectories). This is how Git reconstructs your project's directory structure from a flat object database.
            </p>
            <p>
              A tree object might look like this internally:
            </p>
            <pre className="learn-code">{`100644 blob a1b2c3d   README.md
100644 blob e4f5a6b   index.js
040000 tree f7c8d9e   src/`}</pre>

            <h3 id="commits">Commits</h3>
            <p>
              A <strong>commit</strong> object is surprisingly simple. It contains:
            </p>
            <ul>
              <li>A pointer to a single <strong>tree</strong> object (the snapshot of the entire project at this point)</li>
              <li>Zero or more <strong>parent commit hashes</strong> (zero for the initial commit, one for normal commits, two or more for merges)</li>
              <li>Author and committer information (name, email, timestamp)</li>
              <li>The commit message</li>
            </ul>
            <p>
              The critical insight: <strong>a commit is not a diff</strong>. It's a pointer to a complete snapshot (tree). Git computes diffs on-the-fly when you ask for them by comparing two trees. The commit itself just says "at this moment, the project looked like <em>this</em> tree, and it came after <em>these</em> parents."
            </p>

            <h3 id="tags">Tags</h3>
            <p>
              An <strong>annotated tag</strong> object points to a commit (or any other object), adds a tagger name, date, and message. Lightweight tags (the kind created by <code>git tag v1.0</code>) are just references — they don't create an object.
            </p>

            <figure className="learn-diagram">
              <ObjectModelDiagram />
              <figcaption>Object relationships: a commit points to a tree, which points to blobs (files) and other trees (subdirectories). Each object is addressed by the SHA-1 hash of its content.</figcaption>
            </figure>

            <h2 id="what-a-commit-really-is">What a Commit Really Is</h2>
            <p>
              Let's walk through what happens when you make a commit with two files — <code>README.md</code> and <code>src/app.js</code>:
            </p>
            <ol>
              <li>Git creates a <strong>blob</strong> for each file's content (or reuses existing blobs if the content matches).</li>
              <li>Git creates a <strong>tree</strong> for the <code>src/</code> directory, pointing to the <code>app.js</code> blob.</li>
              <li>Git creates a <strong>root tree</strong> pointing to the <code>README.md</code> blob and the <code>src/</code> tree.</li>
              <li>Git creates a <strong>commit</strong> pointing to the root tree, listing the parent commit hash(es), and embedding your message and timestamp.</li>
            </ol>
            <p>
              The result is a directed acyclic graph (DAG): commits point to parent commits, each commit points to a tree, and trees point to blobs and other trees. No cycles are possible because each object's hash depends on its content, and you can't create content that references its own hash.
            </p>

            <h2 id="git-directory">The .git Directory</h2>
            <p>
              When you run <code>git init</code>, Git creates a <code>.git/</code> directory. This <em>is</em> the repository — everything Git needs is in here. Your working directory is just a checkout of one version.
            </p>
            <figure className="learn-diagram">
              <GitDirTreeDiagram />
              <figcaption>The .git directory structure: objects/ stores all blobs, trees, and commits. refs/ stores branch and tag pointers. HEAD tells Git which branch you're on.</figcaption>
            </figure>

            <h3>Key Entries</h3>
            <ul>
              <li><code>objects/</code> — The object database. Objects are stored in subdirectories named by the first two hex characters of their hash (e.g., <code>objects/a1/b2c3d...</code>).</li>
              <li><code>refs/heads/</code> — Branch pointers. Each file is named after a branch and contains a single commit hash.</li>
              <li><code>refs/tags/</code> — Tag pointers.</li>
              <li><code>HEAD</code> — A file that tells Git what you currently have checked out.</li>
              <li><code>index</code> — The staging area (binary format).</li>
            </ul>

            <h2 id="what-a-branch-is">What a Branch Actually Is</h2>
            <p>
              A branch is not a copy of your code. A branch is not a container for commits. <strong>A branch is a 41-byte text file</strong> that contains a commit hash and a newline character. That's it.
            </p>
            <pre className="learn-code">{`$ cat .git/refs/heads/main
a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0`}</pre>
            <p>
              When you "create a branch," Git creates a new file. When you "delete a branch," Git deletes a file. When you commit, Git updates the file to point to the new commit. Branches are effectively free — there's no copying, no overhead, no performance cost.
            </p>
            <figure className="learn-diagram">
              <BranchPointerDiagram />
              <figcaption>A branch is a pointer (a file containing a commit hash) that moves forward with each new commit. Creating a branch just creates a new pointer to the current commit.</figcaption>
            </figure>

            <h2 id="what-head-is">What HEAD Really Is</h2>
            <p>
              HEAD is a <strong>pointer to a pointer</strong>. Normally, HEAD contains a symbolic reference to a branch:
            </p>
            <pre className="learn-code">{`$ cat .git/HEAD
ref: refs/heads/main`}</pre>
            <p>
              This means "I'm on the <code>main</code> branch." Git follows the chain: HEAD → <code>refs/heads/main</code> → commit hash → commit object → tree → blobs.
            </p>
            <p>
              When you checkout a specific commit (not a branch), HEAD enters <strong>detached HEAD state</strong> — it contains a raw commit hash instead of a branch reference. Commits made in this state aren't on any branch and can be lost if you switch away without creating a branch to point to them.
            </p>

            <h2 id="staging-area">The Staging Area (Index)</h2>
            <p>
              Between your working directory and the repository sits the <strong>staging area</strong> (also called the <strong>index</strong>). It's a binary file at <code>.git/index</code> that represents the <em>next commit you're about to make</em>.
            </p>
            <figure className="learn-diagram">
              <ThreeAreasDiagram />
              <figcaption>Git's three areas: the working directory (your files on disk), the staging area / index (the next commit being assembled), and the repository (the object database of committed snapshots).</figcaption>
            </figure>
            <p>
              Why does this intermediate layer exist? Because it lets you <strong>craft commits deliberately</strong>. You can modify ten files but stage only three for the next commit. You can stage part of a file. The staging area is where you compose the exact snapshot you want to record, separate from the messy state of your working directory.
            </p>
            <p>
              When you run <code>git add file.txt</code>, Git hashes the file's content, stores it as a blob in the object database, and updates the index to point to that blob. When you run <code>git commit</code>, Git creates a tree from the index and a commit pointing to that tree. The working directory is never directly committed — only the index is.
            </p>

            <p>
              With this mental model — four object types, reference files, HEAD, and the index — you now have the vocabulary to understand what every Git command actually does. That's what the <Link to="/learn/git-init">command reference</Link> covers.
            </p>

            <div className="learn-nav-footer">
              <Link to="/learn/gits-story" className="learn-nav-prev">← Git's Story</Link>
              <Link to="/learn/git-init" className="learn-nav-next">Command Reference: git init →</Link>
            </div>
          </article>
        </main>
      </div>
    </>
  );
}

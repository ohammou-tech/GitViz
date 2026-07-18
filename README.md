# GitViz

Interactive Git visualizer and first-principles learning platform. Type real Git commands in a browser terminal and watch a live commit graph update — then dig into how Git actually works under the hood.

## Features

### Interactive Visualizer (`/`)

- **Live commit graph** — every commit, branch, and HEAD position rendered as an animated DAG
- **In-browser terminal** — run Git commands and see output the way you would in a real shell
- **Working directory panel** — track staged vs unstaged files as you `add`, `commit`, and reset
- **Instant reset** — wipe the sandbox repo and start fresh anytime

### Learn Curriculum (`/learn`)

A structured path from “why Git exists” to every everyday command:

| Section | What you get |
|---|---|
| **Git's Story** | Why Torvalds built Git in 2005, BitKeeper, snapshots vs diffs |
| **How Git Actually Works** | Object model (blobs, trees, commits, tags), `.git` layout, branches, HEAD, staging area — with diagrams |
| **Command Reference** | Per-command pages: plain-English definition, what happens in `.git`, synopsis, common mistakes, and “try it live” examples |

### Supported Commands

Setup · `init` · `clone`  
Snapshotting · `add` · `commit` · `commit --amend` · `status` · `diff` · `stash`  
Branching · `branch` · `checkout` · `switch` · `merge` · `rebase` · `tag`  
Inspection · `log` · `show` · `reflog`  
Sharing · `remote` · `fetch` · `pull` · `push`  
Undoing · `reset` · `revert` · `cherry-pick`

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) for the visualizer, or [http://localhost:5173/learn](http://localhost:5173/learn) for the curriculum.

```bash
npm run build    # production build
npm run preview  # preview the build locally
npm run lint     # oxlint
```

## Tech stack

- **React 19** + **TypeScript** + **Vite**
- **React Router** — visualizer and learn routes
- **Zustand** — Git sandbox state
- **dagre** — commit graph layout

## Project layout

```
src/
  engine/          # Git command simulation (parser + command handlers)
  store/           # Zustand repo state
  components/
    graph/         # Commit graph view + layout
    terminal/      # Interactive terminal
    sidebar/       # Working directory / staging UI
    learn/         # SEO head helper + internals diagrams
  pages/           # Learn landing, story, internals, command pages
  data/            # Command reference content
```

## License

Private — not published as an open-source package.

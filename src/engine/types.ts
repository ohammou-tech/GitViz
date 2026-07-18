// ─── Git Engine Types ────────────────────────────────────────────────────────
// Pure data types for the in-memory Git simulation. No UI dependencies.

/** A simulated file in the working directory or staging area */
export interface FileEntry {
  name: string;
  content: string;
}

/** Status of a file relative to different areas */
export type FileStatus = 'untracked' | 'modified' | 'staged' | 'committed' | 'deleted';

/** A single commit in the DAG */
export interface Commit {
  hash: string;
  message: string;
  parentHashes: string[];
  timestamp: number;
  /** Snapshot of files at this commit */
  tree: Record<string, string>;
}

/** A branch reference — just a name pointing to a commit hash */
export interface Branch {
  name: string;
  commitHash: string;
}

/** A tag reference — a name pointing to a commit hash */
export interface Tag {
  name: string;
  commitHash: string;
}

/** HEAD can point to a branch (attached) or directly to a commit (detached) */
export interface HeadState {
  type: 'branch' | 'detached';
  /** Branch name (if attached) or commit hash (if detached) */
  ref: string;
}

/** Remote-tracking branch */
export interface RemoteBranch {
  name: string;        // e.g. "origin/main"
  commitHash: string;
}

/** Simulated remote repository state */
export interface RemoteState {
  name: string;        // e.g. "origin"
  url: string;         // fake URL
  commits: Record<string, Commit>;
  branches: Branch[];
}

/** A reflog entry — records HEAD movements */
export interface ReflogEntry {
  hash: string;
  previousHash: string;
  action: string;
  message: string;
  timestamp: number;
}

/** Full state of the simulated Git repository */
export interface GitState {
  initialized: boolean;
  commits: Record<string, Commit>;
  branches: Branch[];
  tags: Tag[];
  head: HeadState;
  /** Files in the working directory (name → content) */
  workingDirectory: Record<string, string>;
  /** Files in the staging area (name → content) */
  stagingArea: Record<string, string>;
  /** Remote state (null if no remote configured) */
  remote: RemoteState | null;
  /** Remote-tracking branches */
  remoteBranches: RemoteBranch[];
  /** Reflog entries */
  reflog: ReflogEntry[];
}

/** Result of executing a git command */
export interface CommandResult {
  output: string;
  success: boolean;
  newState: GitState;
}

/** A line of terminal output with optional styling */
export interface OutputLine {
  id: string;
  text: string;
  type: 'input' | 'output' | 'error' | 'success' | 'info';
  timestamp: number;
}

/** Creates a fresh, uninitialized GitState */
export function createEmptyState(): GitState {
  return {
    initialized: false,
    commits: {},
    branches: [],
    tags: [],
    head: { type: 'branch', ref: 'main' },
    workingDirectory: {},
    stagingArea: {},
    remote: null,
    remoteBranches: [],
    reflog: [],
  };
}

/** Creates a fresh, initialized GitState (post git-init) */
export function createInitializedState(): GitState {
  return {
    ...createEmptyState(),
    initialized: true,
    branches: [{ name: 'main', commitHash: '' }],
  };
}

// ─── Git Engine Utilities ────────────────────────────────────────────────────
// Helper functions for the Git simulation. Pure functions, no side effects.

import type { GitState, Commit } from './types';

/** Counter for deterministic hash generation */
let hashCounter = 0;

/** Reset hash counter (useful for testing) */
export function resetHashCounter(): void {
  hashCounter = 0;
}

/** Generate a short 7-char hex hash (deterministic for reproducibility) */
export function generateHash(): string {
  hashCounter++;
  const base = Date.now().toString(16) + hashCounter.toString(16);
  // Simple hash: take last 7 chars of a mixed hex string
  let hash = '';
  for (let i = 0; i < base.length; i++) {
    hash += ((base.charCodeAt(i) * 31 + hashCounter * 7) % 16).toString(16);
  }
  return hash.slice(0, 7).padStart(7, '0');
}

/** Resolve a ref string to a commit hash.
 *  Supports: branch names, tag names, commit hashes, HEAD, HEAD~N, HEAD^N
 */
export function resolveRef(state: GitState, ref: string): string | null {
  if (!state.initialized) return null;

  // HEAD
  if (ref === 'HEAD') {
    if (state.head.type === 'branch') {
      const branch = state.branches.find(b => b.name === state.head.ref);
      return branch?.commitHash || null;
    }
    return state.head.ref;
  }

  // HEAD~N or HEAD^N
  const headTildeMatch = ref.match(/^HEAD[~^](\d+)$/);
  if (headTildeMatch) {
    const n = parseInt(headTildeMatch[1], 10);
    let currentHash = resolveRef(state, 'HEAD');
    for (let i = 0; i < n; i++) {
      if (!currentHash) return null;
      const commit = state.commits[currentHash];
      if (!commit || commit.parentHashes.length === 0) return null;
      currentHash = commit.parentHashes[0]; // follow first parent
    }
    return currentHash;
  }

  // <ref>~N or <ref>^N
  const refTildeMatch = ref.match(/^(.+)[~^](\d+)$/);
  if (refTildeMatch) {
    const baseRef = refTildeMatch[1];
    const n = parseInt(refTildeMatch[2], 10);
    let currentHash = resolveRef(state, baseRef);
    for (let i = 0; i < n; i++) {
      if (!currentHash) return null;
      const commit = state.commits[currentHash];
      if (!commit || commit.parentHashes.length === 0) return null;
      currentHash = commit.parentHashes[0];
    }
    return currentHash;
  }

  // Branch name
  const branch = state.branches.find(b => b.name === ref);
  if (branch && branch.commitHash) return branch.commitHash;

  // Remote branch name
  const remoteBranch = state.remoteBranches.find(rb => rb.name === ref);
  if (remoteBranch) return remoteBranch.commitHash;

  // Tag name
  const tag = state.tags.find(t => t.name === ref);
  if (tag) return tag.commitHash;

  // Direct commit hash (full or prefix)
  if (state.commits[ref]) return ref;

  // Prefix match
  const matches = Object.keys(state.commits).filter(h => h.startsWith(ref));
  if (matches.length === 1) return matches[0];

  return null;
}

/** Get the current HEAD commit hash, or null if no commits yet */
export function getHeadCommit(state: GitState): string | null {
  return resolveRef(state, 'HEAD');
}

/** Get the current branch name, or null if detached */
export function getCurrentBranch(state: GitState): string | null {
  if (state.head.type === 'branch') return state.head.ref;
  return null;
}

/** Get all ancestor hashes of a commit (BFS, inclusive of the commit itself) */
export function getAncestors(state: GitState, hash: string): Set<string> {
  const ancestors = new Set<string>();
  const queue = [hash];
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (ancestors.has(current)) continue;
    ancestors.add(current);
    const commit = state.commits[current];
    if (commit) {
      for (const parentHash of commit.parentHashes) {
        if (!ancestors.has(parentHash)) {
          queue.push(parentHash);
        }
      }
    }
  }
  return ancestors;
}

/** Find the merge base (common ancestor) of two commits */
export function findMergeBase(state: GitState, hash1: string, hash2: string): string | null {
  const ancestors1 = getAncestors(state, hash1);
  // BFS from hash2, find the first ancestor that's also in ancestors1
  const visited = new Set<string>();
  const queue = [hash2];
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);
    if (ancestors1.has(current)) return current;
    const commit = state.commits[current];
    if (commit) {
      for (const parentHash of commit.parentHashes) {
        if (!visited.has(parentHash)) {
          queue.push(parentHash);
        }
      }
    }
  }
  return null;
}

/** Check if hash1 is an ancestor of hash2 */
export function isAncestor(state: GitState, hash1: string, hash2: string): boolean {
  const ancestors = getAncestors(state, hash2);
  return ancestors.has(hash1);
}

/** Get commits reachable from a hash in topological order (newest first) */
export function getCommitsFromRef(state: GitState, hash: string): Commit[] {
  const visited = new Set<string>();
  const result: Commit[] = [];
  const stack = [hash];
  while (stack.length > 0) {
    const current = stack.pop()!;
    if (visited.has(current)) continue;
    visited.add(current);
    const commit = state.commits[current];
    if (commit) {
      result.push(commit);
      for (const parentHash of commit.parentHashes) {
        if (!visited.has(parentHash)) {
          stack.push(parentHash);
        }
      }
    }
  }
  return result.sort((a, b) => b.timestamp - a.timestamp);
}

/** Get all commits reachable from all branch heads */
export function getAllCommits(state: GitState): Commit[] {
  const allHashes = new Set<string>();
  for (const branch of state.branches) {
    if (branch.commitHash) {
      const ancestors = getAncestors(state, branch.commitHash);
      ancestors.forEach(h => allHashes.add(h));
    }
  }
  // Also include commits reachable from detached HEAD
  const headHash = getHeadCommit(state);
  if (headHash) {
    const ancestors = getAncestors(state, headHash);
    ancestors.forEach(h => allHashes.add(h));
  }
  // Also include commits reachable from tags
  for (const tag of state.tags) {
    const ancestors = getAncestors(state, tag.commitHash);
    ancestors.forEach(h => allHashes.add(h));
  }

  return Array.from(allHashes)
    .map(h => state.commits[h])
    .filter(Boolean)
    .sort((a, b) => a.timestamp - b.timestamp);
}

/** Format a git log output */
export function formatLog(
  state: GitState,
  options: { oneline?: boolean; graph?: boolean; all?: boolean; count?: number }
): string {
  const headHash = getHeadCommit(state);
  if (!headHash) return '';

  let commits: Commit[];
  if (options.all) {
    commits = getAllCommits(state).reverse(); // newest first
  } else {
    commits = getCommitsFromRef(state, headHash);
  }

  if (options.count && options.count > 0) {
    commits = commits.slice(0, options.count);
  }

  if (commits.length === 0) return '';

  const lines: string[] = [];

  for (const commit of commits) {
    // Gather decorations
    const decorations: string[] = [];
    if (state.head.type === 'branch') {
      const currentBranch = state.branches.find(b => b.name === state.head.ref);
      if (currentBranch && currentBranch.commitHash === commit.hash) {
        decorations.push(`HEAD -> ${state.head.ref}`);
      }
    } else if (state.head.ref === commit.hash) {
      decorations.push('HEAD');
    }
    for (const branch of state.branches) {
      if (branch.commitHash === commit.hash && branch.name !== state.head.ref) {
        decorations.push(branch.name);
      }
    }
    for (const tag of state.tags) {
      if (tag.commitHash === commit.hash) {
        decorations.push(`tag: ${tag.name}`);
      }
    }
    for (const rb of state.remoteBranches) {
      if (rb.commitHash === commit.hash) {
        decorations.push(rb.name);
      }
    }

    const decoStr = decorations.length > 0 ? ` (${decorations.join(', ')})` : '';

    if (options.oneline) {
      const prefix = options.graph ? '* ' : '';
      lines.push(`${prefix}${commit.hash}${decoStr} ${commit.message}`);
    } else {
      lines.push(`commit ${commit.hash}${decoStr}`);
      lines.push(`Date:   ${new Date(commit.timestamp).toLocaleString()}`);
      lines.push('');
      lines.push(`    ${commit.message}`);
      lines.push('');
    }
  }

  return lines.join('\n');
}

/** Deep clone a GitState (for immutable updates) */
export function cloneState(state: GitState): GitState {
  return JSON.parse(JSON.stringify(state));
}

/** Add a reflog entry */
export function addReflogEntry(
  state: GitState,
  hash: string,
  previousHash: string,
  action: string,
  message: string
): void {
  state.reflog.unshift({
    hash,
    previousHash,
    action,
    message,
    timestamp: Date.now(),
  });
}

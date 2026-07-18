import type { GitState, CommandResult, Commit } from './types';
import { createInitializedState } from './types';
import {
  generateHash, resolveRef, getHeadCommit, getCurrentBranch,
  cloneState, addReflogEntry, findMergeBase, isAncestor,
  getAncestors, formatLog,
} from './utils';

function fail(state: GitState, msg: string): CommandResult {
  return { output: msg, success: false, newState: state };
}
function ok(state: GitState, msg: string): CommandResult {
  return { output: msg, success: true, newState: state };
}
function requireInit(state: GitState): string | null {
  return state.initialized ? null : 'fatal: not a git repository (or any of the parent directories): .git';
}

export function gitInit(state: GitState): CommandResult {
  if (state.initialized) return fail(state, 'Reinitialized existing Git repository');
  const s = createInitializedState();
  return ok(s, 'Initialized empty Git repository in /gitviz/.git/');
}

export function gitAdd(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  const s = cloneState(state);
  if (args.length === 0) return fail(s, 'Nothing specified, nothing added.');
  if (args[0] === '.') {
    Object.entries(s.workingDirectory).forEach(([name, content]) => { s.stagingArea[name] = content; });
    return ok(s, '');
  }
  for (const file of args) {
    if (s.workingDirectory[file] !== undefined) {
      s.stagingArea[file] = s.workingDirectory[file];
    } else {
      // Auto-create file for teaching purposes
      s.workingDirectory[file] = `content of ${file}`;
      s.stagingArea[file] = s.workingDirectory[file];
    }
  }
  return ok(s, '');
}

export function gitCommit(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  const s = cloneState(state);
  let message = '';
  let amend = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '-m' && args[i + 1]) { message = args[++i]; }
    else if (args[i] === '--amend') { amend = true; }
  }
  if (!message && !amend) return fail(s, 'Aborting commit due to empty commit message.');

  if (amend) {
    const headHash = getHeadCommit(s);
    if (!headHash) return fail(s, 'fatal: no commits yet');
    const oldCommit = s.commits[headHash];
    const hash = generateHash();
    const tree = { ...oldCommit.tree, ...s.stagingArea };
    const newCommit: Commit = {
      hash, message: message || oldCommit.message,
      parentHashes: oldCommit.parentHashes, timestamp: Date.now(), tree,
    };
    s.commits[hash] = newCommit;
    const branch = getCurrentBranch(s);
    if (branch) {
      const b = s.branches.find(br => br.name === branch)!;
      b.commitHash = hash;
    } else { s.head.ref = hash; }
    addReflogEntry(s, hash, headHash, 'commit (amend)', newCommit.message);
    s.stagingArea = {};
    return ok(s, `[${branch || 'HEAD'} ${hash}] ${newCommit.message}`);
  }

  const parentHash = getHeadCommit(s);
  const hash = generateHash();
  const parentTree = parentHash ? s.commits[parentHash].tree : {};
  const tree = { ...parentTree, ...s.stagingArea };
  const commit: Commit = {
    hash, message, parentHashes: parentHash ? [parentHash] : [],
    timestamp: Date.now(), tree,
  };
  s.commits[hash] = commit;
  const branch = getCurrentBranch(s);
  if (branch) {
    const b = s.branches.find(br => br.name === branch)!;
    b.commitHash = hash;
  } else { s.head.ref = hash; }
  addReflogEntry(s, hash, parentHash || '0000000', 'commit', message);
  s.stagingArea = {};
  const filesChanged = Object.keys(tree).length;
  return ok(s, `[${branch || 'HEAD'} ${hash}] ${message}\n ${filesChanged} file(s) changed`);
}

export function gitStatus(state: GitState): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  const branch = getCurrentBranch(state);
  const lines: string[] = [];
  lines.push(branch ? `On branch ${branch}` : `HEAD detached at ${state.head.ref.slice(0, 7)}`);
  const headHash = getHeadCommit(state);
  if (!headHash) lines.push('\nNo commits yet\n');
  const staged = Object.keys(state.stagingArea);
  if (staged.length > 0) {
    lines.push('\nChanges to be committed:');
    staged.forEach(f => lines.push(`  new file:   ${f}`));
  }
  const modified = Object.keys(state.workingDirectory).filter(f => !state.stagingArea[f]);
  if (modified.length > 0) {
    lines.push('\nChanges not staged for commit:');
    modified.forEach(f => lines.push(`  modified:   ${f}`));
  }
  if (staged.length === 0 && modified.length === 0 && headHash) {
    lines.push('nothing to commit, working tree clean');
  }
  return ok(state, lines.join('\n'));
}

export function gitLog(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  if (!getHeadCommit(state)) return fail(state, 'fatal: your current branch has no commits yet');
  const oneline = args.includes('--oneline');
  const graph = args.includes('--graph');
  const all = args.includes('--all');
  let count: number | undefined;
  const nIdx = args.indexOf('-n');
  if (nIdx !== -1 && args[nIdx + 1]) count = parseInt(args[nIdx + 1]);
  const output = formatLog(state, { oneline, graph, all, count });
  return ok(state, output);
}

export function gitBranch(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  const s = cloneState(state);
  if (args.length === 0) {
    const current = getCurrentBranch(s);
    const lines = s.branches.map(b => (b.name === current ? `* ${b.name}` : `  ${b.name}`));
    return ok(state, lines.join('\n'));
  }
  if (args[0] === '-d' || args[0] === '-D') {
    const name = args[1];
    if (!name) return fail(state, 'fatal: branch name required');
    if (name === getCurrentBranch(s)) return fail(state, `error: Cannot delete branch '${name}' checked out`);
    const idx = s.branches.findIndex(b => b.name === name);
    if (idx === -1) return fail(state, `error: branch '${name}' not found.`);
    s.branches.splice(idx, 1);
    return ok(s, `Deleted branch ${name}.`);
  }
  const name = args[0];
  if (s.branches.find(b => b.name === name)) return fail(state, `fatal: A branch named '${name}' already exists.`);
  const headHash = getHeadCommit(s);
  if (!headHash) return fail(state, 'fatal: Not a valid object name: no commits yet.');
  s.branches.push({ name, commitHash: headHash });
  return ok(s, '');
}

export function gitCheckout(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  const s = cloneState(state);
  if (args.length === 0) return fail(state, 'error: you need to specify a branch or commit');
  const createBranch = args[0] === '-b';
  const target = createBranch ? args[1] : args[0];
  if (!target) return fail(state, 'error: you need to specify a branch name');
  if (createBranch) {
    if (s.branches.find(b => b.name === target)) return fail(state, `fatal: A branch named '${target}' already exists.`);
    const headHash = getHeadCommit(s);
    if (!headHash) return fail(state, 'fatal: Not a valid object name: no commits yet.');
    s.branches.push({ name: target, commitHash: headHash });
    s.head = { type: 'branch', ref: target };
    addReflogEntry(s, headHash, headHash, 'checkout', `moving from ${getCurrentBranch(state) || state.head.ref} to ${target}`);
    return ok(s, `Switched to a new branch '${target}'`);
  }
  const branch = s.branches.find(b => b.name === target);
  if (branch) {
    const prev = getHeadCommit(s) || '0000000';
    s.head = { type: 'branch', ref: target };
    addReflogEntry(s, branch.commitHash, prev, 'checkout', `moving to ${target}`);
    return ok(s, `Switched to branch '${target}'`);
  }
  const hash = resolveRef(s, target);
  if (hash) {
    const prev = getHeadCommit(s) || '0000000';
    s.head = { type: 'detached', ref: hash };
    addReflogEntry(s, hash, prev, 'checkout', `moving to ${target}`);
    return ok(s, `Note: switching to '${target}'.\nYou are in 'detached HEAD' state.`);
  }
  return fail(state, `error: pathspec '${target}' did not match any file(s) known to git.`);
}

export function gitSwitch(state: GitState, args: string[]): CommandResult {
  if (args[0] === '-c') return gitCheckout(state, ['-b', ...args.slice(1)]);
  return gitCheckout(state, args);
}

export function gitMerge(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  if (args.length === 0) return fail(state, 'fatal: No branch specified');
  const s = cloneState(state);
  const targetName = args[0];
  const targetHash = resolveRef(s, targetName);
  if (!targetHash) return fail(state, `merge: ${targetName} - not something we can merge`);
  const headHash = getHeadCommit(s);
  if (!headHash) return fail(state, 'fatal: no commits yet');
  if (targetHash === headHash) return ok(state, 'Already up to date.');
  // Fast-forward check
  if (isAncestor(s, headHash, targetHash)) {
    const branch = getCurrentBranch(s);
    if (branch) { s.branches.find(b => b.name === branch)!.commitHash = targetHash; }
    else { s.head.ref = targetHash; }
    addReflogEntry(s, targetHash, headHash, 'merge', `merge ${targetName}: Fast-forward`);
    return ok(s, `Updating ${headHash}..${targetHash}\nFast-forward`);
  }
  // 3-way merge
  const hash = generateHash();
  const headTree = s.commits[headHash].tree;
  const targetTree = s.commits[targetHash].tree;
  const mergedTree = { ...headTree, ...targetTree };
  const mergeCommit: Commit = {
    hash, message: `Merge branch '${targetName}'`,
    parentHashes: [headHash, targetHash], timestamp: Date.now(), tree: mergedTree,
  };
  s.commits[hash] = mergeCommit;
  const branch = getCurrentBranch(s);
  if (branch) { s.branches.find(b => b.name === branch)!.commitHash = hash; }
  else { s.head.ref = hash; }
  addReflogEntry(s, hash, headHash, 'merge', `merge ${targetName}`);
  return ok(s, `Merge made by the 'ort' strategy.`);
}

export function gitRebase(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  if (args.length === 0) return fail(state, 'fatal: No upstream specified');
  const s = cloneState(state);
  const ontoName = args[0];
  const ontoHash = resolveRef(s, ontoName);
  if (!ontoHash) return fail(state, `fatal: invalid upstream '${ontoName}'`);
  const headHash = getHeadCommit(s);
  if (!headHash) return fail(state, 'fatal: no commits yet');
  if (isAncestor(s, headHash, ontoHash)) return ok(state, 'Current branch is up to date.');
  const base = findMergeBase(s, headHash, ontoHash);
  if (!base) return fail(state, 'fatal: no common ancestor');
  // Gather commits to replay
  const commitsToReplay: Commit[] = [];
  let cur = headHash;
  while (cur !== base) {
    commitsToReplay.unshift(s.commits[cur]);
    cur = s.commits[cur].parentHashes[0];
  }
  // Replay
  let parentHash = ontoHash;
  for (const c of commitsToReplay) {
    const hash = generateHash();
    const newCommit: Commit = {
      hash, message: c.message, parentHashes: [parentHash],
      timestamp: Date.now(), tree: { ...s.commits[parentHash].tree, ...c.tree },
    };
    s.commits[hash] = newCommit;
    parentHash = hash;
  }
  const branch = getCurrentBranch(s);
  if (branch) { s.branches.find(b => b.name === branch)!.commitHash = parentHash; }
  else { s.head.ref = parentHash; }
  addReflogEntry(s, parentHash, headHash, 'rebase', `rebase finished: onto ${ontoHash}`);
  return ok(s, `Successfully rebased and updated refs/heads/${branch || 'HEAD'}.`);
}

export function gitReset(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  const s = cloneState(state);
  let mode = '--mixed';
  let target = 'HEAD';
  for (const a of args) {
    if (a === '--soft' || a === '--mixed' || a === '--hard') mode = a;
    else target = a;
  }
  const hash = resolveRef(s, target);
  if (!hash) return fail(state, `fatal: ambiguous argument '${target}'`);
  const prevHash = getHeadCommit(s) || '0000000';
  const branch = getCurrentBranch(s);
  if (branch) { s.branches.find(b => b.name === branch)!.commitHash = hash; }
  else { s.head.ref = hash; }
  if (mode === '--hard') { s.stagingArea = {}; s.workingDirectory = { ...s.commits[hash].tree }; }
  else if (mode === '--mixed') { s.stagingArea = {}; }
  addReflogEntry(s, hash, prevHash, 'reset', `reset: moving to ${target}`);
  return ok(s, `HEAD is now at ${hash} ${s.commits[hash].message}`);
}

export function gitRevert(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  if (args.length === 0) return fail(state, 'fatal: no commit specified');
  const s = cloneState(state);
  const hash = resolveRef(s, args[0]);
  if (!hash) return fail(state, `fatal: bad revision '${args[0]}'`);
  const commit = s.commits[hash];
  const headHash = getHeadCommit(s)!;
  const newHash = generateHash();
  const revertCommit: Commit = {
    hash: newHash, message: `Revert "${commit.message}"`,
    parentHashes: [headHash], timestamp: Date.now(),
    tree: { ...s.commits[headHash].tree },
  };
  // Remove files that were added by the reverted commit
  if (commit.parentHashes.length > 0) {
    const parentTree = s.commits[commit.parentHashes[0]]?.tree || {};
    for (const key of Object.keys(commit.tree)) {
      if (!(key in parentTree)) delete revertCommit.tree[key];
    }
  }
  s.commits[newHash] = revertCommit;
  const branch = getCurrentBranch(s);
  if (branch) { s.branches.find(b => b.name === branch)!.commitHash = newHash; }
  else { s.head.ref = newHash; }
  addReflogEntry(s, newHash, headHash, 'revert', revertCommit.message);
  return ok(s, `[${branch || 'HEAD'} ${newHash}] ${revertCommit.message}`);
}

export function gitCherryPick(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  if (args.length === 0) return fail(state, 'fatal: no commit specified');
  const s = cloneState(state);
  const hash = resolveRef(s, args[0]);
  if (!hash) return fail(state, `fatal: bad revision '${args[0]}'`);
  const commit = s.commits[hash];
  const headHash = getHeadCommit(s)!;
  const newHash = generateHash();
  const newCommit: Commit = {
    hash: newHash, message: commit.message,
    parentHashes: [headHash], timestamp: Date.now(),
    tree: { ...s.commits[headHash].tree, ...commit.tree },
  };
  s.commits[newHash] = newCommit;
  const branch = getCurrentBranch(s);
  if (branch) { s.branches.find(b => b.name === branch)!.commitHash = newHash; }
  else { s.head.ref = newHash; }
  addReflogEntry(s, newHash, headHash, 'cherry-pick', commit.message);
  return ok(s, `[${branch || 'HEAD'} ${newHash}] ${commit.message}`);
}

export function gitTag(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  const s = cloneState(state);
  if (args.length === 0) {
    return ok(state, s.tags.map(t => t.name).join('\n'));
  }
  const name = args[0];
  if (s.tags.find(t => t.name === name)) return fail(state, `fatal: tag '${name}' already exists`);
  const target = args[1] ? resolveRef(s, args[1]) : getHeadCommit(s);
  if (!target) return fail(state, 'fatal: no commits yet');
  s.tags.push({ name, commitHash: target });
  return ok(s, '');
}

export function gitReflog(state: GitState): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  if (state.reflog.length === 0) return ok(state, '');
  const lines = state.reflog.map((e, i) => `${e.hash} HEAD@{${i}}: ${e.action}: ${e.message}`);
  return ok(state, lines.join('\n'));
}

export function gitDiff(state: GitState): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  const headHash = getHeadCommit(state);
  const committed = headHash ? state.commits[headHash].tree : {};
  const lines: string[] = [];
  for (const [name, content] of Object.entries(state.workingDirectory)) {
    if (committed[name] !== content) {
      lines.push(`diff --git a/${name} b/${name}`);
      lines.push(`--- a/${name}`);
      lines.push(`+++ b/${name}`);
      lines.push(`-${committed[name] || '(new file)'}`);
      lines.push(`+${content}`);
    }
  }
  return ok(state, lines.length > 0 ? lines.join('\n') : 'No differences');
}

export function gitShow(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  const ref = args[0] || 'HEAD';
  const hash = resolveRef(state, ref);
  if (!hash) return fail(state, `fatal: bad object ${ref}`);
  const c = state.commits[hash];
  const lines = [
    `commit ${c.hash}`,
    `Date:   ${new Date(c.timestamp).toLocaleString()}`,
    '', `    ${c.message}`, '',
    `Files: ${Object.keys(c.tree).join(', ') || '(empty)'}`,
  ];
  return ok(state, lines.join('\n'));
}

// ─── Remote commands ───
export function gitClone(_state: GitState): CommandResult {
  const s = createInitializedState();
  // Seed with sample commits
  const h1 = generateHash(), h2 = generateHash(), h3 = generateHash();
  s.commits[h1] = { hash: h1, message: 'Initial commit', parentHashes: [], timestamp: Date.now() - 3000, tree: { 'README.md': '# Project' } };
  s.commits[h2] = { hash: h2, message: 'Add feature', parentHashes: [h1], timestamp: Date.now() - 2000, tree: { 'README.md': '# Project', 'feature.ts': 'export {}' } };
  s.commits[h3] = { hash: h3, message: 'Fix bug', parentHashes: [h2], timestamp: Date.now() - 1000, tree: { 'README.md': '# Project', 'feature.ts': 'export {}', 'fix.ts': 'fixed' } };
  s.branches = [{ name: 'main', commitHash: h3 }];
  s.head = { type: 'branch', ref: 'main' };
  s.workingDirectory = { ...s.commits[h3].tree };
  s.remote = {
    name: 'origin', url: 'https://github.com/user/repo.git',
    commits: { ...s.commits }, branches: [{ name: 'main', commitHash: h3 }],
  };
  s.remoteBranches = [{ name: 'origin/main', commitHash: h3 }];
  addReflogEntry(s, h3, '0000000', 'clone', 'from https://github.com/user/repo.git');
  return ok(s, `Cloning into 'repo'...\nremote: Enumerating objects: 3, done.\nUnpacking objects: 100% (3/3), done.`);
}

export function gitFetch(state: GitState): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  if (!state.remote) return fail(state, "fatal: no remote configured");
  const s = cloneState(state);
  // Copy remote commits to local
  for (const [hash, commit] of Object.entries(s.remote!.commits)) {
    if (!s.commits[hash]) s.commits[hash] = commit;
  }
  // Update remote-tracking branches
  s.remoteBranches = s.remote!.branches.map(b => ({ name: `${s.remote!.name}/${b.name}`, commitHash: b.commitHash }));
  return ok(s, `From ${s.remote!.url}\n   Fetching origin`);
}

export function gitPull(state: GitState): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  if (!state.remote) return fail(state, "fatal: no remote configured");
  const fetchResult = gitFetch(state);
  if (!fetchResult.success) return fetchResult;
  const branch = getCurrentBranch(fetchResult.newState);
  if (!branch) return fail(fetchResult.newState, 'You are not currently on a branch.');
  const remoteBranch = fetchResult.newState.remoteBranches.find(rb => rb.name === `origin/${branch}`);
  if (!remoteBranch) return ok(fetchResult.newState, 'Already up to date.');
  return gitMerge(fetchResult.newState, [remoteBranch.name]);
}

export function gitPush(state: GitState): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  if (!state.remote) return fail(state, "fatal: no remote configured");
  const s = cloneState(state);
  const branch = getCurrentBranch(s);
  if (!branch) return fail(state, 'fatal: not on a branch');
  const branchObj = s.branches.find(b => b.name === branch)!;
  // Copy local commits to remote
  const ancestors = getAncestors(s, branchObj.commitHash);
  for (const hash of ancestors) { s.remote!.commits[hash] = s.commits[hash]; }
  const rb = s.remote!.branches.find(b => b.name === branch);
  if (rb) { rb.commitHash = branchObj.commitHash; }
  else { s.remote!.branches.push({ name: branch, commitHash: branchObj.commitHash }); }
  s.remoteBranches = s.remote!.branches.map(b => ({ name: `origin/${b.name}`, commitHash: b.commitHash }));
  return ok(s, `To ${s.remote!.url}\n   ${branch} -> ${branch}`);
}

export function gitRemote(state: GitState, args: string[]): CommandResult {
  const err = requireInit(state); if (err) return fail(state, err);
  if (!state.remote) return ok(state, '');
  if (args.includes('-v')) {
    return ok(state, `${state.remote.name}\t${state.remote.url} (fetch)\n${state.remote.name}\t${state.remote.url} (push)`);
  }
  return ok(state, state.remote.name);
}

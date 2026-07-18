import type { GitState, CommandResult } from './types';
import {
  gitInit, gitAdd, gitCommit, gitStatus, gitLog,
  gitBranch, gitCheckout, gitSwitch, gitMerge, gitRebase,
  gitReset, gitRevert, gitCherryPick, gitTag,
  gitReflog, gitDiff, gitShow,
  gitClone, gitFetch, gitPull, gitPush, gitRemote,
} from './commands';

export function parseAndExecute(state: GitState, input: string): CommandResult {
  const tokens = tokenize(input.trim());
  if (tokens.length === 0 || tokens[0] !== 'git') {
    return { output: `command not found: ${tokens[0] || ''}`, success: false, newState: state };
  }
  const sub = tokens[1];
  const args = tokens.slice(2);

  switch (sub) {
    case 'init': return gitInit(state);
    case 'add': return gitAdd(state, args);
    case 'commit': return gitCommit(state, args);
    case 'status': return gitStatus(state);
    case 'log': return gitLog(state, args);
    case 'branch': return gitBranch(state, args);
    case 'checkout': return gitCheckout(state, args);
    case 'switch': return gitSwitch(state, args);
    case 'merge': return gitMerge(state, args);
    case 'rebase': return gitRebase(state, args);
    case 'reset': return gitReset(state, args);
    case 'revert': return gitRevert(state, args);
    case 'cherry-pick': return gitCherryPick(state, args);
    case 'tag': return gitTag(state, args);
    case 'reflog': return gitReflog(state);
    case 'diff': return gitDiff(state);
    case 'show': return gitShow(state, args);
    case 'clone': return gitClone(state);
    case 'fetch': return gitFetch(state);
    case 'pull': return gitPull(state);
    case 'push': return gitPush(state);
    case 'remote': return gitRemote(state, args);
    default:
      return { output: `git: '${sub}' is not a git command.`, success: false, newState: state };
  }
}

function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  while (i < input.length) {
    if (input[i] === ' ') { i++; continue; }
    if (input[i] === '"' || input[i] === "'") {
      const quote = input[i]; i++;
      let token = '';
      while (i < input.length && input[i] !== quote) { token += input[i]; i++; }
      i++; tokens.push(token);
    } else {
      let token = '';
      while (i < input.length && input[i] !== ' ') { token += input[i]; i++; }
      tokens.push(token);
    }
  }
  return tokens;
}

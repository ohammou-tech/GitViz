import { create } from 'zustand';
import type { GitState, OutputLine } from '../engine/types';
import { createEmptyState } from '../engine/types';
import { parseAndExecute } from '../engine/parser';

interface GitStore {
  state: GitState;
  outputLines: OutputLine[];
  commandHistory: string[];
  historyIndex: number;
  executeCommand: (input: string) => void;
  resetRepo: () => void;
}

let lineId = 0;

export const useGitStore = create<GitStore>((set, get) => ({
  state: createEmptyState(),
  outputLines: [
    {
      id: 'welcome',
      text: 'Welcome to GitViz! Type "git init" to start, or "git clone" to begin with sample commits.',
      type: 'info',
      timestamp: Date.now(),
    },
  ],
  commandHistory: [],
  historyIndex: -1,

  executeCommand: (input: string) => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const { state, outputLines, commandHistory } = get();

    const inputLine: OutputLine = {
      id: `line-${++lineId}`,
      text: `$ ${trimmed}`,
      type: 'input',
      timestamp: Date.now(),
    };

    // Handle clear
    if (trimmed === 'clear') {
      set({
        outputLines: [],
        commandHistory: [...commandHistory, trimmed],
        historyIndex: -1,
      });
      return;
    }

    // Handle help
    if (trimmed === 'help' || trimmed === 'git help' || trimmed === 'git --help') {
      const helpText = [
        'Available commands:',
        '  git init              Initialize a new repository',
        '  git clone             Clone a sample repository',
        '  git add <file>        Stage a file (auto-creates it)',
        '  git add .             Stage all files',
        '  git commit -m "msg"   Create a commit',
        '  git commit --amend    Amend the last commit',
        '  git status            Show working tree status',
        '  git log [--oneline] [--graph] [--all]',
        '  git branch [name]     List or create branches',
        '  git branch -d <name>  Delete a branch',
        '  git checkout <branch> Switch branches',
        '  git checkout -b <name> Create and switch',
        '  git switch <branch>   Switch branches',
        '  git switch -c <name>  Create and switch',
        '  git merge <branch>    Merge a branch',
        '  git rebase <branch>   Rebase onto branch',
        '  git reset [--soft|--mixed|--hard] <ref>',
        '  git revert <commit>   Revert a commit',
        '  git cherry-pick <commit>',
        '  git tag <name>        Create a tag',
        '  git reflog            Show reflog',
        '  git diff              Show differences',
        '  git show [commit]     Show commit details',
        '  git fetch / git pull / git push',
        '  git remote -v         Show remotes',
        '  clear                 Clear terminal',
        '  help                  Show this help',
      ].join('\n');

      set({
        outputLines: [
          ...outputLines,
          inputLine,
          { id: `line-${++lineId}`, text: helpText, type: 'info', timestamp: Date.now() },
        ],
        commandHistory: [...commandHistory, trimmed],
        historyIndex: -1,
      });
      return;
    }

    const result = parseAndExecute(state, trimmed);

    const outputLine: OutputLine = {
      id: `line-${++lineId}`,
      text: result.output,
      type: result.success ? 'output' : 'error',
      timestamp: Date.now(),
    };

    set({
      state: result.newState,
      outputLines: [...outputLines, inputLine, ...(result.output ? [outputLine] : [inputLine.text ? [] : []])].flat().filter(Boolean) as OutputLine[],
      commandHistory: [...commandHistory, trimmed],
      historyIndex: -1,
    });

    // If output is empty, still add the input line
    if (!result.output) {
      set({
        state: result.newState,
        outputLines: [...outputLines, inputLine],
        commandHistory: [...commandHistory, trimmed],
        historyIndex: -1,
      });
    }
  },

  resetRepo: () => {
    set({
      state: createEmptyState(),
      outputLines: [
        {
          id: `line-${++lineId}`,
          text: 'Repository reset. Type "git init" to start fresh.',
          type: 'info',
          timestamp: Date.now(),
        },
      ],
      commandHistory: [],
      historyIndex: -1,
    });
  },
}));

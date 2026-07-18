import dagre from 'dagre';
import type { GitState } from '../../engine/types';
import { getAllCommits, getHeadCommit, getCurrentBranch } from '../../engine/utils';

export interface NodeLayout {
  hash: string;
  x: number;
  y: number;
  message: string;
  isMerge: boolean;
  isHead: boolean;
  branches: string[];
  tags: string[];
  remoteBranches: string[];
  isCurrentBranch: boolean;
}

export interface EdgeLayout {
  from: string;
  to: string;
  points: { x: number; y: number }[];
}

export interface GraphLayout {
  nodes: NodeLayout[];
  edges: EdgeLayout[];
  width: number;
  height: number;
}

export function computeLayout(state: GitState): GraphLayout {
  const commits = getAllCommits(state);
  if (commits.length === 0) return { nodes: [], edges: [], width: 200, height: 100 };

  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: 'LR', nodesep: 60, ranksep: 80, marginx: 40, marginy: 40 });
  g.setDefaultEdgeLabel(() => ({}));

  const headHash = getHeadCommit(state);
  const currentBranch = getCurrentBranch(state);

  for (const commit of commits) {
    const branches = state.branches.filter(b => b.commitHash === commit.hash).map(b => b.name);
    const tags = state.tags.filter(t => t.commitHash === commit.hash).map(t => t.name);
    const remoteBranches = state.remoteBranches.filter(rb => rb.commitHash === commit.hash).map(rb => rb.name);
    const labelCount = branches.length + tags.length + remoteBranches.length;
    const width = Math.max(60, 60 + labelCount * 20);
    g.setNode(commit.hash, { width, height: 60, label: commit.hash });
  }

  for (const commit of commits) {
    for (const parentHash of commit.parentHashes) {
      if (state.commits[parentHash]) {
        g.setEdge(parentHash, commit.hash);
      }
    }
  }

  dagre.layout(g);

  const nodes: NodeLayout[] = commits.map(commit => {
    const node = g.node(commit.hash);
    const branches = state.branches.filter(b => b.commitHash === commit.hash).map(b => b.name);
    const tags = state.tags.filter(t => t.commitHash === commit.hash).map(t => t.name);
    const remoteBranches = state.remoteBranches.filter(rb => rb.commitHash === commit.hash).map(rb => rb.name);
    return {
      hash: commit.hash,
      x: node.x,
      y: node.y,
      message: commit.message,
      isMerge: commit.parentHashes.length > 1,
      isHead: commit.hash === headHash,
      branches,
      tags,
      remoteBranches,
      isCurrentBranch: branches.includes(currentBranch || ''),
    };
  });

  const edges: EdgeLayout[] = [];
  g.edges().forEach(e => {
    const edge = g.edge(e);
    edges.push({ from: e.v, to: e.w, points: edge.points });
  });

  const graphInfo = g.graph();
  return {
    nodes,
    edges,
    width: (graphInfo.width || 400) + 80,
    height: (graphInfo.height || 200) + 80,
  };
}

export interface CommandEntry {
  slug: string;
  command: string;
  title: string;
  metaDescription: string;
  category: string;
  definition: string;
  internals: string[];
  synopsis: string;
  commonMistakes: string[];
  related: string[];
  tryItCommands: string[];
  diagram: string;
}

export interface ContentSection {
  heading: string;
  body: string[];
}

export const CATEGORIES = [
  { id: 'setup', label: 'Setup & Init', icon: '⚙️' },
  { id: 'snapshot', label: 'Snapshotting', icon: '📸' },
  { id: 'branch', label: 'Branching & Merging', icon: '⎇' },
  { id: 'inspect', label: 'Inspection & Comparison', icon: '🔍' },
  { id: 'share', label: 'Sharing & Remotes', icon: '🌐' },
  { id: 'undo', label: 'Undoing Changes', icon: '↩️' },
] as const;

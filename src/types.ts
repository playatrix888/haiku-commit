export interface DiffAnalysis {
  filesChanged: number;
  additions: number;
  deletions: number;
  fileTypes: string[];
  changeTypes: ChangeType[];
  keywords: string[];
}

export type ChangeType = 'feature' | 'fix' | 'refactor' | 'docs' | 'test' | 'style' | 'chore' | 'unknown';

export interface Haiku {
  line1: string; // 5 syllables
  line2: string; // 7 syllables
  line3: string; // 5 syllables
}

export interface GitDiff {
  files: GitFileDiff[];
  stats: {
    additions: number;
    deletions: number;
    filesChanged: number;
  };
}

export interface GitFileDiff {
  path: string;
  additions: number;
  deletions: number;
  changes: string[];
  extension: string;
}

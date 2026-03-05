import { DiffAnalysis, GitDiff } from './types';
export declare function getGitDiff(): string;
export declare function parseDiff(diffText: string): GitDiff;
export declare function analyzeDiff(diff: GitDiff): DiffAnalysis;

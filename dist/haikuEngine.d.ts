import { Haiku, DiffAnalysis } from './types';
export declare function generateHaiku(analysis: DiffAnalysis): Haiku;
export declare function generateMultipleHaikus(analysis: DiffAnalysis, count?: number): Haiku[];
export declare function formatHaiku(haiku: Haiku): string;
export declare function haikuToCommitMessage(haiku: Haiku): string;

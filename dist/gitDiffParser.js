"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGitDiff = getGitDiff;
exports.parseDiff = parseDiff;
exports.analyzeDiff = analyzeDiff;
const child_process_1 = require("child_process");
function getGitDiff() {
    try {
        // Try to get staged changes first
        const stagedDiff = (0, child_process_1.execSync)('git diff --cached', { encoding: 'utf-8' }).trim();
        if (stagedDiff) {
            return stagedDiff;
        }
        // Fall back to unstaged changes
        const unstagedDiff = (0, child_process_1.execSync)('git diff', { encoding: 'utf-8' }).trim();
        return unstagedDiff;
    }
    catch (error) {
        throw new Error('Not a git repository or no changes detected');
    }
}
function parseDiff(diffText) {
    const files = [];
    const lines = diffText.split('\n');
    let currentFile = null;
    let additions = 0;
    let deletions = 0;
    for (const line of lines) {
        // New file
        if (line.startsWith('diff --git')) {
            if (currentFile) {
                files.push(currentFile);
            }
            const match = line.match(/diff --git a\/(.+) b\/(.+)/);
            if (match) {
                const path = match[2];
                const extension = path.includes('.') ? path.split('.').pop() || '' : '';
                currentFile = {
                    path,
                    additions: 0,
                    deletions: 0,
                    changes: [],
                    extension
                };
            }
        }
        // Track changes
        if (currentFile) {
            if (line.startsWith('+') && !line.startsWith('+++')) {
                currentFile.additions++;
                currentFile.changes.push(line.substring(1).trim());
                additions++;
            }
            else if (line.startsWith('-') && !line.startsWith('---')) {
                currentFile.deletions++;
                deletions++;
            }
        }
    }
    // Don't forget the last file
    if (currentFile) {
        files.push(currentFile);
    }
    return {
        files,
        stats: {
            additions,
            deletions,
            filesChanged: files.length
        }
    };
}
function analyzeDiff(diff) {
    const fileTypes = [...new Set(diff.files.map(f => f.extension).filter(Boolean))];
    const keywords = extractKeywords(diff);
    const changeTypes = detectChangeTypes(diff, keywords);
    return {
        filesChanged: diff.stats.filesChanged,
        additions: diff.stats.additions,
        deletions: diff.stats.deletions,
        fileTypes,
        changeTypes,
        keywords
    };
}
function extractKeywords(diff) {
    const keywords = new Set();
    const keywordPatterns = {
        'add': /\b(add|create|new|implement|introduce)\b/gi,
        'fix': /\b(fix|bug|error|issue|patch|resolve)\b/gi,
        'remove': /\b(remove|delete|drop|eliminate)\b/gi,
        'update': /\b(update|change|modify|revise)\b/gi,
        'refactor': /\b(refactor|clean|restructure|reorganize)\b/gi,
        'test': /\b(test|spec|coverage)\b/gi,
        'document': /\b(doc|readme|comment|document)\b/gi,
        'style': /\b(style|format|lint|prettier)\b/gi,
        'config': /\b(config|setting|env)\b/gi,
        'api': /\b(api|endpoint|route)\b/gi,
        'ui': /\b(ui|component|button|page)\b/gi,
        'database': /\b(database|db|query|migration)\b/gi,
        'security': /\b(security|auth|login|password)\b/gi,
        'performance': /\b(performance|optimize|speed|fast)\b/gi,
    };
    for (const file of diff.files) {
        for (const change of file.changes) {
            for (const [keyword, pattern] of Object.entries(keywordPatterns)) {
                if (pattern.test(change)) {
                    keywords.add(keyword);
                }
            }
        }
    }
    return Array.from(keywords);
}
function detectChangeTypes(diff, keywords) {
    const types = [];
    if (keywords.includes('fix'))
        types.push('fix');
    if (keywords.includes('add') || keywords.includes('api') || keywords.includes('ui'))
        types.push('feature');
    if (keywords.includes('refactor'))
        types.push('refactor');
    if (keywords.includes('document'))
        types.push('docs');
    if (keywords.includes('test'))
        types.push('test');
    if (keywords.includes('style'))
        types.push('style');
    if (keywords.includes('config') || keywords.includes('remove') || keywords.includes('update'))
        types.push('chore');
    // Check file extensions for hints
    const extensions = diff.files.map(f => f.extension);
    if (extensions.includes('test') || extensions.includes('spec'))
        types.push('test');
    if (extensions.includes('md') || extensions.includes('txt'))
        types.push('docs');
    // Fallback
    if (types.length === 0)
        types.push('unknown');
    return [...new Set(types)];
}

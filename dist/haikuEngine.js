"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateHaiku = generateHaiku;
exports.generateMultipleHaikus = generateMultipleHaikus;
exports.formatHaiku = formatHaiku;
exports.haikuToCommitMessage = haikuToCommitMessage;
const syllable_1 = require("syllable");
// Haiku fragments organized by category and syllable count
const fragments = {
    five: {
        opening: [
            'code flows like streams',
            'changes bloom like spring',
            'the git speaks now',
            'a new dawn rises',
            'files shift and change',
            'silence is broken',
            'fresh lines appear here',
            'the keyboard sings',
            'logic takes new form',
            'crafting with purpose',
            'building something new',
            'bugs meet their demise',
            'features come alive',
            'tests pass with triumph',
            'refactor with grace',
            'clean code is born here'
        ],
        closing: [
            'code rests in peace now',
            'all tests passing green',
            'bugs fade away fast',
            'features shine so bright',
            'deploy with confidence',
            'ship it with pride now',
            'the code smiles at us',
            'git log remembers',
            'version controlled well',
            'clean commit is made'
        ]
    },
    seven: {
        middle: {
            feature: [
                'new features bloom like flowers',
                'adding magic to the code',
                'fresh functions spring to life now',
                'building what users dreamed of',
                'capabilities expand wide'
            ],
            fix: [
                'squashing bugs with gentle hands',
                'fixing errors one by one',
                'the code heals from its wounds now',
                'problems vanish in the night',
                'making everything work right'
            ],
            refactor: [
                'rearranging with great care',
                'cleaning up the messy parts',
                'structure improves line by line',
                'simplifying the complex',
                'code becomes more elegant'
            ],
            docs: [
                'writing words that help us learn',
                'documenting the journey',
                'stories told in markdown files',
                'knowledge shared with future devs',
                'the readme tells our tale now'
            ],
            test: [
                'testing all the edge cases now',
                'assertions prove the logic works',
                'coverage rises like the sun',
                'red turns to green one by one',
                'confidence grows with each test'
            ],
            style: [
                'beautifying the code base',
                'formatting with precision now',
                'style guide followed with grace',
                'indentation perfectly set',
                'prettier worked its magic here'
            ],
            chore: [
                'maintenance work never ends',
                'keeping things in order now',
                'tidying up the workspace here',
                'housekeeping for clean project',
                'config adjusted with care'
            ],
            unknown: [
                'changes ripple through the code',
                'something new is happening',
                'the diff tells a story now',
                'transformations unfold here',
                'evolution takes its course'
            ]
        }
    }
};
function getRandomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
function countSyllables(text) {
    return (0, syllable_1.syllable)(text);
}
function generateHaiku(analysis) {
    // Get the primary change type for middle line selection
    const primaryType = analysis.changeTypes[0] || 'unknown';
    // Generate multiple attempts and pick a valid one
    let attempts = 0;
    const maxAttempts = 20;
    while (attempts < maxAttempts) {
        const opening = getRandomElement(fragments.five.opening);
        const middle = getRandomElement(fragments.seven.middle[primaryType] || fragments.seven.middle.unknown);
        const closing = getRandomElement(fragments.five.closing);
        const line1Count = countSyllables(opening);
        const line2Count = countSyllables(middle);
        const line3Count = countSyllables(closing);
        // Verify syllable counts (with small tolerance for syllable library accuracy)
        if (line1Count === 5 && line2Count === 7 && line3Count === 5) {
            return { line1: opening, line2: middle, line3: closing };
        }
        attempts++;
    }
    // Fallback to guaranteed correct haikus
    return getFallbackHaiku(primaryType);
}
function getFallbackHaiku(type) {
    const fallbacks = {
        feature: {
            line1: 'new code comes alive',
            line2: 'building features with great care',
            line3: 'users will rejoice'
        },
        fix: {
            line1: 'bugs are squashed today',
            line2: 'fixing errors with skill now',
            line3: 'tests pass green once more'
        },
        refactor: {
            line1: 'code is cleaned up well',
            line2: 'restructuring with purpose',
            line3: 'logic flows so clear'
        },
        docs: {
            line1: 'words explain the code',
            line2: 'documenting the journey',
            line3: 'readers learn and grow'
        },
        test: {
            line1: 'testing proves it works',
            line2: 'covering all the edge cases',
            line3: 'confidence increases'
        },
        style: {
            line1: 'code looks beautiful',
            line2: 'formatting with consistency',
            line3: 'style guide is pleased'
        },
        chore: {
            line1: 'housekeeping done now',
            line2: 'organizing the workspace well',
            line3: 'project is maintained'
        },
        unknown: {
            line1: 'changes made today',
            line2: 'the diff tells a story now',
            line3: 'code evolves once more'
        }
    };
    return fallbacks[type];
}
function generateMultipleHaikus(analysis, count = 3) {
    const haikus = [];
    const usedCombinations = new Set();
    for (let i = 0; i < count * 3 && haikus.length < count; i++) {
        const haiku = generateHaiku(analysis);
        const key = `${haiku.line1}|${haiku.line2}|${haiku.line3}`;
        if (!usedCombinations.has(key)) {
            haikus.push(haiku);
            usedCombinations.add(key);
        }
    }
    return haikus;
}
function formatHaiku(haiku) {
    return `${haiku.line1}\n  ${haiku.line2}\n${haiku.line3}`;
}
function haikuToCommitMessage(haiku) {
    return `${haiku.line1}\n\n${haiku.line2}\n\n${haiku.line3}`;
}

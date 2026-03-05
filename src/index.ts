#!/usr/bin/env node

import { Command } from 'commander';
import inquirer from 'inquirer';
import clipboardy from 'clipboardy';
import { execSync } from 'child_process';
import { getGitDiff, parseDiff, analyzeDiff } from './gitDiffParser';
import { generateMultipleHaikus, formatHaiku, haikuToCommitMessage } from './haikuEngine';
import { Haiku } from './types';

const program = new Command();

program
  .name('haiku-commit')
  .description('Generate poetic commit messages in haiku form (5-7-5 syllables) from your git diff')
  .version('1.0.0')
  .option('-c, --commit', 'Automatically commit with the selected haiku')
  .option('-n, --number <count>', 'Number of haiku options to generate', '3')
  .option('--copy', 'Copy the haiku to clipboard')
  .option('-a, --all', 'Stage all changes before generating haiku')
  .parse(process.argv);

const options = program.opts();

async function main() {
  try {
    // Stage all changes if requested
    if (options.all) {
      console.log('📦 Staging all changes...\n');
      execSync('git add -A', { stdio: 'inherit' });
    }

    // Get and parse the git diff
    const diffText = getGitDiff();
    
    if (!diffText) {
      console.log('❌ No staged changes found. Stage some files with "git add" first.');
      console.log('   Or use --all to stage all changes automatically.\n');
      process.exit(1);
    }

    const diff = parseDiff(diffText);
    const analysis = analyzeDiff(diff);

    // Display diff summary
    console.log('📝 Your changes speak:\n');
    console.log(`   Files changed: ${analysis.filesChanged}`);
    console.log(`   Additions: +${analysis.additions}`);
    console.log(`   Deletions: -${analysis.deletions}`);
    if (analysis.fileTypes.length > 0) {
      console.log(`   File types: ${analysis.fileTypes.join(', ')}`);
    }
    console.log('');

    // Generate haikus
    const numHaikus = parseInt(options.number) || 3;
    const haikus = generateMultipleHaikus(analysis, numHaikus);

    // Interactive mode
    await interactiveMode(haikus, analysis);

  } catch (error) {
    const err = error as Error;
    console.error(`❌ Error: ${err.message}`);
    process.exit(1);
  }
}

async function interactiveMode(haikus: Haiku[], analysis: ReturnType<typeof analyzeDiff>) {
  let currentIndex = 0;
  
  while (true) {
    // Display current haiku
    console.log('─'.repeat(40));
    console.log(`\n${formatHaiku(haikus[currentIndex])}\n`);
    console.log('─'.repeat(40));
    console.log(`\nHaiku ${currentIndex + 1} of ${haikus.length}\n`);

    const choices = [
      { name: '✓ Use this haiku', value: 'use' },
      { name: '⟳ Generate another', value: 'regenerate' },
      { name: '← Previous', value: 'prev' },
      { name: '→ Next', value: 'next' },
      { name: '📋 Copy to clipboard', value: 'copy' },
      { name: '✏️  Edit manually', value: 'edit' },
      { name: '✗ Cancel', value: 'cancel' }
    ];

    const { action } = await inquirer.prompt([
      {
        type: 'list',
        name: 'action',
        message: 'What would you like to do?',
        choices
      }
    ]);

    switch (action) {
      case 'use':
        await commitWithHaiku(haikus[currentIndex]);
        return;

      case 'regenerate':
        const newHaikus = generateMultipleHaikus(analysis, 3);
        haikus = [...haikus, ...newHaikus];
        currentIndex = haikus.length - newHaikus.length;
        console.log('\n🎨 Generated new haikus!\n');
        break;

      case 'prev':
        currentIndex = (currentIndex - 1 + haikus.length) % haikus.length;
        break;

      case 'next':
        currentIndex = (currentIndex + 1) % haikus.length;
        break;

      case 'copy':
        await copyToClipboard(haikus[currentIndex]);
        console.log('\n✅ Haiku copied to clipboard!\n');
        break;

      case 'edit':
        const { line1, line2, line3 } = await inquirer.prompt([
          { type: 'input', name: 'line1', message: 'Line 1 (5 syllables):', default: haikus[currentIndex].line1 },
          { type: 'input', name: 'line2', message: 'Line 2 (7 syllables):', default: haikus[currentIndex].line2 },
          { type: 'input', name: 'line3', message: 'Line 3 (5 syllables):', default: haikus[currentIndex].line3 }
        ]);
        haikus[currentIndex] = { line1, line2, line3 };
        console.log('\n✏️  Haiku updated!\n');
        break;

      case 'cancel':
        console.log('\n👋 Cancelled. No commit made.\n');
        process.exit(0);
    }
  }
}

async function commitWithHaiku(haiku: Haiku) {
  const commitMessage = haikuToCommitMessage(haiku);
  
  if (options.commit) {
    // Auto-commit mode
    console.log('\n🚀 Committing with haiku:\n');
    console.log(formatHaiku(haiku));
    console.log('');
    
    execSync(`git commit -m "${commitMessage.replace(/"/g, '\\"')}"`, { stdio: 'inherit' });
    console.log('\n✅ Commit successful!\n');
  } else {
    // Show the commit command for manual execution
    console.log('\n📋 Your haiku commit message:\n');
    console.log('─'.repeat(40));
    console.log(formatHaiku(haiku));
    console.log('─'.repeat(40));
    console.log('\n💡 Run this command to commit:\n');
    console.log(`git commit -m "${commitMessage.replace(/"/g, '\\"')}"`);
    console.log('');
  }

  // Copy to clipboard if requested
  if (options.copy) {
    await copyToClipboard(haiku);
    console.log('✅ Haiku also copied to clipboard!\n');
  }
}

async function copyToClipboard(haiku: Haiku) {
  const text = formatHaiku(haiku);
  await clipboardy.write(text);
}

// Run the CLI
main();

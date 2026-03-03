#!/usr/bin/env node
/**
 * Automatic Git Hooks Setup Script
 * Runs after npm install to set up git hooks
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync, copyFileSync, rmSync, chmodSync, readdirSync } from 'fs';
import { platform } from 'os';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..', '..');

console.log('\n' + '='.repeat(60));
console.log('  Setting up Git Hooks');
console.log('='.repeat(60) + '\n');

function setupGitHooks() {
  const githooksDir = join(projectRoot, '.githooks');
  const gatesDir = join(projectRoot, '.gates');
  const gitDir = join(projectRoot, '.git');
  
  // Check if source folders exist
  if (!existsSync(githooksDir)) {
    console.log('❌ Error: .githooks folder not found!');
    return false;
  }
  
  if (!existsSync(gatesDir)) {
    console.log('❌ Error: .gates folder not found!');
    return false;
  }
  
  if (!existsSync(gitDir)) {
    console.log('⚠️  Warning: .git folder not found. Skipping hook setup.');
    console.log('   (This is normal if installing dependencies before git init)\n');
    return true;
  }
  
  try {
    // Create directories in .git
    console.log('Creating directories in .git/...');
    const gitHooksDir = join(gitDir, 'hooks');
    const gitScriptsDir = join(gitHooksDir, 'scripts');
    const gitGatesDir = join(gitDir, 'gates');
    
    mkdirSync(gitScriptsDir, { recursive: true });
    mkdirSync(gitGatesDir, { recursive: true });
    
    // Copy hook files
    console.log('Copying hook files...');
    const hookFiles = ['pre-commit', 'pre-commit.cmd', 'pre-push', 'pre-push.cmd', 'commit-msg', 'commit-msg.cmd'];
    
    for (const hook of hookFiles) {
      const src = join(githooksDir, hook);
      const dst = join(gitHooksDir, hook);
      
      if (existsSync(src)) {
        copyFileSync(src, dst);
        
        // Make executable on Unix systems
        if (platform() !== 'win32' && !hook.endsWith('.cmd')) {
          try {
            chmodSync(dst, 0o755);
          } catch (err) {
            console.log(`⚠️  Warning: Could not make ${hook} executable`);
          }
        }
      }
    }
    
    // Copy gate scripts
    console.log('Copying gate scripts...');
    const scriptsDir = join(githooksDir, 'scripts');
    
    if (existsSync(scriptsDir)) {
      const scripts = readdirSync(scriptsDir).filter(f => f.endsWith('.mjs'));
      
      for (const script of scripts) {
        copyFileSync(
          join(scriptsDir, script),
          join(gitScriptsDir, script)
        );
      }
    }
    
    // Copy gates config
    console.log('Copying gates config...');
    const configSrc = join(gatesDir, 'config.json');
    const configDst = join(gitGatesDir, 'config.json');
    
    if (existsSync(configSrc)) {
      copyFileSync(configSrc, configDst);
    }
    
    // Copy config files from .githooks/config/ to .git/
    console.log('Copying ESLint, Prettier, and Gitleaks configs to .git/...');
    const configDir = join(githooksDir, 'config');
    
    if (existsSync(configDir)) {
      // Copy .eslintrc.js
      const eslintSrc = join(configDir, '.eslintrc.js');
      if (existsSync(eslintSrc)) {
        copyFileSync(eslintSrc, join(gitDir, '.eslintrc.js'));
        console.log('  ✓ Copied .eslintrc.js to .git/');
      }
      
      // Copy .prettierrc
      const prettierSrc = join(configDir, '.prettierrc');
      if (existsSync(prettierSrc)) {
        copyFileSync(prettierSrc, join(gitDir, '.prettierrc'));
        console.log('  ✓ Copied .prettierrc to .git/');
      }
    }
    
    // Copy gitleaks config if exists
    const gitleaksConfig = join(projectRoot, '.gitleaks.toml');
    if (existsSync(gitleaksConfig)) {
      copyFileSync(gitleaksConfig, join(gitDir, 'gitleaks.toml'));
      console.log('  ✓ Copied .gitleaks.toml to .git/');
    }
    
    // Delete source folders
    console.log('Cleaning up source folders...');
    rmSync(githooksDir, { recursive: true, force: true });
    rmSync(gatesDir, { recursive: true, force: true });
    
    console.log('\n✅ Git hooks installed successfully!');
    console.log('   Hooks are now active in .git/hooks/');
    console.log('   Config files (.eslintrc.js, .prettierrc, gitleaks.toml) are in .git/');
    console.log('   Source folders (.githooks and .gates) have been removed.\n');
    
    return true;
  } catch (error) {
    console.error('❌ Error setting up git hooks:', error.message);
    return false;
  }
}

// Run setup
setupGitHooks();

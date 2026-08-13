import fs from 'node:fs';
import path from 'node:path';

function copyFileSync(src, dest) {
  try {
    const realSrc = fs.realpathSync(src);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(realSrc, dest);
  } catch (e) {
    console.warn(`[fix-vercel-output] Failed to copy file ${src}: ${e.message}`);
  }
}

function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return;
  try {
    const realSrc = fs.realpathSync(src);
    fs.mkdirSync(dest, { recursive: true });
    const entries = fs.readdirSync(realSrc, { withFileTypes: true });
    for (const entry of entries) {
      const srcPath = path.join(realSrc, entry.name);
      const destPath = path.join(dest, entry.name);
      const realEntryPath = fs.realpathSync(srcPath);
      const stat = fs.statSync(realEntryPath);
      if (stat.isDirectory()) {
        copyDirSync(realEntryPath, destPath);
      } else {
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.copyFileSync(realEntryPath, destPath);
      }
    }
  } catch (e) {
    console.warn(`[fix-vercel-output] Failed to copy dir ${src}: ${e.message}`);
  }
}

function processDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      processDirectory(fullPath);
    } else if (entry.isFile() && entry.name.endsWith('.mjs')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('tslib')) {
        const dirName = path.dirname(fullPath);
        const tslibPathInDir = path.join(dirName, 'tslib.mjs');
        
        if (fs.existsSync(srcTslibEsm)) {
          copyFileSync(srcTslibEsm, tslibPathInDir);
        }

        const updatedContent = content
          .replace(/from\s+["']tslib["']/g, 'from "./tslib.mjs"')
          .replace(/import\(["']tslib["']\)/g, 'import("./tslib.mjs")');

        if (updatedContent !== content) {
          fs.writeFileSync(fullPath, updatedContent, 'utf8');
          console.log(`[fix-vercel-output] Patched tslib import in ${path.relative(rootDir, fullPath)}`);
        }
      }
    }
  }
}

const rootDir = process.cwd();
const srcTslibDir = path.join(rootDir, 'node_modules', 'tslib');
const srcTslibEsm = path.join(srcTslibDir, 'tslib.es6.mjs');

console.log('[fix-vercel-output] Running Vercel output post-processing...');

const functionDirs = [
  path.join(rootDir, '.vercel', 'output', 'functions', '__server.func'),
  path.join(rootDir, '.output', 'server'),
];

for (const funcDir of functionDirs) {
  if (fs.existsSync(funcDir)) {
    // 1. Copy full tslib module to node_modules
    const nodeModulesTslib = path.join(funcDir, 'node_modules', 'tslib');
    copyDirSync(srcTslibDir, nodeModulesTslib);

    // 2. Process all .mjs files and rewrite external tslib imports to local ./tslib.mjs
    processDirectory(funcDir);
  }
}

console.log('[fix-vercel-output] Post-processing completed successfully.');

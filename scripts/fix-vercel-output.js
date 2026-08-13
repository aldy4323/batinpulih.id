import fs from 'node:fs';
import path from 'node:path';

function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

const rootDir = process.cwd();
const srcTslib = path.join(rootDir, 'node_modules', 'tslib');

// Target locations in .vercel/output
const targets = [
  path.join(rootDir, '.vercel', 'output', 'functions', '__server.func', 'node_modules', 'tslib'),
  path.join(rootDir, '.output', 'server', 'node_modules', 'tslib'),
];

for (const targetTslib of targets) {
  const targetParent = path.dirname(targetTslib);
  if (fs.existsSync(targetParent)) {
    console.log(`[fix-vercel-output] Copying full tslib package to ${targetTslib}...`);
    copyDirSync(srcTslib, targetTslib);
    console.log(`[fix-vercel-output] Done copying tslib.`);
  }
}

#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

function removeDir(dirPath) {
  if (fs.existsSync(dirPath)) {
    console.log(`[v0] Removing ${dirPath}...`);
    fs.rmSync(dirPath, { recursive: true, force: true });
    console.log(`[v0] ✓ Removed ${dirPath}`);
  }
}

console.log('[v0] Clearing build caches...');
removeDir(path.join(root, '.next'));
removeDir(path.join(root, '.turbo'));
removeDir(path.join(root, 'node_modules/.cache'));
console.log('[v0] ✓ Build caches cleared. Next build will be clean.');

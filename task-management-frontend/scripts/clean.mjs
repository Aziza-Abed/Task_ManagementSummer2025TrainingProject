import fs from 'fs/promises';
import path from 'path';

const targets = [
  '.angular',
  'dist',
  'coverage',
  'out-tsc',
  'bazel-out',
  'tmp',
  'temp'
];

async function rmrf(p) {
  try {
    await fs.rm(p, { recursive: true, force: true });
    console.log(`Removed: ${p}`);
  } catch (e) {
    console.warn(`Skip (not found): ${p}`);
  }
}

async function main() {
  const root = process.cwd();
  for (const t of targets) {
    const full = path.join(root, t);
    await rmrf(full);
  }
}

main().catch(err => { console.error(err); process.exit(1); });


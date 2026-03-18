import { rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const runtimeDirs = [
  path.join(rootDir, '.agents', 'skills'),
  path.join(rootDir, '.trae', 'skills')
];

async function main() {
  for (const dir of runtimeDirs) {
    await rm(dir, { recursive: true, force: true });
    console.log(`Removed ${dir}`);
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

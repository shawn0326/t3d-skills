import { mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const outputsDir = path.join(rootDir, 'skill-tests', 'outputs');

async function main() {
  await rm(outputsDir, { recursive: true, force: true });
  await mkdir(outputsDir, { recursive: true });
  console.log(`Cleared example outputs in ${outputsDir}`);
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

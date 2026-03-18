import { cp, mkdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const sourceDir = path.join(rootDir, 'skills');

const targetDirs = {
  agents: path.join(rootDir, '.agents', 'skills'),
  trae: path.join(rootDir, '.trae', 'skills')
};

function parseTargets(argv) {
  const equalsArg = argv.find(arg => arg.startsWith('--target='));
  const splitArgIndex = argv.indexOf('--target');

  let target = 'agents';

  if (equalsArg) {
    target = equalsArg.split('=')[1];
  } else if (splitArgIndex !== -1 && argv[splitArgIndex + 1]) {
    target = argv[splitArgIndex + 1];
  }

  if (target === 'all') {
    return ['agents', 'trae'];
  }

  if (!(target in targetDirs)) {
    throw new Error(`Unsupported target "${target}". Use agents, trae, or all.`);
  }

  return [target];
}

async function ensureDirectoryExists(dir) {
  try {
    const info = await stat(dir);
    if (!info.isDirectory()) {
      throw new Error(`Expected directory but found a non-directory path: ${dir}`);
    }
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      throw new Error(`Source directory does not exist: ${dir}`);
    }
    throw error;
  }
}

async function syncToTarget(targetName) {
  const targetDir = targetDirs[targetName];

  await rm(targetDir, { recursive: true, force: true });
  await mkdir(targetDir, { recursive: true });
  await cp(sourceDir, targetDir, { recursive: true });

  console.log(`Synced skills from ${sourceDir} to ${targetDir}`);
}

async function main() {
  await ensureDirectoryExists(sourceDir);
  const targets = parseTargets(process.argv.slice(2));

  for (const target of targets) {
    await syncToTarget(target);
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

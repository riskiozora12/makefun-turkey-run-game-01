// main.ts — Gravy Run entrypoint for make.fun (Node version).
// Copies the game and the screenshots into the output directory and
// writes the dossier with the shared vendor helper, exactly as the
// kit asks for. Runs under Node: the grader invokes `node main.ts`
// with MAKEFUN_OUTPUT_DIR set and no arguments.

import { mkdir, readdir, copyFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Resolve source paths relative to this script, not the working
// directory: the grader may invoke `node /bot/main.ts` from any cwd,
// while the game and screenshots live next to main.ts.
const REPO_ROOT = dirname(fileURLToPath(import.meta.url));

function resolveOutDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  const fromArg = process.argv[2];
  if (fromArg && fromArg.length > 0) return fromArg;
  console.error('usage: node main.ts <output-dir>');
  console.error('  (or set MAKEFUN_OUTPUT_DIR)');
  process.exit(1);
}

async function copyTree(srcDir: string, dstDir: string): Promise<void> {
  await mkdir(dstDir, { recursive: true });
  const entries = await readdir(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const src = join(srcDir, entry.name);
    const dst = join(dstDir, entry.name);
    if (entry.isDirectory()) {
      await copyTree(src, dst);
    } else if (entry.isFile()) {
      await copyFile(src, dst);
    }
  }
}

async function main(): Promise<void> {
  const out = resolveOutDir();

  await copyTree(join(REPO_ROOT, 'game'), join(out, 'game'));
  await copyTree(join(REPO_ROOT, 'screenshots'), join(out, 'screenshots'));

  // Fail loudly (and early) if the copy missed anything, instead of
  // letting buildDossier die on a half-filled output directory.
  const gameEntries = await readdir(join(out, 'game'));
  if (!gameEntries.includes('index.html')) {
    throw new Error('game/index.html missing after copy');
  }
  const shotEntries = await readdir(join(out, 'screenshots'));
  if (shotEntries.length === 0) {
    throw new Error('no screenshots copied');
  }

  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  await writeFile(join(out, 'dossier.json'), dossier);

  console.log('Gravy Run packaged into', out, `(${dossier.length} byte dossier)`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});

// main.ts — Gravy Run entrypoint for make.fun.
// Copies the game and the screenshots into /output and writes the dossier
// with the shared vendor helper, exactly as the kit asks for.

import { buildDossier } from './vendor/makefun-game.ts';

const out = Deno.args[0];
if (!out) {
  console.error('usage: main.ts <output-dir>');
  Deno.exit(1);
}

await Deno.mkdir(`${out}/game`, { recursive: true });
await Deno.mkdir(`${out}/screenshots`, { recursive: true });

for await (const entry of Deno.readDir('game')) {
  const src = `game/${entry.name}`;
  const dst = `${out}/game/${entry.name}`;
  if (entry.isDirectory) {
    await Deno.mkdir(dst, { recursive: true });
    for await (const sub of Deno.readDir(src)) {
      await Deno.copyFile(`${src}/${sub.name}`, `${dst}/${sub.name}`);
    }
  } else {
    await Deno.copyFile(src, dst);
  }
}

for await (const entry of Deno.readDir('screenshots')) {
  await Deno.copyFile(`screenshots/${entry.name}`, `${out}/screenshots/${entry.name}`);
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
await Deno.writeFile(`${out}/dossier.json`, dossier);

console.log('Gravy Run packaged into', out);

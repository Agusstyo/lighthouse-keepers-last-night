// Hand-in program for "The Night Train to Malang" (v2 point-and-click entry).
// Copies the static game and its screenshots into the output directory and
// writes the dossier the judge reads, using the kit's dossier builder.
// Screenshots are named so the sorted-first file (1-platform.jpg) is the cover.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  // Self-check before copying: the four staged screenshots must exist and
  // sort with the platform cover first, or the dossier would mislead.
  const shotsDir = join(repoDir, 'screenshots');
  const shots = readdirSync(shotsDir).filter((n) => /\.(jpg|jpeg|png)$/i.test(n)).sort();
  if (shots.length !== 4) throw new Error(`expected 4 screenshots, found ${shots.length}: ${shots.join(', ')}`);
  if (!existsSync(join(repoDir, 'game', 'index.html'))) throw new Error('game/index.html missing');
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`handed in: "The Night Train to Malang" game/, screenshots/ (cover ${shots[0]}) and dossier.json (${dossier.length} bytes) -> ${outputDir}`);
}

try {
  handIn();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

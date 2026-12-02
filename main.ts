// Compound Chain — the hand-in program (Node 22, standard library only).
//
// It copies this repository's game/ and screenshots/ into the output directory
// and writes /output/dossier.json, the summary the judge reads, using the
// vendored make.fun dossier library. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output directory is treated as a volume the grader mounts: this program
// empties only its CONTENTS, never the directory itself.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's own caps (from the house template best-game-01, gate.json).
// Only text_max_bytes shapes the dossier bytes; the rest refuse an entry the
// scorer would refuse anyway, so a local run fails loudly before submission.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Empty a directory's contents, leaving the directory itself in place. */
function emptyContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

/** Every path under game/ that would break the gate, in plain words. */
function gameProblems(): string[] {
  const problems: string[] = [];
  const root = join(here, "game");
  if (!existsSync(root)) return ["game/ is missing"];
  let entries = 0;
  let bytes = 0;
  const walk = (dir: string, rel: string): void => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const shown = rel === "" ? name : `${rel}/${name}`;
      entries += 1;
      const stat = lstatSync(path);
      if (!stat.isFile() && !stat.isDirectory()) {
        problems.push(`game/${shown} is not a plain file or directory`);
        continue;
      }
      if (Buffer.byteLength(shown) > GAME_PATH_MAX_BYTES) {
        problems.push(`game/${shown} has a path over ${GAME_PATH_MAX_BYTES} bytes`);
      }
      if (stat.isDirectory()) walk(path, shown);
      else bytes += stat.size;
    }
  };
  walk(root, "");
  if (entries > caps.game_max_files) problems.push(`game/ has ${entries} entries (max ${caps.game_max_files})`);
  if (bytes > caps.game_max_bytes) problems.push(`game/ totals ${bytes} bytes (max ${caps.game_max_bytes})`);
  const index = join(root, "index.html");
  if (!existsSync(index)) problems.push("game/index.html is missing");
  else if (lstatSync(index).size > INDEX_HTML_MAX_BYTES) problems.push(`game/index.html is over ${INDEX_HTML_MAX_BYTES} bytes`);
  return problems;
}

/** Every screenshot problem the gate would report, in plain words. */
function shotProblems(): string[] {
  const problems: string[] = [];
  const dir = join(here, "screenshots");
  if (!existsSync(dir)) return ["screenshots/ is missing"];
  const shots = readdirSync(dir).filter((n) => !n.startsWith(".")).sort();
  if (shots.length === 0) problems.push("screenshots/ holds no image");
  if (shots.length > Math.min(caps.screenshots.max, DOSSIER_MAX_IMAGES)) {
    problems.push(`screenshots/ has ${shots.length} images (max ${caps.screenshots.max})`);
  }
  const maxBytes = Math.min(caps.screenshots.max_bytes, DOSSIER_MAX_BYTES);
  for (const name of shots) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) problems.push(`screenshots/${name} has an invalid name`);
    if (lstatSync(join(dir, name)).size > maxBytes) problems.push(`screenshots/${name} is over ${maxBytes} bytes`);
  }
  return problems;
}

const early = [...gameProblems(), ...shotProblems()];
if (early.length > 0) {
  console.error(`main.ts: refusing to build a dossier that the gate would reject:\n${early.map((p) => `  ${p}`).join("\n")}`);
  process.exitCode = 1;
} else {
  emptyContents(outDir);
  cpSync(join(here, "game"), join(outDir, "game"), { recursive: true });
  cpSync(join(here, "screenshots"), join(outDir, "screenshots"), { recursive: true });
  try {
    const dossier = buildDossier(outDir, caps);
    writeFileSync(join(outDir, "dossier.json"), dossier);
    console.log(`main.ts: wrote ${join(outDir, "dossier.json")} (${Buffer.byteLength(dossier)} bytes)`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}

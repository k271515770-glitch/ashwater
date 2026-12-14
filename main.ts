// Copies the game and screenshot inputs into the output directory and writes the dossier there.
// If the dossier builder refuses the inputs, this entrypoint reports readable audit reasons and exits with code 1.

import {
  closeSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const INDEX_MAX_BYTES = 1_048_576;
const SCREENSHOT_MAX_BYTES = 262_144;
const GAME_MAX_ENTRIES = 993;
const GAME_MAX_BYTES = 50_331_648;
const GAME_PATH_MAX_BYTES = 1_000;

function resolveOutDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR || '/output';
}

function copyInputs(root: string, outDir: string): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(root, 'game'), join(outDir, 'game'), { recursive: true });

  const screenshotsOut = join(outDir, 'screenshots');
  mkdirSync(screenshotsOut, { recursive: true });

  const screenshotsIn = join(root, 'screenshots');
  if (existsSync(screenshotsIn)) {
    cpSync(screenshotsIn, screenshotsOut, { recursive: true });
  }
}

function caps(): DossierCaps {
  return {
    text_max_bytes: 163840,
    screenshots: {
      max: 4,
      max_bytes: SCREENSHOT_MAX_BYTES,
    },
    game_max_files: GAME_MAX_ENTRIES,
    game_max_bytes: GAME_MAX_BYTES,
    game_path_max_bytes: GAME_PATH_MAX_BYTES,
  };
}

function imageType(path: string): 'PNG' | 'JPEG' | null {
  const header = Buffer.alloc(8);
  const fd = openSync(path, 'r');

  try {
    const bytesRead = readSync(fd, header, 0, header.length, 0);

    if (
      bytesRead >= 8 &&
      header[0] === 0x89 &&
      header[1] === 0x50 &&
      header[2] === 0x4e &&
      header[3] === 0x47 &&
      header[4] === 0x0d &&
      header[5] === 0x0a &&
      header[6] === 0x1a &&
      header[7] === 0x0a
    ) {
      return 'PNG';
    }

    if (bytesRead >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
      return 'JPEG';
    }

    return null;
  } finally {
    closeSync(fd);
  }
}

function auditIndex(gameDir: string, reasons: string[]): void {
  const indexPath = join(gameDir, 'index.html');

  try {
    const info = statSync(indexPath);

    if (!info.isFile()) {
      reasons.push('game/index.html is not a regular file (it is a directory or another entry type).');
    } else if (info.size > INDEX_MAX_BYTES) {
      reasons.push(
        `game/index.html is ${info.size} bytes, over the ${INDEX_MAX_BYTES}-byte limit.`,
      );
    }
  } catch {
    reasons.push('game/index.html is missing or cannot be inspected.');
  }
}

function auditScreenshots(root: string, reasons: string[]): void {
  const screenshotsDir = join(root, 'screenshots');
  let entries;

  try {
    entries = readdirSync(screenshotsDir, { withFileTypes: true });
  } catch {
    reasons.push('screenshots/ is missing or cannot be read.');
    return;
  }

  const files = entries.filter((entry) => !entry.isDirectory());

  if (files.length === 0) {
    reasons.push('screenshots/ is empty.');
    return;
  }

  if (files.length > 4) {
    reasons.push(`screenshots/ has ${files.length} files, over the 4-file limit.`);
  }

  for (const file of files) {
    const fullPath = join(screenshotsDir, file.name);
    let size: number;

    try {
      size = statSync(fullPath).size;
    } catch {
      reasons.push(`screenshots/${file.name} cannot be inspected.`);
      continue;
    }

    if (size > SCREENSHOT_MAX_BYTES) {
      reasons.push(
        `screenshots/${file.name} is ${size} bytes, over the ${SCREENSHOT_MAX_BYTES}-byte limit.`,
      );
    }

    try {
      if (imageType(fullPath) === null) {
        reasons.push(`screenshots/${file.name} is not PNG or JPEG according to its first bytes.`);
      }
    } catch {
      reasons.push(`screenshots/${file.name} cannot be read to check its image type.`);
    }
  }
}

function auditGame(root: string, reasons: string[]): void {
  const gameDir = join(root, 'game');
  const pendingDirectories = [gameDir];
  let entryCount = 0;
  let totalBytes = 0;

  while (pendingDirectories.length > 0) {
    const directory = pendingDirectories.pop() as string;
    let entries;

    try {
      entries = readdirSync(directory, { withFileTypes: true });
    } catch {
      reasons.push(`game/ cannot be read at ${relative(gameDir, directory) || '.'}.`);
      continue;
    }

    for (const entry of entries) {
      entryCount += 1;

      const fullPath = join(directory, entry.name);
      const gamePath = relative(gameDir, fullPath).split(sep).join('/');
      const gamePathBytes = Buffer.byteLength(gamePath, 'utf8');

      if (gamePathBytes > GAME_PATH_MAX_BYTES) {
        reasons.push(
          `game/${gamePath} has a ${gamePathBytes}-byte path, over the ${GAME_PATH_MAX_BYTES}-byte limit.`,
        );
      }

      let info;

      try {
        info = lstatSync(fullPath);
      } catch {
        reasons.push(`game/${gamePath} cannot be inspected.`);
        continue;
      }

      if (info.isSymbolicLink()) {
        reasons.push(`game/${gamePath} is a symlink; symlinks are not allowed under game/.`);
        continue;
      }

      if (info.isDirectory()) {
        pendingDirectories.push(fullPath);
        continue;
      }

      totalBytes += info.size;
    }
  }

  if (entryCount > GAME_MAX_ENTRIES) {
    reasons.push(`game/ has ${entryCount} entries, over the ${GAME_MAX_ENTRIES}-entry limit.`);
  }

  if (totalBytes > GAME_MAX_BYTES) {
    reasons.push(`game/ has ${totalBytes} bytes, over the ${GAME_MAX_BYTES}-byte limit.`);
  }
}

function auditRefusals(root: string): string[] {
  const reasons: string[] = [];
  const gameDir = join(root, 'game');

  auditIndex(gameDir, reasons);
  auditScreenshots(root, reasons);
  auditGame(root, reasons);

  return reasons;
}

function main(): void {
  const root = fileURLToPath(new URL('.', import.meta.url));
  const outDir = resolveOutDir();

  try {
    copyInputs(root, outDir);
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps()));
  } catch (error) {
    if (!(error instanceof DossierError)) {
      throw error;
    }

    const reasons = auditRefusals(root);

    if (reasons.length === 0) {
      reasons.push(error.message || 'The dossier builder refused the inputs.');
    }

    for (const reason of reasons) {
      console.error(`Dossier refused: ${reason}`);
    }

    process.exitCode = 1;
  }
}

main();

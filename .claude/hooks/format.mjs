// PostToolUse-Hook für Edit und Write: formatiert die geänderte Datei mit Prettier.
// Ein Fehler (Exit 1) wird nur gemeldet und blockiert nichts.
// Dateien außerhalb des Repos bleiben unberührt. Für alle anderen gelten
// .prettierignore und --ignore-unknown, weil Prettier im Repo-Wurzelverzeichnis läuft.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
const PRETTIER = join(REPO, 'node_modules', 'prettier', 'bin', 'prettier.cjs');

try {
  const eingabe = JSON.parse(readFileSync(0, 'utf8'));
  const datei = resolve(eingabe.cwd ?? REPO, eingabe.tool_input.file_path);
  const imRepo = relative(REPO, datei);

  if (!imRepo.startsWith('..') && !isAbsolute(imRepo)) {
    execFileSync(process.execPath, [PRETTIER, '--write', '--ignore-unknown', '--log-level=warn', datei], {
      cwd: REPO,
      stdio: ['ignore', 'ignore', 'inherit'],
    });
  }
} catch (fehler) {
  console.error(`Formatieren fehlgeschlagen: ${fehler.message}`);
  process.exit(1);
}

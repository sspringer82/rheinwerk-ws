// PreToolUse-Hook für Edit und Write: blockiert Änderungen in fixtures/.
// Exit 0 erlaubt die Änderung, Exit 2 blockiert sie und gibt stderr an Claude zurück.
// Groß- und Kleinschreibung zählt nicht, weil Windows sie im Pfad nicht unterscheidet.
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
const IN_FIXTURES = /^fixtures([\\/]|$)/i;

try {
  const eingabe = JSON.parse(readFileSync(0, 'utf8'));
  const datei = resolve(eingabe.cwd ?? REPO, eingabe.tool_input.file_path);
  if (!IN_FIXTURES.test(relative(REPO, datei))) process.exit(0);

  console.error(
    `Änderung an ${datei} blockiert: fixtures/ enthält die Referenzwerte für die Tests und darf nicht angepasst werden. ` +
      'Wenn ein Test rot ist, liegt der Fehler im Code, nicht in den Referenzwerten.',
  );
} catch (fehler) {
  // Unlesbare Eingabe wird wie eine verbotene Änderung behandelt.
  console.error(`Änderung blockiert, Eingabe des Hooks nicht lesbar: ${fehler.message}`);
}

process.exit(2);

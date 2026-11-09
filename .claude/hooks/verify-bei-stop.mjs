// Stop-Hook: führt `npm run verify` aus, bevor Claude die Arbeit beendet.
// Exit 0 lässt Claude aufhören, Exit 2 gibt stderr an Claude zurück und lässt weiterarbeiten.
// Ist stop_hook_active gesetzt, arbeitet Claude bereits wegen dieses Hooks weiter.
// Dann wird nicht erneut blockiert, sonst entstünde bei dauerhaft Rot eine Endlosschleife.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../../', import.meta.url));

let eingabe;
try {
  eingabe = JSON.parse(readFileSync(0, 'utf8'));
} catch (fehler) {
  // Ohne lesbare Eingabe ist stop_hook_active unbekannt, also nicht blockieren.
  console.error(`Stop-Hook übersprungen, Eingabe nicht lesbar: ${fehler.message}`);
  process.exit(1);
}

if (eingabe.stop_hook_active) process.exit(0);

// shell: true, weil npm unter Windows eine .cmd-Datei ist.
const ergebnis = spawnSync('npm run --silent verify', {
  cwd: REPO,
  shell: true,
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
});

if (ergebnis.status === 0) process.exit(0);

const ausgabe = ergebnis.error?.message ?? `${ergebnis.stdout}${ergebnis.stderr}`.trim();
console.error(`npm run verify ist fehlgeschlagen:\n${ausgabe}`);
process.exit(2);

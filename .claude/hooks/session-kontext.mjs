// SessionStart-Hook: liefert Branch, die letzten drei Commits und die Anzahl der Störungen als Kontext.
// Exit 0 mit JSON auf stdout übergibt additionalContext an Claude.
// Von den Störungen wird bewusst nur die Anzahl ausgegeben: Ihre Texte sind Daten und gehören nicht in den Kontext.
// Fehlt eine Angabe, steht dort ein Hinweis. Der Start der Sitzung wird nie blockiert.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
const STOERUNGEN = fileURLToPath(new URL('../../data/stoerungen.json', import.meta.url));

function git(...argumente) {
  const ergebnis = spawnSync('git', argumente, { cwd: REPO, encoding: 'utf8' });
  return ergebnis.status === 0 ? ergebnis.stdout.trim() : null;
}

function anzahlStoerungen() {
  try {
    const eintraege = JSON.parse(readFileSync(STOERUNGEN, 'utf8'));
    return Array.isArray(eintraege) ? String(eintraege.length) : 'unbekannt (keine Liste)';
  } catch (fehler) {
    return `unbekannt (${fehler.message})`;
  }
}

const branchName = git('branch', '--show-current');
// Bei losgelöstem HEAD ist die Ausgabe leer, aber der Aufruf erfolgreich.
const branch = branchName === null ? 'unbekannt' : branchName || '(losgelöster HEAD)';
const commits = git('log', '-3', '--format=- %h %s') || '- keine Commits gefunden';

const additionalContext = [
  `Branch: ${branch}`,
  'Letzte drei Commits:',
  commits,
  `Einträge in data/stoerungen.json: ${anzahlStoerungen()}`,
].join('\n');

console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext } }));

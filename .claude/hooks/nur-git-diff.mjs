// PreToolUse-Hook des Subagenten reviewer: lässt nur einfache `git diff`-Aufrufe zu.
// Exit 0 erlaubt den Befehl, Exit 2 blockiert ihn.
// Die Optionen sind eine Positivliste, weil `git diff` sonst schreiben (--output)
// oder fremde Programme starten (--ext-diff) kann, auch in abgekürzter Form.
import { readFileSync } from 'node:fs';

const ERLAUBTE_OPTIONEN =
  /^(--|--stat|--name-only|--name-status|--numstat|--function-context|-w|-U\d+|--unified=\d+)$/;
const REVISION_ODER_PFAD = /^[\p{L}\p{N}_.\/~^:][\p{L}\p{N}_.\/~^:@-]*$/u;

function istErlaubt(befehl) {
  // Nur an Leerzeichen trennen: Ein Zeilenumbruch würde einen zweiten Befehl einleiten.
  const [git, diff, ...argumente] = befehl.trim().split(/[ \t]+/);
  if (git !== 'git' || diff !== 'diff') return false;
  return argumente.every(
    (argument) => ERLAUBTE_OPTIONEN.test(argument) || REVISION_ODER_PFAD.test(argument),
  );
}

try {
  const eingabe = JSON.parse(readFileSync(0, 'utf8'));
  if (istErlaubt(eingabe.tool_input.command)) process.exit(0);
} catch {
  // Unlesbare Eingabe wird wie ein verbotener Befehl behandelt.
}

console.error('Der Subagent reviewer darf nur einfache git-diff-Befehle ausführen.');
process.exit(2);

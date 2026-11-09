# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Beispielprojekt für den Online-Kurs „Claude Code in der Praxis“. Alle Züge, Orte und Daten sind erfunden.

## Prüfen

- Standard ist `npm run verify`: Es gibt bewusst nur Fehler aus, um das Kontextfenster zu schonen. Teilweise mit `npm run verify -- test` (auch `typecheck`, `lint`).
- Einzelner Test: `npx vitest run shared/zeit.test.ts -t "<Testname>"`.
- `npm run test:lang` (`test/*.langsam.test.ts`, etwa eine Minute) ist weder in `npm test` noch in `verify` enthalten. Bei Änderungen an der Zeitlogik zusätzlich ausführen.
- `npm run stop` beendet hängengebliebene Server, vor allem unter Windows. Die Ports 3001 und 5173 müssen frei sein.

## Neue Anzeigen

Jede Anzeige folgt diesen vier Regeln:

1. Sie liegt in `src/anzeigen/<name>.tsx`.
2. Man wählt sie mit `?ansicht=<name>`.
3. Ihr Wurzelelement hat `data-testid="anzeige-<name>"`.
4. Sie wird in `docs/anzeigen.md` eingetragen.

## Fachliches

- Der Betriebstag läuft über Mitternacht. Uhrzeiten nie als HH:MM-Text oder Kalenderminuten vergleichen oder subtrahieren, sondern über `betriebsMinuten()` aus `shared/tafel.ts`.
- Maßgeblich sind die erwartete Zeit (`plan` plus `verspaetung`) und das aktuelle Gleis (`gleisNeu`, sonst `gleis`).
- Zugnummern kommen mehrfach vor. Eindeutig ist ein Zug nur über `zug` und `plan`.
- Die Tafel läuft auf einer simulierten Uhr, nicht auf der Systemzeit.

## Betrieb

- Der Server liest `data/*.json` nur einmal beim Start. Nach Änderungen an den Daten den Server neu starten.
- `npm run check-setup` legt `.env` an und kopiert Kursmaterial nach `../cc-abfahrtstafel-doku`, also außerhalb des Repos.

## Weiterlesen

- `docs/datenfluss.md`: Weg von `data/` bis zur Fallblatt-Anzeige, inklusive Sonntagsregeln.
- `specs/anschluss.md`: Regeln und Testfälle der Anschluss-Prüfung.

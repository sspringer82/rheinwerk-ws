---
name: neue-anzeige
description: Legt eine neue Anzeige der Abfahrtstafel an, nach dem Muster der Gleisansicht (`?ansicht=<name>`). Verwenden, wenn eine zusätzliche Ansicht oder Anzeige gebaut werden soll.
argument-hint: <name> <kurze Beschreibung>
---

# Neue Anzeige

Argumente: `$ARGUMENTS`

Das erste Wort ist der Name der Anzeige, der Rest die Beschreibung. Fehlt eines von beiden, frage nach, bevor du etwas anlegst. Der Name steht klein und ohne Leerzeichen, weil er in der URL und im Dateinamen vorkommt. Gibt es `src/anzeigen/<name>.tsx` schon, brich ab und frage nach.

Vorlage ist die Gleisansicht: `src/anzeigen/gleis.tsx` und `src/anzeigen/gleis.test.tsx`. Lies beide zuerst.

## Konventionen

Jede Anzeige erfüllt diese vier Regeln aus der `CLAUDE.md`:

1. Sie liegt in `src/anzeigen/<name>.tsx`.
2. Man wählt sie mit `?ansicht=<name>`.
3. Ihr Wurzelelement hat `data-testid="anzeige-<name>"`, in jedem Zweig, also auch beim Hinweis auf einen fehlenden Parameter.
4. Sie wird in `docs/anzeigen.md` eingetragen.

Fürs Frontend gilt `.claude/rules/frontend.md`:

- Text auf der Tafel immer über `Fallblatt` aus `src/Fallblatt.tsx` ausgeben, nie als einfachen Text im JSX. Die Gleisansicht hält das noch nicht überall ein (`<h1>`, `<p>Gleis …</p>`, `SONNTAG`, Hinweistext). Diese Stellen nicht übernehmen.
- Farben nur über die CSS-Variablen aus `src/styles.css`, etwa `var(--akzent)`.

Fachlich gilt:

- Uhrzeiten nie als HH:MM-Text oder Kalenderminuten vergleichen oder subtrahieren, sondern über `betriebsMinuten()` aus `shared/tafel.ts`. Der Betriebstag läuft über Mitternacht.
- Maßgeblich sind die erwartete Zeit (`erwartet`) und das aktuelle Gleis (`gleisNeu`, sonst `gleis`; dafür gibt es `aktuellesGleis()` in `shared/anschluss.ts`).
- Ein Zug ist nur über `zug` und `plan` eindeutig.
- Die Uhr ist simuliert. Die Zeit kommt aus `useTafel()`, nie aus `Date`.

## Schritte

1. **Komponente anlegen:** `src/anzeigen/<name>.tsx` mit dem Export `<Name>` (Name mit großem Anfangsbuchstaben). Die Daten kommen aus `useTafel()`, die Tabelle aus `Zeilen` in `src/App.tsx`. Das Wurzelelement ist `<main className="tafel" data-testid="anzeige-<name>">`.
2. **Registrieren:** Die Anzeige in `src/Ansicht.tsx` an `gewaehlteAnsicht(...) === '<name>'` hängen. Ohne passendes `ansicht` bleibt `<App />` der Standard. Bei mehr als einer Zusatzanzeige die Verzweigung lesbar halten, etwa mit `switch`.
3. **URL-Parameter (nur falls nötig):** Auslesen als reine Funktion über den Suchstring in `src/anzeige.ts`, wie `gewaehltesGleis()`. Fehlt ein Pflichtparameter, zeigt die Anzeige einen Hinweis mit Beispiel-URL statt einer leeren Tafel.
4. **Serverfilter (nur falls nötig):** Parameter in `abfrageSchema` in `server/app.ts` ergänzen und in `src/useTafel.ts` per `encodeURIComponent` an die URL hängen. Dazu Tests in `server/app.test.ts` schreiben und `docs/datenfluss.md` anpassen.
5. **Stile (nur falls nötig):** Klassen in `src/styles.css` ergänzen, keine Inline-Farben.
6. **Tests:** `src/anzeigen/<name>.test.tsx` nach dem Muster von `gleis.test.tsx`: `window` per `vi.stubGlobal` setzen und `<Ansicht />` mit `renderToStaticMarkup` rendern. Mindestens abdecken:
   - Mit `?ansicht=<name>` erscheint `data-testid="anzeige-<name>"`.
   - Ohne `ansicht` erscheint weiter die Abfahrtstafel.
   - Fehlende oder leere Parameter führen zum Hinweis, falls die Anzeige welche braucht.
   - Das Verhalten aus der Beschreibung.
7. **Dokumentieren:** In `docs/anzeigen.md` eine Tabellenzeile `| <name> | <Beschreibung, bei Parametern mit Beispiel-URL> |` ergänzen.

## Abschluss

Führe `npm run verify` aus. Der Befehl gibt nur Fehler aus. Behebe jeden Fehler und führe ihn erneut aus, bis er grün durchläuft. Erst dann ist die Anzeige fertig. Hast du an der Zeitlogik etwas geändert, führe zusätzlich `npm run test:lang` aus.

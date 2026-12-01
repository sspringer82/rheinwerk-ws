// Bewertet, ob ein Umstieg von einer Ankunft auf eine Abfahrt klappt.
// Sonntagsfahrplan gibt es in Version 1 nicht.

import { betriebsMinuten } from './tafel.ts';
import type { Abfahrt, AnschlussBewertung, AnschlussErgebnis, Ankunft, Umstiegszeiten } from './types.ts';
import { addiereMinuten } from './zeit.ts';

/** Zugnummern kommen mehrfach vor, erst mit der Planzeit ist ein Zug eindeutig. */
export function zugSchluessel(zug: { zug: string; plan: string }): string {
  return `${zug.zug}@${zug.plan}`;
}

export function findeZug<T extends { zug: string; plan: string }>(liste: T[], schluessel: string): T | undefined {
  return liste.find((zug) => zugSchluessel(zug) === schluessel);
}

function erwarteteMinuten(zug: { plan: string; verspaetung: number }): number {
  return betriebsMinuten(zug.plan) + zug.verspaetung;
}

function erwarteteZeit(zug: { plan: string; verspaetung: number }): string {
  return zug.verspaetung > 0 ? addiereMinuten(zug.plan, zug.verspaetung) : zug.plan;
}

export function umstiegszeit(gleisA: string, gleisB: string, umstiegszeiten: Umstiegszeiten): number {
  const { bahnsteige, minuten } = umstiegszeiten;
  if (gleisA === gleisB) return minuten.gleichesGleis;
  const gleicherBahnsteig = bahnsteige.some((bahnsteig) => bahnsteig.includes(gleisA) && bahnsteig.includes(gleisB));
  return gleicherBahnsteig ? minuten.gleicherBahnsteig : minuten.andererBahnsteig;
}

export function bewerteAnschluss(
  ankunft: Ankunft,
  abfahrt: Abfahrt,
  umstiegszeiten: Umstiegszeiten,
): AnschlussBewertung {
  const gleisAnkunft = ankunft.gleis;
  const gleisAbfahrt = abfahrt.gleisNeu ?? abfahrt.gleis;
  const benoetigt = umstiegszeit(gleisAnkunft, gleisAbfahrt, umstiegszeiten);
  const reserve = erwarteteMinuten(abfahrt) - erwarteteMinuten(ankunft) - benoetigt;

  let ergebnis: AnschlussErgebnis = 'schaffst du';
  if (reserve < 0) ergebnis = 'verpasst';
  else if (reserve < 2) ergebnis = 'knapp';

  return {
    ergebnis,
    reserve,
    umstiegszeit: benoetigt,
    ankunftErwartet: erwarteteZeit(ankunft),
    abfahrtErwartet: erwarteteZeit(abfahrt),
    gleisAnkunft,
    gleisAbfahrt,
  };
}

const ANSCHLUSS_FENSTER_MINUTEN = 60;

/** Abfahrten mit Planzeit ab der Planankunft bis 60 Minuten danach. */
export function anschluesseZu(ankunft: Ankunft, abfahrten: Abfahrt[]): Abfahrt[] {
  const beginn = betriebsMinuten(ankunft.plan);
  const ende = beginn + ANSCHLUSS_FENSTER_MINUTEN;
  return abfahrten
    .filter((abfahrt) => {
      const plan = betriebsMinuten(abfahrt.plan);
      return beginn <= plan && plan <= ende;
    })
    .sort((a, b) => betriebsMinuten(a.plan) - betriebsMinuten(b.plan));
}

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { anschluesseZu, bewerteAnschluss, findeZug, zugSchluessel } from './anschluss.ts';
import type { Abfahrt, AnschlussErgebnis, Ankunft, Umstiegszeiten } from './types.ts';

const umstiegszeiten: Umstiegszeiten = JSON.parse(
  readFileSync(new URL('../data/umstiegszeiten.json', import.meta.url), 'utf8'),
);

const ankunft = (zug: string, plan: string, verspaetung: number, gleis: string): Ankunft => ({
  zug,
  von: 'Herkunft',
  plan,
  gleis,
  verspaetung,
});

const abfahrt = (zug: string, plan: string, verspaetung: number, gleis: string, gleisNeu?: string): Abfahrt => ({
  zug,
  ziel: 'Ziel',
  via: [],
  plan,
  gleis,
  verspaetung,
  ...(gleisNeu !== undefined && { gleisNeu }),
});

describe('bewerteAnschluss', () => {
  // Testfälle aus specs/anschluss.md
  const faelle: [number, Ankunft, Abfahrt, number, number, AnschlussErgebnis][] = [
    [1, ankunft('FX 704', '09:29', 10, '3'), abfahrt('S 2', '09:27', 20, '11'), 6, 2, 'schaffst du'],
    [2, ankunft('FX 711', '23:44', 7, '2'), abfahrt('FX 519', '23:51', 4, '1'), 3, 1, 'knapp'],
    [3, ankunft('RE 141', '16:23', 11, '6'), abfahrt('RE 41', '16:36', 0, '6'), 2, 0, 'knapp'],
    [4, ankunft('RE 136', '11:23', 15, '6'), abfahrt('RE 36', '11:36', 3, '6'), 2, -1, 'verpasst'],
    [5, ankunft('RE 144', '19:23', 4, '6'), abfahrt('RE 44', '19:36', 0, '6', '7'), 6, 3, 'schaffst du'],
    [6, ankunft('RE 112', '23:49', 1, '6'), abfahrt('RE 79', '23:58', 5, '5'), 3, 10, 'schaffst du'],
  ];

  it.each(faelle)('Testfall %i', (_nr, an, ab, umstieg, reserve, ergebnis) => {
    expect(bewerteAnschluss(an, ab, umstiegszeiten)).toMatchObject({ umstiegszeit: umstieg, reserve, ergebnis });
  });

  it('liefert erwartete Zeiten und Gleise', () => {
    expect(bewerteAnschluss(ankunft('RE 1', '23:55', 3, '11'), abfahrt('RB 2', '00:02', 1, '12', '4'), umstiegszeiten)).toMatchObject({
      ankunftErwartet: '23:58',
      abfahrtErwartet: '00:03',
      gleisAnkunft: '11',
      gleisAbfahrt: '4',
    });
  });

  it('meldet „verpasst“, wenn der Anschluss vor der Ankunft abfährt', () => {
    expect(bewerteAnschluss(ankunft('RE 1', '10:00', 10, '1'), abfahrt('RB 2', '10:05', 0, '1'), umstiegszeiten)).toMatchObject({
      reserve: -7,
      ergebnis: 'verpasst',
    });
  });
});

describe('zugSchluessel und findeZug', () => {
  it('bestimmt einen Zug über Nummer und Planzeit', () => {
    const liste = [ankunft('RE 1', '10:00', 0, '1'), ankunft('RE 1', '12:00', 0, '2')];
    expect(zugSchluessel(liste[1])).toBe('RE 1@12:00');
    expect(findeZug(liste, 'RE 1@12:00')).toBe(liste[1]);
    expect(findeZug(liste, 'RE 1@13:00')).toBeUndefined();
  });
});

describe('anschluesseZu', () => {
  it('liefert Abfahrten ab der Planankunft bis 60 Minuten danach, einschließlich der Grenzen', () => {
    const abfahrten = ['09:59', '10:00', '10:30', '11:00', '11:01'].map((plan) => abfahrt('RB 2', plan, 0, '1'));
    expect(anschluesseZu(ankunft('RE 1', '10:00', 0, '1'), abfahrten).map((a) => a.plan)).toEqual(['10:00', '10:30', '11:00']);
  });

  it('sortiert über Mitternacht nach Betriebstag', () => {
    const abfahrten = ['00:20', '23:40', '00:05', '23:59'].map((plan) => abfahrt('RB 2', plan, 0, '1'));
    expect(anschluesseZu(ankunft('RE 1', '23:30', 0, '1'), abfahrten).map((a) => a.plan)).toEqual([
      '23:40',
      '23:59',
      '00:05',
      '00:20',
    ]);
  });
});

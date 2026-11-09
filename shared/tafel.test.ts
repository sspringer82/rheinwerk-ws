import { describe, expect, it } from 'vitest';
import { faehrtSonntags, naechsteAnkuenfte } from './tafel.ts';
import type { Abfahrt, Ankunft } from './types.ts';

const abfahrt = (zug: string, plan: string, verspaetung = 0): Abfahrt => ({
  zug,
  ziel: 'Seeburg',
  via: [],
  plan,
  gleis: '1',
  verspaetung,
});

describe('faehrtSonntags', () => {
  it('lässt Regionalbahnen den ganzen Tag ausfallen', () => {
    expect(faehrtSonntags(abfahrt('RB 40', '05:22'))).toBe(false);
    expect(faehrtSonntags(abfahrt('RB 70', '23:56'))).toBe(false);
  });

  it('lässt S-Bahnen erst ab 08:00 fahren', () => {
    expect(faehrtSonntags(abfahrt('S 1', '07:59'))).toBe(false);
    expect(faehrtSonntags(abfahrt('S 1', '08:00'))).toBe(true);
  });

  it('richtet sich bei S-Bahnen nach dem Plan, nicht nach der Verspätung', () => {
    expect(faehrtSonntags(abfahrt('S 2', '07:58', 5))).toBe(false);
  });

  it('lässt alle anderen Züge wie werktags fahren', () => {
    expect(faehrtSonntags(abfahrt('RE 10', '05:08'))).toBe(true);
    expect(faehrtSonntags(abfahrt('FX 500', '05:12'))).toBe(true);
  });
});

describe('naechsteAnkuenfte', () => {
  const ankunft = (zug: string, plan: string, verspaetung = 0): Ankunft => ({
    zug,
    von: 'Grünau',
    plan,
    gleis: '8',
    verspaetung,
  });

  it('übernimmt den Herkunftsort in die Ortsspalte und berechnet die erwartete Zeit', () => {
    expect(naechsteAnkuenfte([ankunft('RE 1', '12:00', 3)], '11:00', 1)).toEqual([
      { zug: 'RE 1', ziel: 'Grünau', via: [], plan: '12:00', erwartet: '12:03', gleis: '8', verspaetung: 3 },
    ]);
  });

  it('sortiert nach erwarteter Zeit, nicht nach Plan', () => {
    const zeilen = naechsteAnkuenfte([ankunft('RE 1', '12:00', 10), ankunft('RE 2', '12:05')], '11:00', 2);
    expect(zeilen.map((z) => z.zug)).toEqual(['RE 2', 'RE 1']);
  });

  it('lässt nur Züge weg, deren erwartete Ankunft vorbei ist', () => {
    const zeilen = naechsteAnkuenfte([ankunft('RE 1', '11:50'), ankunft('RE 2', '11:50', 15)], '12:00', 10);
    expect(zeilen.map((z) => z.zug)).toEqual(['RE 2']);
  });

  it('führt eine auf nach Mitternacht verspätete Ankunft hinter denen vor Mitternacht', () => {
    const zeilen = naechsteAnkuenfte([ankunft('RB 170', '23:53', 8), ankunft('RE 112', '23:58')], '23:59', 10);
    expect(zeilen.map((z) => z.erwartet)).toEqual(['00:01']);
    const spaeter = naechsteAnkuenfte([ankunft('RB 170', '23:53', 8), ankunft('RE 112', '23:58')], '23:46', 10);
    expect(spaeter.map((z) => z.zug)).toEqual(['RE 112', 'RB 170']);
  });

  it('kürzt auf die gewünschte Anzahl', () => {
    expect(naechsteAnkuenfte([ankunft('RE 1', '12:00'), ankunft('RE 2', '12:05')], '11:00', 1)).toHaveLength(1);
  });
});

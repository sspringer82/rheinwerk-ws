import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AnschlussDaten } from '../../shared/types.ts';
import { Ansicht } from '../Ansicht.tsx';
import { istSonntag } from '../anzeige.ts';

const anschlussDaten: AnschlussDaten = {
  ankuenfte: [
    { zug: 'RB 170', von: 'Grünau', plan: '23:53', gleis: '8', verspaetung: 8 },
    { zug: 'RE 112', von: 'Eichstede', plan: '23:49', gleis: '6', verspaetung: 1 },
    { zug: 'FX 711', von: 'Altwerder', plan: '23:44', gleis: '2', verspaetung: 7 },
    { zug: 'S 102', von: 'Uni', plan: '23:30', gleis: '11', verspaetung: 0 },
  ],
  umstiegszeiten: { bahnsteige: [], minuten: { gleichesGleis: 2, gleicherBahnsteig: 3, andererBahnsteig: 6 } },
};

let geladeneDaten: AnschlussDaten | undefined = anschlussDaten;

// Effekte laufen beim serverseitigen Rendern nicht, deshalb kommen die Daten direkt aus dem Hook.
vi.mock('../useTafel.ts', () => ({
  useTafel: () => ({
    bahnhof: 'Teststadt',
    zeit: '23:46',
    zeilen: [],
    sonntag: istSonntag(window.location.search),
    anschlussDaten: geladeneDaten,
  }),
}));

const htmlBei = (suche: string): string => {
  vi.stubGlobal('window', { location: { search: suche } });
  return renderToStaticMarkup(<Ansicht />);
};

const blatt = (text: string): string => `aria-label="${text}"`;

afterEach(() => {
  vi.unstubAllGlobals();
  geladeneDaten = anschlussDaten;
});

describe('Ankunftsansicht', () => {
  it('wird mit ?ansicht=ankunft gewählt und nennt sich im Kopf', () => {
    const html = htmlBei('?ansicht=ankunft');
    expect(html).toContain('data-testid="anzeige-ankunft"');
    expect(html).toContain(blatt('Ankunft'));
  });

  it('zeigt sonst weiter die Abfahrtstafel', () => {
    const html = htmlBei('');
    expect(html).not.toContain('anzeige-ankunft');
    expect(html).toContain('<p>Abfahrt</p>');
  });

  it('gibt die Texte im Kopf als Fallblatt aus', () => {
    const html = htmlBei('?ansicht=ankunft&tag=sonntag');
    expect(html).toContain(blatt('Teststadt'));
    expect(html).toContain(blatt('SONNTAG'));
    expect(html).not.toContain('<p');
  });

  it('nennt den Herkunftsort in der Spalte Von statt Ziel', () => {
    const html = htmlBei('?ansicht=ankunft');
    expect(html).toContain('<span>Von</span>');
    expect(html).not.toContain('<span>Ziel</span>');
    expect(html).toContain(blatt('Eichstede'));
  });

  it('zeigt die nächsten Ankünfte nach erwarteter Zeit, auch über Mitternacht', () => {
    const html = htmlBei('?ansicht=ankunft');
    const positionen = ['Eichstede', 'Altwerder', 'Grünau'].map((ort) => html.indexOf(blatt(ort)));
    expect(positionen.every((p) => p >= 0)).toBe(true);
    expect(positionen).toEqual([...positionen].sort((a, b) => a - b));
    expect(html).toContain(blatt('00:01'));
    expect(html).toContain(blatt('15 MIN'));
  });

  it('lässt bereits angekommene Züge weg', () => {
    expect(htmlBei('?ansicht=ankunft')).not.toContain(blatt('Uni'));
  });

  it('wendet am Sonntag die Sonntagsregeln an', () => {
    expect(htmlBei('?ansicht=ankunft')).toContain(blatt('RB 170'));
    const html = htmlBei('?ansicht=ankunft&tag=sonntag');
    expect(html).not.toContain(blatt('RB 170'));
    expect(html).toContain(blatt('RE 112'));
  });

  it('zeigt die Tafel leer, solange die Daten fehlen', () => {
    geladeneDaten = undefined;
    const html = htmlBei('?ansicht=ankunft');
    expect(html).toContain('data-testid="anzeige-ankunft"');
    expect(html).toContain('class="zeile"');
  });
});

import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Ansicht } from '../Ansicht.tsx';
import { abfahrtenUrl } from '../useTafel.ts';

const htmlBei = (suche: string): string => {
  vi.stubGlobal('window', { location: { search: suche } });
  return renderToStaticMarkup(<Ansicht />);
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Gleisansicht', () => {
  it('wird mit ?ansicht=gleis gewählt und nennt das Gleis im Kopf', () => {
    const html = htmlBei('?ansicht=gleis&gleis=5');
    expect(html).toContain('data-testid="anzeige-gleis"');
    expect(html).toContain('<p>Gleis 5</p>');
  });

  it('zeigt die Gleisnummer groß als Fallblatt über dem Kopf', () => {
    const html = htmlBei('?ansicht=gleis&gleis=12');
    expect(html).toMatch(/<div class="gleisnummer"><span class="fallblatt" aria-label="12">.*<header class="kopf">/);
  });

  it('zeigt sonst weiter die Abfahrtstafel', () => {
    const html = htmlBei('?gleis=5');
    expect(html).not.toContain('anzeige-gleis');
    expect(html).toContain('<p>Abfahrt</p>');
  });

  it('zeigt ohne Gleis einen Hinweis statt einer Tafel', () => {
    for (const suche of ['?ansicht=gleis', '?ansicht=gleis&gleis=']) {
      const html = htmlBei(suche);
      expect(html).toContain('data-testid="anzeige-gleis"');
      expect(html).toContain('Kein Gleis gewählt');
      expect(html).not.toContain('class="zeile');
    }
  });

  it('zeigt am Sonntag SONNTAG im Kopf', () => {
    expect(htmlBei('?ansicht=gleis&gleis=5&tag=sonntag')).toContain('SONNTAG');
  });

  it('fragt nur bei gewähltem Gleis gefiltert an und kodiert den Wert', () => {
    expect(abfahrtenUrl('23:46', false, '5')).toMatch(/&gleis=5$/);
    expect(abfahrtenUrl('23:46', true, '5')).toContain('tag=sonntag');
    expect(abfahrtenUrl('23:46', false, '1&anzahl=30')).toMatch(/&gleis=1%26anzahl%3D30$/);
    expect(abfahrtenUrl('23:46', false)).not.toContain('gleis=');
  });
});

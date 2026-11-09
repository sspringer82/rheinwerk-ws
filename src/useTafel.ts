import { useEffect, useState } from 'react';
import type { AnschlussDaten, TafelZeile } from '../shared/types.ts';
import { addiereMinuten } from '../shared/zeit.ts';
import { istSonntag } from './anzeige.ts';
import { ANZEIGE_ZEILEN, ENDE_ZEIT, START_ZEIT, TAKT_MS } from './config.ts';

export function abfahrtenUrl(zeit: string, sonntag: boolean, gleis?: string): string {
  const gleisParameter = gleis === undefined ? '' : `&gleis=${encodeURIComponent(gleis)}`;
  return `/api/abfahrten?zeit=${zeit}&anzahl=${ANZEIGE_ZEILEN}${sonntag ? '&tag=sonntag' : ''}${gleisParameter}`;
}

async function holeAbfahrten(zeit: string, sonntag: boolean, gleis?: string): Promise<TafelZeile[]> {
  const antwort = await fetch(abfahrtenUrl(zeit, sonntag, gleis));
  if (!antwort.ok) throw new Error(`API antwortet mit ${antwort.status}`);
  return antwort.json();
}

export async function holeBahnhof(): Promise<string> {
  const antwort = await fetch('/api/health');
  if (!antwort.ok) throw new Error(`API antwortet mit ${antwort.status}`);
  const { bahnhof } = (await antwort.json()) as { bahnhof: string };
  return bahnhof;
}

async function holeAnschlussDaten(): Promise<AnschlussDaten> {
  const antwort = await fetch('/api/anschluss-daten');
  if (!antwort.ok) throw new Error(`API antwortet mit ${antwort.status}`);
  return antwort.json();
}

export function useTafel(gleis?: string) {
  const sonntag = istSonntag(window.location.search);
  const [bahnhof, setBahnhof] = useState('');
  const [zeit, setZeit] = useState(START_ZEIT);
  const [zeilen, setZeilen] = useState<TafelZeile[]>([]);
  const [anschlussDaten, setAnschlussDaten] = useState<AnschlussDaten>();

  // Hängt an der Uhr, damit ein fehlgeschlagener Abruf in der nächsten Minute wiederholt wird.
  useEffect(() => {
    if (bahnhof) return;
    holeBahnhof()
      .then(setBahnhof)
      .catch((fehler) => console.error(fehler));
  }, [bahnhof, zeit]);

  useEffect(() => {
    if (anschlussDaten) return;
    holeAnschlussDaten()
      .then(setAnschlussDaten)
      .catch((fehler) => console.error(fehler));
  }, [anschlussDaten, zeit]);

  useEffect(() => {
    const takt = setInterval(() => {
      setZeit((aktuell) => (aktuell === ENDE_ZEIT ? START_ZEIT : addiereMinuten(aktuell, 1)));
    }, TAKT_MS);
    return () => clearInterval(takt);
  }, []);

  useEffect(() => {
    let aktiv = true;
    holeAbfahrten(zeit, sonntag, gleis)
      .then((neu) => {
        if (aktiv) setZeilen(neu);
      })
      .catch((fehler) => console.error(fehler));
    return () => {
      aktiv = false;
    };
  }, [zeit, sonntag, gleis]);

  return { bahnhof, zeit, zeilen, sonntag, anschlussDaten };
}

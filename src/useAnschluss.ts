import { useEffect, useState } from 'react';
import type { Abfahrt, AnschlussBewertung, Ankunft } from '../shared/types.ts';

export function anschluesseUrl(ankunft: string): string {
  return `/api/anschluesse?ankunft=${encodeURIComponent(ankunft)}`;
}

export function anschlussUrl(ankunft: string, abfahrt: string): string {
  return `/api/anschluss?ankunft=${encodeURIComponent(ankunft)}&abfahrt=${encodeURIComponent(abfahrt)}`;
}

async function holeJson<T>(url: string): Promise<T> {
  const antwort = await fetch(url);
  if (!antwort.ok) throw new Error(`API antwortet mit ${antwort.status}`);
  return antwort.json();
}

export function useAnschluss() {
  const [ankuenfte, setAnkuenfte] = useState<Ankunft[]>([]);
  const [anschluesse, setAnschluesse] = useState<Abfahrt[]>([]);
  const [ankunft, setAnkunft] = useState('');
  const [abfahrt, setAbfahrt] = useState('');
  const [bewertung, setBewertung] = useState<AnschlussBewertung>();

  useEffect(() => {
    holeJson<Ankunft[]>('/api/ankuenfte')
      .then(setAnkuenfte)
      .catch((fehler) => console.error(fehler));
  }, []);

  useEffect(() => {
    if (!ankunft) return;
    let aktiv = true;
    holeJson<Abfahrt[]>(anschluesseUrl(ankunft))
      .then((neu) => {
        if (aktiv) setAnschluesse(neu);
      })
      .catch((fehler) => console.error(fehler));
    return () => {
      aktiv = false;
    };
  }, [ankunft]);

  useEffect(() => {
    if (!ankunft || !abfahrt) return;
    let aktiv = true;
    holeJson<AnschlussBewertung>(anschlussUrl(ankunft, abfahrt))
      .then((neu) => {
        if (aktiv) setBewertung(neu);
      })
      .catch((fehler) => console.error(fehler));
    return () => {
      aktiv = false;
    };
  }, [ankunft, abfahrt]);

  // Mit einer neuen Ankunft gelten Anschlussliste, Auswahl und Ergebnis nicht mehr.
  const waehleAnkunft = (neu: string) => {
    setAnkunft(neu);
    setAbfahrt('');
    setAnschluesse([]);
    setBewertung(undefined);
  };

  const waehleAbfahrt = (neu: string) => {
    setAbfahrt(neu);
    setBewertung(undefined);
  };

  return { ankuenfte, anschluesse, ankunft, abfahrt, bewertung, waehleAnkunft, waehleAbfahrt };
}

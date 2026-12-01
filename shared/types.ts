export interface Abfahrt {
  zug: string;
  ziel: string;
  via: string[];
  /** Geplante Abfahrt als HH:MM */
  plan: string;
  gleis: string;
  /** Neues Gleis, falls der Zug kurzfristig verlegt wurde */
  gleisNeu?: string;
  /** Verspätung in Minuten */
  verspaetung: number;
}

export interface Ankunft {
  zug: string;
  von: string;
  plan: string;
  gleis: string;
  verspaetung: number;
}

export interface Umstiegszeiten {
  /** Bahnsteige: Gleise desselben Bahnsteigs liegen sich gegenüber */
  bahnsteige: string[][];
  minuten: {
    gleichesGleis: number;
    gleicherBahnsteig: number;
    andererBahnsteig: number;
  };
}

export interface TafelZeile extends Abfahrt {
  /** Erwartete Abfahrt als HH:MM */
  erwartet: string;
}

export type AnschlussErgebnis = 'schaffst du' | 'knapp' | 'verpasst';

export interface AnschlussBewertung {
  ergebnis: AnschlussErgebnis;
  /** Erwartete Abfahrt - erwartete Ankunft - Umstiegszeit, in Minuten */
  reserve: number;
  umstiegszeit: number;
  ankunftErwartet: string;
  abfahrtErwartet: string;
  gleisAnkunft: string;
  gleisAbfahrt: string;
}

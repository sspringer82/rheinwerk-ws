import { faehrtSonntags, naechsteAnkuenfte } from '../../shared/tafel.ts';
import { Zeilen } from '../App.tsx';
import { ANZEIGE_ZEILEN } from '../config.ts';
import { Fallblatt } from '../Fallblatt.tsx';
import { useTafel } from '../useTafel.ts';

export function Ankunft() {
  const { bahnhof, zeit, sonntag, anschlussDaten } = useTafel();
  const alle = anschlussDaten?.ankuenfte ?? [];
  const zeilen = naechsteAnkuenfte(sonntag ? alle.filter(faehrtSonntags) : alle, zeit, ANZEIGE_ZEILEN);

  return (
    <main className="tafel" data-testid="anzeige-ankunft">
      <header className="kopf">
        <h1>
          <Fallblatt text={bahnhof} laenge={bahnhof.length} />
        </h1>
        <Fallblatt text={zeit} laenge={5} />
        <Fallblatt text="Ankunft" laenge={7} />
        {sonntag && <Fallblatt text="SONNTAG" laenge={7} farbe="gelb" />}
      </header>
      <Zeilen zeilen={zeilen} zeit={zeit} ortTitel="Von" />
    </main>
  );
}

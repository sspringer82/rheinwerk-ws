import { Zeilen } from '../App.tsx';
import { gewaehltesGleis } from '../anzeige.ts';
import { Fallblatt } from '../Fallblatt.tsx';
import { useTafel } from '../useTafel.ts';

function GleisTafel({ gleis }: { gleis: string }) {
  const { bahnhof, zeit, zeilen, sonntag } = useTafel(gleis);

  return (
    <main className="tafel" data-testid="anzeige-gleis">
      <div className="gleisnummer">
        <Fallblatt text={gleis} laenge={gleis.length} />
      </div>
      <header className="kopf">
        <h1>{bahnhof}</h1>
        <Fallblatt text={zeit} laenge={5} />
        <p>Gleis {gleis}</p>
        {sonntag && <p className="sonntag">SONNTAG</p>}
      </header>
      <Zeilen zeilen={zeilen} zeit={zeit} />
    </main>
  );
}

export function Gleis() {
  const gleis = gewaehltesGleis(window.location.search);

  if (gleis === undefined) {
    return (
      <main className="tafel" data-testid="anzeige-gleis">
        <p>
          Kein Gleis gewählt. Beispiel: <code>?ansicht=gleis&amp;gleis=5</code>
        </p>
      </main>
    );
  }

  return <GleisTafel gleis={gleis} />;
}

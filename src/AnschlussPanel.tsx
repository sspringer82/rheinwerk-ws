import { useRef } from 'react';
import { zugSchluessel } from '../shared/anschluss.ts';
import type { AnschlussBewertung } from '../shared/types.ts';
import { useAnschluss } from './useAnschluss.ts';

export function AnschlussErgebnis({ bewertung }: { bewertung: AnschlussBewertung }) {
  return (
    <div className={`anschluss-ergebnis ${bewertung.ergebnis}`} role="status">
      <strong>{bewertung.ergebnis.toUpperCase()}</strong>
      <dl>
        <dt>Reserve</dt>
        <dd>{`${bewertung.reserve} Min`}</dd>
        <dt>Umstiegszeit</dt>
        <dd>{`${bewertung.umstiegszeit} Min`}</dd>
        <dt>Gleis Ankunft</dt>
        <dd>{bewertung.gleisAnkunft}</dd>
        <dt>Gleis Abfahrt</dt>
        <dd>{bewertung.gleisAbfahrt}</dd>
      </dl>
    </div>
  );
}

// Öffnet sich als Popup über der Tafel. Der native <dialog> bringt Escape zum Schließen,
// Fokusführung und den abgedunkelten Hintergrund schon mit.
export function AnschlussPanel() {
  const { ankuenfte, anschluesse, ankunft, abfahrt, bewertung, waehleAnkunft, waehleAbfahrt } = useAnschluss();
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="anschluss-oeffnen" onClick={() => dialog.current?.showModal()}>
        Schaffe ich meinen Anschluss?
      </button>
      <dialog
        ref={dialog}
        className="anschluss"
        aria-labelledby="anschluss-titel"
        // Ein Klick auf den abgedunkelten Hintergrund trifft den Dialog selbst und schließt ihn.
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="anschluss-kopf">
          <h2 id="anschluss-titel">Schaffe ich meinen Anschluss?</h2>
          <button type="button" className="anschluss-schliessen" aria-label="Schließen" onClick={() => dialog.current?.close()}>
            ×
          </button>
        </div>
        <div className="anschluss-auswahl">
          <label>
            Ankunft
            <select value={ankunft} onChange={(e) => waehleAnkunft(e.target.value)}>
              <option value="">Bitte wählen</option>
              {ankuenfte.map((a) => (
                <option key={zugSchluessel(a)} value={zugSchluessel(a)}>
                  {`${a.plan} ${a.zug} von ${a.von}`}
                </option>
              ))}
            </select>
          </label>
          <label>
            Anschluss
            <select value={abfahrt} onChange={(e) => waehleAbfahrt(e.target.value)} disabled={!ankunft}>
              <option value="">Bitte wählen</option>
              {anschluesse.map((a) => (
                <option key={zugSchluessel(a)} value={zugSchluessel(a)}>
                  {`${a.plan} ${a.zug} nach ${a.ziel}`}
                </option>
              ))}
            </select>
          </label>
        </div>
        {ankunft && abfahrt && bewertung && <AnschlussErgebnis bewertung={bewertung} />}
      </dialog>
    </>
  );
}

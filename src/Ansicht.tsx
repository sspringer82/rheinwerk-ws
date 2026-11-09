import { App } from './App.tsx';
import { gewaehlteAnsicht } from './anzeige.ts';
import { Gleis } from './anzeigen/gleis.tsx';

export function Ansicht() {
  return gewaehlteAnsicht(window.location.search) === 'gleis' ? <Gleis /> : <App />;
}

import { App } from './App.tsx';
import { gewaehlteAnsicht } from './anzeige.ts';
import { Ankunft } from './anzeigen/ankunft.tsx';
import { Gleis } from './anzeigen/gleis.tsx';

export function Ansicht() {
  switch (gewaehlteAnsicht(window.location.search)) {
    case 'gleis':
      return <Gleis />;
    case 'ankunft':
      return <Ankunft />;
    default:
      return <App />;
  }
}

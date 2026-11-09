// MCP-Server der Abfahrtstafel. stdout gehört dem Protokoll: hier nie console.log verwenden.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { ladeAbfahrten, ladeAnschlussDaten } from '../server/daten.ts';
import { pruefeAnschluss, zugId } from '../shared/anschluss.ts';
import { naechsteAbfahrten } from '../shared/tafel.ts';

const uhrzeit = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Uhrzeit als HH:MM erwartet');
const zugnummer = z.string().min(1);

const alsJson = (daten: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(daten) }] });
const alsFehler = (text: string) => ({ isError: true, content: [{ type: 'text' as const, text }] });

const abfahrten = ladeAbfahrten();
const { ankuenfte, umstiegszeiten } = ladeAnschlussDaten();

const server = new McpServer({ name: 'abfahrtstafel', version: '1.0.0' });

server.registerTool(
  'naechste_abfahrten',
  {
    description:
      'Liefert die nächsten Abfahrten ab einer Uhrzeit, sortiert nach erwarteter Zeit (Plan plus Verspätung). Der Betriebstag läuft über Mitternacht.',
    inputSchema: {
      zeit: uhrzeit.describe('Uhrzeit der Abfrage als HH:MM'),
      anzahl: z.number().int().min(1).max(30).describe('Anzahl der Abfahrten, 1 bis 30'),
    },
  },
  ({ zeit, anzahl }) => alsJson(naechsteAbfahrten(abfahrten, zeit, anzahl)),
);

server.registerTool(
  'anschluss_pruefen',
  {
    description:
      'Prüft, ob ein Umstieg klappt, und liefert Umstiegszeit, Reserve in Minuten und das Ergebnis „schaffst du“, „knapp“ oder „verpasst“. Ein Zug ist eindeutig über Zugnummer und Planzeit.',
    inputSchema: {
      ankunft_zug: zugnummer.describe('Zugnummer des ankommenden Zugs, z. B. "RE 112"'),
      ankunft_plan: uhrzeit.describe('Geplante Ankunft als HH:MM'),
      abfahrt_zug: zugnummer.describe('Zugnummer des Anschlusszugs'),
      abfahrt_plan: uhrzeit.describe('Geplante Abfahrt als HH:MM'),
    },
  },
  ({ ankunft_zug, ankunft_plan, abfahrt_zug, abfahrt_plan }) => {
    const ankunftId = zugId({ zug: ankunft_zug, plan: ankunft_plan });
    const abfahrtId = zugId({ zug: abfahrt_zug, plan: abfahrt_plan });
    const ankunft = ankuenfte.find((zug) => zugId(zug) === ankunftId);
    if (!ankunft) return alsFehler(`Keine Ankunft ${ankunftId} gefunden`);
    const abfahrt = abfahrten.find((zug) => zugId(zug) === abfahrtId);
    if (!abfahrt) return alsFehler(`Keine Abfahrt ${abfahrtId} gefunden`);
    return alsJson(pruefeAnschluss(ankunft, abfahrt, umstiegszeiten));
  },
);

await server.connect(new StdioServerTransport());

import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ladeAbfahrten } from '../server/daten.ts';
import { naechsteAbfahrten } from '../shared/tafel.ts';

const REPO = fileURLToPath(new URL('../', import.meta.url));

const client = new Client({ name: 'test', version: '1.0.0' });

async function rufe(name: string, parameter: Record<string, unknown>) {
  const antwort = await client.callTool({ name, arguments: parameter });
  const [{ text }] = antwort.content as { text: string }[];
  return { isError: antwort.isError === true, text };
}

describe('MCP-Server abfahrtstafel', () => {
  beforeAll(async () => {
    await client.connect(
      new StdioClientTransport({ command: 'node', args: ['--import', 'tsx', 'mcp/server.ts'], cwd: REPO }),
    );
  }, 30_000);

  afterAll(() => client.close());

  it('bietet genau die beiden Tools an', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(['anschluss_pruefen', 'naechste_abfahrten']);
  });

  it('liefert die nächsten Abfahrten über Mitternacht', async () => {
    const { isError, text } = await rufe('naechste_abfahrten', { zeit: '23:58', anzahl: 3 });
    expect(isError).toBe(false);
    expect(JSON.parse(text)).toEqual(naechsteAbfahrten(ladeAbfahrten(), '23:58', 3));
  });

  it('prüft einen Anschluss mit Verspätungen', async () => {
    const { text } = await rufe('anschluss_pruefen', {
      ankunft_zug: 'FX 704',
      ankunft_plan: '09:29',
      abfahrt_zug: 'S 2',
      abfahrt_plan: '09:27',
    });
    expect(JSON.parse(text)).toEqual({ umstieg: 6, reserve: 2, ergebnis: 'schaffst du' });
  });

  it('prüft einen Anschluss über Mitternacht', async () => {
    const { text } = await rufe('anschluss_pruefen', {
      ankunft_zug: 'RE 112',
      ankunft_plan: '23:49',
      abfahrt_zug: 'RE 79',
      abfahrt_plan: '23:58',
    });
    expect(JSON.parse(text)).toEqual({ umstieg: 3, reserve: 10, ergebnis: 'schaffst du' });
  });

  it('meldet einen unbekannten Zug als Fehler', async () => {
    const { isError, text } = await rufe('anschluss_pruefen', {
      ankunft_zug: 'RE 112',
      ankunft_plan: '12:00',
      abfahrt_zug: 'RE 79',
      abfahrt_plan: '23:58',
    });
    expect(isError).toBe(true);
    expect(text).toBe('Keine Ankunft RE 112 12:00 gefunden');
  });

  it.each([
    ['naechste_abfahrten', { zeit: '25:00', anzahl: 3 }],
    ['naechste_abfahrten', { zeit: '23:58', anzahl: 0 }],
    ['anschluss_pruefen', { ankunft_zug: '', ankunft_plan: '23:49', abfahrt_zug: 'RE 79', abfahrt_plan: '23:58' }],
  ])('weist ungültige Eingaben ab: %s %j', async (name, parameter) => {
    expect((await rufe(name, parameter)).isError).toBe(true);
  });
});

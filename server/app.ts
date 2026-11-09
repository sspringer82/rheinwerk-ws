import express from 'express';
import { z } from 'zod';
import { aktuellesGleis } from '../shared/anschluss.ts';
import { faehrtSonntags, naechsteAbfahrten } from '../shared/tafel.ts';
import { ladeAbfahrten, ladeAnschlussDaten } from './daten.ts';
import type { Konfiguration } from './konfiguration.ts';

const abfrageSchema = z.object({
  zeit: z.string().regex(/^\d\d:\d\d$/),
  anzahl: z.coerce.number().int().min(1).max(30).default(10),
  tag: z.literal('sonntag').optional(),
  gleis: z.string().min(1).optional(),
});

export function createApp(konfiguration: Konfiguration) {
  const app = express();
  const abfahrten = ladeAbfahrten();
  const anschlussDaten = ladeAnschlussDaten();

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      abfahrten: abfahrten.length,
      bahnhof: konfiguration.bahnhofName,
      tokenGesetzt: konfiguration.fahrplanToken !== undefined,
    });
  });

  app.get('/api/anschluss-daten', (_req, res) => {
    res.json(anschlussDaten);
  });

  app.get('/api/abfahrten', (req, res) => {
    const abfrage = abfrageSchema.safeParse(req.query);
    if (!abfrage.success) {
      res.status(400).json({ fehler: 'Parameter zeit (HH:MM) fehlt oder zeit, anzahl, tag oder gleis ist ungültig' });
      return;
    }
    const { zeit, anzahl, tag, gleis } = abfrage.data;
    const tagesplan = tag === 'sonntag' ? abfahrten.filter(faehrtSonntags) : abfahrten;
    const fahrplan = gleis === undefined ? tagesplan : tagesplan.filter((a) => aktuellesGleis(a) === gleis);
    res.json(naechsteAbfahrten(fahrplan, zeit, anzahl));
  });

  return app;
}

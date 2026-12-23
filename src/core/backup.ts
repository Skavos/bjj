import { z } from 'zod';
import { APP_NAME, DB_NAME, FORMAT } from '../config';
import { BELT_COLORS, MAX_STRIPES } from './belt';
import { SPOT_IDS, type SpotId } from './spots';
import { isDay } from './time';
import type { Data } from './types';

const id = z.string().min(1);
const day = z.string().refine(isDay);
const place = z.enum(SPOT_IDS as [SpotId, ...SpotId[]]);
const reached = z.enum(['no', 'tried', 'worked']);
const training = z.object({ id, day, createdAt: z.number(), focusId: id.optional(), reached: reached.optional(), stuck: z.array(place), shown: z.string().optional(), next: z.string().optional() });

const schema = z.object({
  format: z.literal(FORMAT),
  version: z.literal(1),
  data: z.object({
    trainings: z.array(training),
    focuses: z.array(z.object({ id, spot: place, startedAt: z.number(), startDay: day, endDay: day.optional(), keptAt: z.number().optional() })),
    answers: z.array(z.object({ id, spot: place, when: z.string(), then: z.string(), createdAt: z.number() })),
    settings: z.array(z.object({
      id: z.literal('main'),
      lastBackupAt: z.number().optional(),
      backupQuietUntil: z.number().optional(),
      draft: training.omit({ createdAt: true }).extend({ editing: z.literal(true).optional() }).optional(),
      belt: z.object({ color: z.enum(BELT_COLORS), stripes: z.number().int().min(0).max(MAX_STRIPES), from: day.optional(), since: day.optional() }).optional(),
    })).max(1),
  }),
});

export function writeBackup(data: Data, now: Date): string {
  const [s] = data.settings;
  return JSON.stringify({
    format: FORMAT, version: 1, exportedAt: now.toISOString(),
    data: { ...data, settings: [{ ...s, id: 'main', lastBackupAt: now.getTime() }] },
  });
}

/** The app's own file or its part of the common one from Tresor. Throws a sentence for the user. */
export function readBackup(text: string): Data {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error('Die Datei ist keine Sicherung oder beschädigt.');
  }
  const common = json as { format?: string; apps?: Record<string, unknown> } | null;
  if (common?.format === 'tresor-sicherung') {
    json = common.apps?.[DB_NAME];
    if (!json) throw new Error(`In dieser Sicherung ist nichts von ${APP_NAME}.`);
  }
  if ((json as { format?: string } | null)?.format !== FORMAT) throw new Error(`Das ist keine Sicherung von ${APP_NAME}.`);
  if ((json as { version?: number }).version !== 1) throw new Error('Die Sicherung ist neuer als die App. Bitte zuerst die App aktualisieren.');
  const r = schema.safeParse(json);
  if (!r.success) {
    console.warn(r.error);
    throw new Error('Die Sicherung ist unvollständig. Es wurde nichts geändert.');
  }
  return JSON.parse(JSON.stringify(r.data.data)) as Data;
}

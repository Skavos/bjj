import type { SpotId } from '../core/spots';
import { currentFocus, focusOn, focusStats, inOrder } from '../core/stats';
import { trainingDay } from '../core/time';
import type { Answer, Belt, Data, Draft, Focus, Training } from '../core/types';
import { settingsOf, type Op } from './store';

/** Every action as plain changes, without touching anything: testable, and undo comes for free. */
export const newId = (): string => crypto.randomUUID();
const clean = (s: string | undefined): string | undefined => s?.trim().replace(/\s+/g, ' ') || undefined;
const without = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

export const emptyDraft = (now: Date): Draft => ({ id: newId(), day: trainingDay(now), stuck: [] });
export const draftOf = (t: Training): Draft => {
  const { createdAt: _, ...rest } = t;
  return { ...rest, editing: true };
};
export const isUntouched = (d: Draft): boolean => !d.editing && !d.reached && !d.stuck.length && !clean(d.next) && !clean(d.shown);

/** Which focus the entry asks about. A training keeps its own, unless its day moved elsewhere. */
export function focusFor(data: Data, d: Draft): Focus | undefined {
  const own = data.focuses.find((f) => f.id === d.focusId);
  if (own && own.startDay <= d.day && (!own.endDay || d.day <= own.endDay)) return own;
  return focusOn(data.focuses, d.day);
}

export const keepDraft = (data: Data, draft: Draft | undefined): Op[] => [{ t: 'settings', put: without({ ...settingsOf(data), draft }) }];

export function saveTraining(data: Data, d: Draft, now: Date): Op[] {
  const { editing: _, ...rest } = d;
  const focus = focusFor(data, d);
  const old = data.trainings.find((t) => t.id === d.id);
  const training: Training = without({
    ...rest,
    createdAt: old?.createdAt ?? now.getTime(),
    focusId: focus?.id,
    reached: focus ? d.reached : undefined,
    stuck: [...new Set(d.stuck)],
    next: clean(d.next),
    shown: clean(d.shown),
  });
  return [{ t: 'trainings', put: training }, ...(settingsOf(data).draft?.id === d.id ? keepDraft(data, undefined) : [])];
}

/** One focus at a time. One without any training leaves no trace, the others end. */
export function startFocus(data: Data, spot: SpotId, now: Date): Op[] {
  if (currentFocus(data.focuses)?.spot === spot) return [];
  return [...endFocus(data, now), { t: 'focuses', put: { id: newId(), spot, startedAt: now.getTime(), startDay: trainingDay(now) } }];
}

export function endFocus(data: Data, now: Date): Op[] {
  const today = trainingDay(now);
  return data.focuses.filter((f) => !f.endDay).map((f): Op =>
    data.trainings.some((t) => t.focusId === f.id) ? { t: 'focuses', put: { ...f, endDay: today < f.startDay ? f.startDay : today } } : { t: 'focuses', del: f.id });
}

export function keepFocus(data: Data): Op[] {
  const f = currentFocus(data.focuses);
  return f ? [{ t: 'focuses', put: { ...f, keptAt: focusStats(inOrder(data.trainings), f.id).n } }] : [];
}

/** Empty = nothing to save. */
export function saveAnswer(a: Partial<Answer> & Pick<Answer, 'spot' | 'when' | 'then'>, now: Date): Op[] {
  // „Wenn“, „dann“ and the full stop are already on the page; typed again they would stand there twice.
  const when = clean(a.when)?.replace(/^wenn(\s+|$)/i, '').replace(/[,.;]+$/, '');
  const then = clean(a.then)?.replace(/^dann(\s+|$)/i, '').replace(/[,;.]+$/, '');
  if (!when || !then) return [];
  return [{ t: 'answers', put: { id: a.id ?? newId(), spot: a.spot, when, then, createdAt: a.createdAt ?? now.getTime() } }];
}
export const answersAt = (data: Data, spot: SpotId): Answer[] => data.answers.filter((a) => a.spot === spot).sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));

export const saveBelt = (data: Data, belt: Belt): Op[] => [{ t: 'settings', put: { ...settingsOf(data), belt } }];

const DAY = 86_400_000;
/** Once a month, and only when there is something to lose. */
export function backupIsDue(data: Data, now: Date): boolean {
  const s = settingsOf(data);
  if (data.trainings.length < 8 || (s.backupQuietUntil ?? 0) > now.getTime()) return false;
  return now.getTime() - (s.lastBackupAt ?? 0) > 30 * DAY;
}
export const quietBackup = (data: Data, now: Date): Op[] => [{ t: 'settings', put: { ...settingsOf(data), backupQuietUntil: now.getTime() + 30 * DAY } }];

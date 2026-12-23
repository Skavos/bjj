import type { Day } from './types';

export const dayKey = (d: Date): Day =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Until 4:00 it is still last night's training, as in Recall. */
export const trainingDay = (now: Date): Day => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() - 4));

/** Noon, so that daylight saving never shifts the day. */
export const dateOf = (day: Day): Date => {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d, 12);
};

export const isDay = (s: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(s) && dayKey(dateOf(s)) === s;

export const daysBetween = (a: Day, b: Day): number => Math.round((dateOf(b).getTime() - dateOf(a).getTime()) / 86_400_000);

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('de-DE', o);
const LONG = fmt({ weekday: 'long' });
const DATE = fmt({ weekday: 'short', day: 'numeric', month: 'short' });
const DATE_YEAR = fmt({ day: 'numeric', month: 'short', year: 'numeric' });
const MONTH = fmt({ month: 'long', year: 'numeric' });

export const monthName = (day: Day): string => MONTH.format(dateOf(day));

/** „Di., 23. Dez.“, in another year „3. Mai 2026“. */
export const shortDate = (day: Day, today: Day): string => (day.slice(0, 4) === today.slice(0, 4) ? DATE : DATE_YEAR).format(dateOf(day));

/** „Heute“, „Gestern“, „Donnerstag“, then the date. */
export function when(day: Day, today: Day): string {
  const n = daysBetween(day, today);
  if (n === 0) return 'Heute';
  if (n === 1) return 'Gestern';
  return n > 1 && n < 7 ? LONG.format(dateOf(day)) : shortDate(day, today);
}

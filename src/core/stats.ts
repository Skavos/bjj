import type { SpotId } from './spots';
import { ROWS } from './spots';
import type { Day, Focus, Training } from './types';

/** About five weeks at two trainings a week: recent enough to act on, long enough to repeat. */
export const RECENT = 10;

/** Oldest first; two on one day in the order they were entered. */
export const inOrder = (ts: readonly Training[]): Training[] =>
  [...ts].sort((a, b) => a.day.localeCompare(b.day) || a.createdAt - b.createdAt || a.id.localeCompare(b.id));

export const currentFocus = (fs: readonly Focus[]): Focus | undefined => fs.filter((f) => !f.endDay).sort((a, b) => b.startedAt - a.startedAt)[0];

/** The focus of that day. On the day of a change the new one counts. */
export function focusOn(fs: readonly Focus[], day: Day): Focus | undefined {
  return fs.filter((f) => f.startDay <= day && (!f.endDay || day <= f.endDay)).sort((a, b) => b.startedAt - a.startedAt)[0];
}

export interface Counts {
  /** Trainings looked at. */
  of: number;
  at: ReadonlyMap<SpotId, number>;
}

/** In how many of the last trainings it got stuck where. Every training counts a place once. */
export function stuckCounts(ordered: readonly Training[], n = RECENT): Counts {
  const last = ordered.slice(-n);
  const at = new Map<SpotId, number>();
  for (const t of last) for (const s of new Set(t.stuck)) at.set(s, (at.get(s) ?? 0) + 1);
  return { of: last.length, at };
}

/** Where to look next: most often stuck, at a tie the more recent one. Quiet until there is a pattern. */
export function suggestion(ordered: readonly Training[], skip?: SpotId): { spot: SpotId; n: number; of: number } | null {
  const { of, at } = stuckCounts(ordered);
  if (of < 3) return null;
  const lastAt = (s: SpotId) => ordered.findLastIndex((t) => t.stuck.includes(s));
  const best = [...at].filter(([s, n]) => s !== skip && n >= 2).sort((a, b) => b[1] - a[1] || lastAt(b[0]) - lastAt(a[0]) || order(a[0]) - order(b[0]))[0];
  return best ? { spot: best[0], n: best[1], of } : null;
}
const order = (s: SpotId) => ROWS.findIndex((r) => r.under === s || r.over === s);

export interface FocusStats {
  n: number;
  /** Got there at all, worked or not. */
  tried: number;
  worked: number;
}

export function focusStats(ordered: readonly Training[], focusId: string): FocusStats {
  const mine = ordered.filter((t) => t.focusId === focusId);
  return {
    n: mine.length,
    tried: mine.filter((t) => t.reached === 'tried' || t.reached === 'worked').length,
    worked: mine.filter((t) => t.reached === 'worked').length,
  };
}

/** Worked three times, or eight trainings (about a month): time to ask, never to decide. „Behalten“ gives four more. */
export function focusIsRipe(s: FocusStats, f: Focus): boolean {
  if (f.keptAt !== undefined) return s.n >= f.keptAt + 4;
  return s.worked >= 3 || s.n >= 8;
}

const WINDOW = 8;
const ENOUGH = 5;
/** Stuck at the place before the focus and since. Two plain counts, and only with enough trainings on both sides. */
export function beforeAndSince(ordered: readonly Training[], f: Focus): { before: [number, number]; since: [number, number] } | null {
  const first = ordered.findIndex((t) => t.focusId === f.id);
  if (first < 0) return null;
  const before = ordered.slice(Math.max(0, first - WINDOW), first);
  const since = ordered.filter((t) => t.focusId === f.id).slice(-WINDOW);
  if (before.length < ENOUGH || since.length < ENOUGH) return null;
  const hits = (ts: readonly Training[]) => ts.filter((t) => t.stuck.includes(f.spot)).length;
  return { before: [hits(before), before.length], since: [hits(since), since.length] };
}

/** What was written down about a place, newest first. */
export function notesAt(ordered: readonly Training[], focuses: readonly Focus[], spot: SpotId): Training[] {
  const ids = new Set(focuses.filter((f) => f.spot === spot).map((f) => f.id));
  return ordered.filter((t) => (t.next || t.shown) && (t.stuck.includes(spot) || (t.focusId && ids.has(t.focusId)))).reverse();
}

/** The line to take along: only from the very last training, older ones are done or repeated. */
export const lastNote = (ordered: readonly Training[]): Training | undefined => (ordered.at(-1)?.next ? ordered.at(-1) : undefined);

import type { Training } from './types';

/**
 * Hitomezashi, „one-stitch sashiko“: running stitches along a grid, each line starting either on
 * top or below the cloth. Where lines cross, a pattern appears that nobody drew.
 *
 * One training = one line. It starts on top when the focus came up, below when it did not.
 * Gold = the focus worked that day.
 */
export const COLS = 30;
export const LINES_DOWN = COLS - 1;
export const ROWS_ = 18;
export const LINES_ACROSS = ROWS_ - 1;
/** About half a year at two trainings a week. Then a new cloth begins. */
export const PER_CLOTH = LINES_DOWN + LINES_ACROSS;

export interface Line {
  down: boolean;
  /** Grid position from the left or from the top, starting at 1. */
  at: number;
  shifted: boolean;
  gold: boolean;
}

/** Down and across take turns so that both directions fill up together. */
const TURN = [true, false, true, true, false, true, false, true];
const PLACES: readonly Pick<Line, 'down' | 'at'>[] = (() => {
  const out: Pick<Line, 'down' | 'at'>[] = [];
  let down = 0;
  let across = 0;
  for (let i = 0; out.length < PER_CLOTH; i++) {
    const wantsDown = (TURN[i % TURN.length] && down < LINES_DOWN) || across >= LINES_ACROSS;
    out.push(wantsDown ? { down: true, at: ++down } : { down: false, at: ++across });
  }
  return out;
})();

/** All cloths, oldest first; the last one is being worked on. Always at least one. */
export function cloths(ordered: readonly Training[]): Line[][] {
  const out: Line[][] = [[]];
  ordered.forEach((t, i) => {
    if (i > 0 && i % PER_CLOTH === 0) out.push([]);
    out.at(-1)!.push({ ...PLACES[i % PER_CLOTH]!, shifted: t.reached === 'tried' || t.reached === 'worked', gold: t.reached === 'worked' });
  });
  return out;
}

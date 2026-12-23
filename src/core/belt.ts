import { daysBetween, dateOf } from './time';
import type { Belt, BeltColor, Day, Training } from './types';

/**
 * The belt the coach has tied on, nothing invented on top. Sources: docs/GRUNDLAGEN.md.
 * `years`: average time until the next color in a survey of 1,948 people, their own statements.
 * `least`: minimum of the IBJJF, none at white.
 */
export interface BeltKind {
  color: string;
  name: string;
  years?: number;
  least?: number;
}
export const BELTS: Readonly<Record<BeltColor, BeltKind>> = {
  white: { color: 'Weiß', name: 'Weißgurt', years: 2.3 },
  blue: { color: 'Blau', name: 'Blaugurt', years: 3.3, least: 2 },
  purple: { color: 'Lila', name: 'Lilagurt', years: 3.4, least: 1.5 },
  brown: { color: 'Braun', name: 'Braungurt', years: 4.4, least: 1 },
  black: { color: 'Schwarz', name: 'Schwarzgurt' },
};
export const BELT_COLORS = Object.keys(BELTS) as [BeltColor, ...BeltColor[]];
export const MAX_STRIPES = 4;

/** From this color up to black: what comes next, and how long it takes on average. */
export const wayFrom = (color: BeltColor): { from: BeltColor; to: BeltColor; years: number }[] =>
  BELT_COLORS.slice(BELT_COLORS.indexOf(color), -1).map((from) => ({ from, to: BELT_COLORS[BELT_COLORS.indexOf(from) + 1]!, years: BELTS[from].years! }));
/** Nobody has counted stripes. This is the average time at the belt in five equal steps: four stripes and the next color. */
export const monthsPerStripe = (color: BeltColor): number | undefined => {
  const { years } = BELTS[color];
  return years && Math.round((years * 12) / (MAX_STRIPES + 1));
};

export const beltName = (b: Belt): string => `${BELTS[b.color].name}${b.stripes ? `, ${b.stripes} Streifen` : ''}`;

/** A new color starts without stripes. A date moves on to today only if there was one, else it stays open. */
export function withColor(old: Belt | undefined, color: BeltColor, today: Day): Belt {
  if (old?.color === color) return old;
  const up = old && BELT_COLORS.indexOf(color) > BELT_COLORS.indexOf(old.color);
  return { color, stripes: 0, ...(old?.from ? { from: up ? today : old.from } : {}) };
}
export function withStripes(old: Belt, stripes: number, today: Day): Belt {
  const { since, ...rest } = old;
  if (!stripes) return { ...rest, stripes };
  return { ...rest, stripes, ...(since ? { since: stripes > old.stripes ? today : since } : {}) };
}

/** Trainings after the day of the last stripe. */
export const trainingsSince = (ts: readonly Training[], b: Belt): number | undefined => (b.since && b.stripes ? ts.filter((t) => t.day > b.since!).length : undefined);

/** „seit …“: „3 Monaten“, „1 Jahr und 8 Monaten“. */
export function howLong(from: Day, today: Day): string {
  if (daysBetween(from, today) < 1) return 'heute';
  const [a, b] = [dateOf(from), dateOf(today)];
  const all = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0);
  const [y, m] = [Math.floor(all / 12), all % 12];
  if (all < 1) return 'weniger als einem Monat';
  return [y && `${y} ${y === 1 ? 'Jahr' : 'Jahren'}`, m && `${m} ${m === 1 ? 'Monat' : 'Monaten'}`].filter(Boolean).join(' und ');
}

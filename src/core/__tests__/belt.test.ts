import { describe, expect, it } from 'vitest';
import { BELT_COLORS, beltName, BELTS, howLong, monthsPerStripe, trainingsSince, wayFrom, withColor, withStripes } from '../belt';
import { readBackup, writeBackup } from '../backup';
import { ROWS, spot, SPOT_IDS } from '../spots';
import type { Belt, Data, Training } from '../types';

const today = '2026-12-23';
const white: Belt = { color: 'white', stripes: 3, from: '2025-05-03', since: '2026-10-29' };

describe('Gürtel', () => {
  it('heißt wie auf der Matte', () => {
    expect(beltName({ color: 'white', stripes: 4 })).toBe('Weißgurt, 4 Streifen');
    expect(beltName({ color: 'blue', stripes: 0 })).toBe('Blaugurt');
  });
  it('ein neuer Streifen ist von heute, eine Korrektur nach unten nicht', () => {
    expect(withStripes(white, 4, today)).toEqual({ ...white, stripes: 4, since: today });
    expect(withStripes(white, 2, today)).toEqual({ ...white, stripes: 2 });
    expect(withStripes(white, 0, today)).toEqual({ color: 'white', stripes: 0, from: white.from });
  });
  it('beim ersten Eintragen erfindet die App kein Datum', () => {
    const first = withStripes(withColor(undefined, 'white', today), 4, today);
    expect(first).toEqual({ color: 'white', stripes: 4 });
    expect(trainingsSince([], first)).toBeUndefined();
  });
  it('eine neue Farbe beginnt ohne Streifen', () => {
    expect(withColor(white, 'blue', today)).toEqual({ color: 'blue', stripes: 0, from: today });
    expect(withColor({ color: 'blue', stripes: 1, from: today }, 'white', today)).toEqual({ color: 'white', stripes: 0, from: today });
    expect(withColor(white, 'white', today)).toBe(white);
  });
  it('zählt Trainings nach dem Tag des Streifens', () => {
    const on = (day: string) => ({ day }) as Training;
    expect(trainingsSince([on('2026-10-28'), on('2026-10-29'), on('2026-10-30'), on('2026-12-22')], white)).toBe(2);
    expect(trainingsSince([on('2026-12-22')], { ...white, stripes: 0 })).toBeUndefined();
  });
  it.each([
    ['2025-05-03', '1 Jahr und 7 Monaten'], ['2024-12-23', '2 Jahren'], ['2024-11-23', '2 Jahren und 1 Monat'], ['2026-11-23', '1 Monat'],
    ['2026-11-24', 'weniger als einem Monat'], [today, 'heute'], ['2026-07-01', '5 Monaten'],
  ])('seit %s: %s', (from, text) => expect(howLong(from, today)).toBe(text));
  it('zeigt den Weg ab der eigenen Farbe', () => {
    expect(wayFrom('white').map((w) => `${w.from} ${w.to} ${w.years}`)).toEqual(['white blue 2.3', 'blue purple 3.3', 'purple brown 3.4', 'brown black 4.4']);
    expect(wayFrom('brown').map((w) => w.to)).toEqual(['black']);
    expect(wayFrom('black')).toEqual([]);
    // Everything after the first step names a minimum.
    BELT_COLORS.slice(1, -1).forEach((c) => expect(BELTS[c].least).toBeTruthy());
  });
  it('rechnet Streifen nur grob', () => expect(BELT_COLORS.map(monthsPerStripe)).toEqual([6, 8, 8, 11, undefined]));
  it('kommt mit in die Sicherung, auch wenn er fehlt', () => {
    const data = (belt?: Belt): Data => ({ trainings: [], focuses: [], answers: [], settings: [{ id: 'main', ...(belt ? { belt } : {}) }] });
    expect(readBackup(writeBackup(data(white), new Date())).settings[0]!.belt).toEqual(white);
    expect(readBackup(writeBackup(data(), new Date())).settings[0]).not.toHaveProperty('belt');
    expect(() => readBackup(writeBackup(data({ ...white, stripes: 9 }), new Date()))).toThrow('unvollständig');
  });
});

describe('Wortwahl', () => {
  const text = SPOT_IDS.map((id) => JSON.stringify(spot(id))).join(' ') + JSON.stringify(ROWS);
  it.each(['Halbe', 'halbe', 'ganze', 'Sweep', 'Submission', 'Takedown', 'Pass', 'Rahmen', 'Haken'])('kein „%s“', (w) => expect(text).not.toContain(w));
  it('jede Runde sagt in einem Satz, wer wann gewinnt', () => SPOT_IDS.forEach((id) => {
    const { start, you, other } = spot(id).round;
    expect(start).toMatch(/\.$/);
    expect(you).toMatch(/^wenn .*[^.]$/);
    expect(other).toMatch(/^wenn .*[^.]$/);
  }));
});

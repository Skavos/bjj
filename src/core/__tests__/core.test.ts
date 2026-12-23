import { describe, expect, it } from 'vitest';
import { readBackup, writeBackup } from '../backup';
import { cloths, LINES_ACROSS, LINES_DOWN, PER_CLOTH } from '../cloth';
import { recallCards } from '../recall';
import { sampleData } from '../sample';
import { ROWS, spot, SPOT_IDS } from '../spots';
import { beforeAndSince, currentFocus, focusIsRipe, focusOn, focusStats, inOrder, lastNote, notesAt, stuckCounts, suggestion } from '../stats';
import { dayKey, daysBetween, isDay, trainingDay, when } from '../time';
import type { Focus, Reached, Training } from '../types';
import type { SpotId } from '../spots';

let n = 0;
const T = (day: string, stuck: SpotId[] = [], more: Partial<Training> = {}): Training => ({ id: `t${++n}`, day, createdAt: n, stuck, ...more });
const F = (id: string, spot: SpotId, startDay: string, more: Partial<Focus> = {}): Focus => ({ id, spot, startDay, startedAt: ++n, ...more });
const day = (i: number) => dayKey(new Date(2026, 8, 1 + i, 12));
const run = (k: number, stuck: (i: number) => SpotId[], more: (i: number) => Partial<Training> = () => ({})) => Array.from({ length: k }, (_, i) => T(day(i * 3), stuck(i), more(i)));

describe('Zeit', () => {
  it('bis 4 Uhr zählt der Abend davor', () => {
    expect(trainingDay(new Date(2026, 11, 23, 3, 59))).toBe('2026-12-22');
    expect(trainingDay(new Date(2026, 11, 23, 4, 0))).toBe('2026-12-23');
    expect(trainingDay(new Date(2027, 0, 1, 0, 30))).toBe('2026-12-31');
  });
  it('Sommerzeit verschiebt keinen Tag', () => {
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
  });
  it('nennt Tage in Worten', () => {
    expect(when('2026-12-23', '2026-12-23')).toBe('Heute');
    expect(when('2026-12-22', '2026-12-23')).toBe('Gestern');
    expect(when('2026-12-17', '2026-12-23')).toBe('Donnerstag');
    expect(when('2026-12-16', '2026-12-23')).toBe('Mi., 16. Dez.');
    expect(when('2025-05-03', '2026-12-23')).toBe('3. Mai 2025');
    expect(when('2026-12-25', '2026-12-23')).toBe('Fr., 25. Dez.');
  });
  it('erkennt falsche Tage', () => {
    for (const d of ['2026-02-30', '2026-13-01', '', 'heute', '2026-1-1']) expect(isDay(d)).toBe(false);
  });
});

describe('Positionen', () => {
  it('jede steht genau einmal im Raster', () => {
    expect(ROWS.flatMap((r) => (r.over ? [r.under, r.over] : [r.under])).sort()).toEqual([...SPOT_IDS].sort());
  });
  it('Vorschläge passen in „Wenn …, dann …“', () => {
    for (const id of SPOT_IDS) {
      const s = spot(id);
      expect(s.ideas).toHaveLength(2);
      for (const [w, t] of s.ideas) {
        for (const x of [w, t]) expect(x).toMatch(/[a-zäöüß]$/);
        expect(w).not.toMatch(/^wenn|,$/i);
        expect(t).not.toMatch(/^dann/i);
      }
      expect(s.round.start).toMatch(/\.$/);
    }
  });
});

describe('Auswertung', () => {
  it('zählt je Training einmal und nur die letzten zehn', () => {
    const ts = run(14, (i) => (i < 4 ? ['mount-u'] : i % 2 ? ['side-u', 'side-u'] : []));
    const c = stuckCounts(ts);
    expect(c.of).toBe(10);
    expect(c.at.get('mount-u')).toBeUndefined();
    expect(c.at.get('side-u')).toBe(5);
  });
  it('sortiert nach Tag, dann nach Eintragen', () => {
    const [a, b, c] = [T('2026-10-02'), T('2026-10-01'), T('2026-10-02')];
    expect(inOrder([c, a, b]).map((t) => t.id)).toEqual([b.id, a.id, c.id]);
  });
  it('schlägt erst bei einem Muster etwas vor', () => {
    expect(suggestion(run(2, () => ['side-u']))).toBeNull();
    expect(suggestion(run(6, (i) => (i === 2 ? ['side-u'] : [])))).toBeNull();
    expect(suggestion(run(6, (i) => (i < 3 ? ['mount-u'] : ['side-u'])))).toEqual({ spot: 'side-u', n: 3, of: 6 });
    expect(suggestion(run(6, (i) => (i < 2 ? ['mount-u'] : ['side-u'])), 'side-u')).toEqual({ spot: 'mount-u', n: 2, of: 6 });
  });
  it('Fokus am Tag des Wechsels ist der neue', () => {
    const fs = [F('a', 'side-u', '2026-10-01', { endDay: '2026-10-10' }), F('b', 'mount-u', '2026-10-10')];
    expect(focusOn(fs, '2026-10-09')?.id).toBe('a');
    expect(focusOn(fs, '2026-10-10')?.id).toBe('b');
    expect(focusOn(fs, '2026-09-30')).toBeUndefined();
    expect(currentFocus(fs)?.id).toBe('b');
  });
  it('fragt nach dreimal geklappt oder acht Trainings, nach „Behalten“ erst vier später', () => {
    const f = F('a', 'side-u', '2026-09-01');
    const st = (r: Reached[]) => focusStats(r.map((x, i) => T(day(i), [], { focusId: 'a', reached: x })), 'a');
    expect(st(['no', 'tried', 'worked'])).toEqual({ n: 3, tried: 2, worked: 1 });
    expect(focusIsRipe(st(['worked', 'no', 'worked']), f)).toBe(false);
    expect(focusIsRipe(st(['worked', 'no', 'worked', 'worked']), f)).toBe(true);
    expect(focusIsRipe(st(Array(7).fill('no')), f)).toBe(false);
    expect(focusIsRipe(st(Array(8).fill('no')), f)).toBe(true);
    expect(focusIsRipe(st(Array(11).fill('worked')), { ...f, keptAt: 8 })).toBe(false);
    expect(focusIsRipe(st(Array(12).fill('no')), { ...f, keptAt: 8 })).toBe(true);
  });
  it('vergleicht nur mit genug Trainings auf beiden Seiten', () => {
    const f = F('a', 'side-u', day(30));
    const ts = (b: number, s: number) => run(b + s, (i) => (i < b || i === b ? ['side-u'] : []), (i) => (i >= b ? { focusId: 'a' } : {}));
    expect(beforeAndSince(ts(4, 6), f)).toBeNull();
    expect(beforeAndSince(ts(6, 4), f)).toBeNull();
    expect(beforeAndSince(ts(12, 6), f)).toEqual({ before: [8, 8], since: [1, 6] });
  });
  it('nimmt nur die Notiz des letzten Trainings mit', () => {
    expect(lastNote([])).toBeUndefined();
    expect(lastNote([T('2026-10-01', [], { next: 'x' }), T('2026-10-02')])).toBeUndefined();
    expect(lastNote([T('2026-10-01'), T('2026-10-02', [], { next: 'y' })])?.next).toBe('y');
  });
  it('findet Notizen über Stelle und Fokus, neueste zuerst', () => {
    const ts = [T('2026-10-01', ['side-u'], { next: '1' }), T('2026-10-02', [], { focusId: 'a', shown: '2' }), T('2026-10-03', ['side-u']), T('2026-10-04', ['stand'], { next: '4' })];
    expect(notesAt(ts, [F('a', 'side-u', '2026-10-01')], 'side-u').map((t) => t.next ?? t.shown)).toEqual(['2', '1']);
  });
});

describe('Stoff', () => {
  it('hat Platz für jede Naht genau einmal, dann beginnt ein neuer', () => {
    const all = cloths(run(PER_CLOTH * 2 + 1, () => []));
    expect(all.map((c) => c.length)).toEqual([PER_CLOTH, PER_CLOTH, 1]);
    expect(new Set(all[0]!.map((l) => `${l.down}${l.at}`)).size).toBe(PER_CLOTH);
    expect(all[0]!.every((l) => l.at >= 1 && l.at <= (l.down ? LINES_DOWN : LINES_ACROSS))).toBe(true);
  });
  it('frühere Nähte bleiben, wo sie sind', () => {
    const ts = run(30, () => []);
    expect(cloths(ts)[0]!.slice(0, 20)).toEqual(cloths(ts.slice(0, 20))[0]);
  });
  it('versetzt, wenn der Fokus dran war, gelb, wenn er geklappt hat', () => {
    const [l] = cloths([T('2026-10-01', [], { focusId: 'a', reached: 'no' }), T('2026-10-02', [], { focusId: 'b', reached: 'worked' })]);
    expect(l).toMatchObject([{ shifted: false, gold: false }, { shifted: true, gold: true }]);
    expect(cloths([])).toEqual([[]]);
  });
});

describe('Sicherung', () => {
  const now = new Date(2026, 11, 23, 12);
  const data = sampleData(now);
  it('kommt unverändert zurück, auch aus Tresor', () => {
    const own = writeBackup(data, now);
    expect(readBackup(own)).toEqual({ ...data, settings: [{ ...data.settings[0], lastBackupAt: now.getTime() }] });
    expect(readBackup(`{"format":"tresor-sicherung","version":1,"apps":{"bjj":${own}}}`)).toEqual(readBackup(own));
  });
  it('lehnt alles andere mit einem Satz ab', () => {
    const own = JSON.parse(writeBackup(data, now));
    const bad: [unknown, RegExp][] = [
      ['kein json', /beschädigt/], [null, /keine Sicherung/], [[], /keine Sicherung/], [{ format: 'kilo' }, /keine Sicherung/],
      [{ format: 'tresor-sicherung', apps: {} }, /nichts von BJJ/], [{ ...own, version: 2 }, /neuer/],
      [{ ...own, data: { ...own.data, trainings: [{ id: 'x' }] } }, /unvollständig/],
      [{ ...own, data: { ...own.data, trainings: [{ id: 'x', day: '2026-02-31', createdAt: 1, stuck: [] }] } }, /unvollständig/],
      [{ ...own, data: { ...own.data, focuses: undefined } }, /unvollständig/],
    ];
    for (const [x, m] of bad) expect(() => readBackup(typeof x === 'string' ? x : JSON.stringify(x))).toThrow(m);
  });
});

it('Karten für Recall haben genau die Felder, die Recall liest', () => {
  const cards = JSON.parse(recallCards(sampleData(new Date(2026, 11, 23)).answers));
  expect(cards[0]).toEqual({ front: 'Guard, unten: Was tust du, wenn der andere in meiner Guard aufsteht?', back: 'beide Knöchel festhalten und ihn nach hinten kippen', topic: 'Guard' });
});

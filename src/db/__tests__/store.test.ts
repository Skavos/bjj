import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { SPOT_IDS } from '../../core/spots';
import { currentFocus, focusIsRipe, focusStats, inOrder, suggestion } from '../../core/stats';
import { dayKey } from '../../core/time';
import { TABLES, type Data, type Draft, type Reached } from '../../core/types';
import { backupIsDue, draftOf, emptyDraft, endFocus, focusFor, isUntouched, keepDraft, keepFocus, quietBackup, saveAnswer, saveTraining, startFocus } from '../actions';
import { settingsOf, Store, type Op } from '../store';

let k = 0;
let s: Store;
let name = '';
const now = new Date(2026, 9, 6, 22);
beforeEach(async () => {
  name = `test-${++k}`;
  s = new Store(name);
  await s.load();
});
const plain = (st: Store): Data => {
  const g = st.get();
  return Object.fromEntries(TABLES.map((t) => [t, [...g[t]].sort((a, b) => a.id.localeCompare(b.id))])) as unknown as Data;
};
const reloaded = async () => {
  const other = new Store(name);
  await other.load();
  return plain(other);
};

describe('Eintragen', () => {
  it('leer speichern reicht, der Entwurf ist danach weg', async () => {
    const d = { ...emptyDraft(now), next: '  Rahmen \n bauen ' };
    await s.apply(keepDraft(s.get(), d));
    expect((await reloaded()).settings[0]!.draft).toEqual(d);
    const undo = await s.apply(saveTraining(s.get(), d, now));
    expect(s.get().trainings).toEqual([{ id: d.id, day: '2026-10-06', createdAt: now.getTime(), stuck: [], next: 'Rahmen bauen' }]);
    expect(settingsOf(s.get()).draft).toBeUndefined();
    await s.apply(undo);
    expect(s.get().trainings).toEqual([]);
    expect(settingsOf(s.get()).draft).toEqual(d);
  });
  it('doppelt getippt ist einmal gespeichert', async () => {
    const d = emptyDraft(now);
    await Promise.all([s.apply(saveTraining(s.get(), d, now)), s.apply(saveTraining(s.get(), d, now))]);
    expect(s.get().trainings).toHaveLength(1);
  });
  it('nachgetragen gehört es zum Fokus von damals', async () => {
    await s.apply(startFocus(s.get(), 'side-u', new Date(2026, 8, 1, 12)));
    await s.apply(saveTraining(s.get(), { ...emptyDraft(new Date(2026, 8, 3)), reached: 'tried' }, now));
    await s.apply(startFocus(s.get(), 'mount-u', new Date(2026, 8, 20, 12)));
    const [side, mount] = s.get().focuses;
    expect(focusFor(s.get(), { id: 'x', day: '2026-09-10', stuck: [] })?.id).toBe(side!.id);
    expect(focusFor(s.get(), { id: 'x', day: '2026-09-25', stuck: [] })?.id).toBe(mount!.id);
    expect(focusFor(s.get(), { id: 'x', day: '2026-08-10', stuck: [] })).toBeUndefined();
    // Moved to a day before any focus: the answer about the focus goes with it.
    const t = s.get().trainings[0]!;
    await s.apply(saveTraining(s.get(), { ...draftOf(t), day: '2026-08-10' }, now));
    expect(s.get().trainings[0]).toEqual({ id: t.id, day: '2026-08-10', createdAt: t.createdAt, stuck: [] });
  });
});

describe('Fokus', () => {
  it('ohne Training verschwindet er spurlos, sonst endet er', async () => {
    await s.apply(startFocus(s.get(), 'side-u', now));
    await s.apply(startFocus(s.get(), 'mount-u', now));
    expect(s.get().focuses).toHaveLength(1);
    expect(startFocus(s.get(), 'mount-u', now)).toEqual([]);
    await s.apply(saveTraining(s.get(), emptyDraft(now), now));
    const before = plain(s);
    const undo = await s.apply(startFocus(s.get(), 'guard-u', now));
    expect(s.get().focuses.map((f) => [f.spot, f.endDay])).toEqual([['mount-u', '2026-10-06'], ['guard-u', undefined]]);
    await s.apply(undo);
    expect(plain(s)).toEqual(before);
  });
});

it('„Wenn“, „dann“ und Satzzeichen stehen nicht doppelt da', () => {
  const [op] = saveAnswer({ spot: 'side-u', when: ' Wenn der andere drückt, ', then: 'dann  Rahmen bauen.' }, now) as [Extract<Op, { put: unknown }>];
  expect(op.put).toMatchObject({ when: 'der andere drückt', then: 'Rahmen bauen' });
  expect(saveAnswer({ spot: 'side-u', when: 'wenn ', then: 'x' }, now)).toEqual([]);
});

it('Sicherung laden ersetzt alles und lässt sich zurücknehmen', async () => {
  await s.apply(saveTraining(s.get(), emptyDraft(now), now));
  const before = plain(s);
  const old = await s.replace({ trainings: [], focuses: [], answers: [], settings: [] });
  expect((await reloaded()).trainings).toEqual([]);
  await s.replace(old);
  expect(await reloaded()).toEqual(before);
});

it('ein Fehler beim Schreiben ändert nichts, danach geht es weiter', async () => {
  await s.apply(saveTraining(s.get(), emptyDraft(now), now));
  const before = plain(s);
  await expect(s.apply([{ t: 'trainings', put: { id: 'x', day: '2026-10-07', createdAt: 1, stuck: [], next: (() => 1) as unknown as string } }])).rejects.toThrow();
  expect(plain(s)).toEqual(before);
  expect(await reloaded()).toEqual(before);
  await s.apply(startFocus(s.get(), 'side-u', now));
  expect(s.get().focuses).toHaveLength(1);
});

/** mulberry32: the same „random“ in every run. */
const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

it.each([1, 2, 3, 4])('zufällige Bedienung %i: nichts geht verloren, Rückgängig ist genau', async (seed) => {
  const rnd = random(seed);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)]!;
  const t = new Date(2026, 0, 5, 21);
  for (let i = 0; i < 250; i++) {
    t.setHours(t.getHours() + Math.floor(rnd() * 60));
    const d = s.get();
    const draft = (): Draft => {
      const base: Draft = rnd() < 0.3 && d.trainings.length ? draftOf(pick(d.trainings)) : (settingsOf(d).draft ?? emptyDraft(t));
      const back = new Date(t.getFullYear(), t.getMonth(), t.getDate() - Math.floor(rnd() * 40), 12);
      return { ...base, day: rnd() < 0.3 ? dayKey(back) : base.day, reached: pick<Reached | undefined>(['no', 'tried', 'worked', undefined]), stuck: SPOT_IDS.filter(() => rnd() < 0.15), next: pick(['', ' ', 'Rahmen', undefined]) };
    };
    const ops: Op[] = pick<() => Op[]>([
      () => saveTraining(d, draft(), t), () => saveTraining(d, draft(), t),
      () => keepDraft(d, { ...draft(), editing: undefined } as Draft), () => startFocus(d, pick(SPOT_IDS), t), () => endFocus(d, t), () => keepFocus(d), () => quietBackup(d, t),
      () => saveAnswer({ spot: pick(SPOT_IDS), when: pick(['a', '']), then: 'b' }, t),
      () => (d.trainings.length ? [{ t: 'trainings', del: pick(d.trainings).id }] : []),
    ])();
    const before = plain(s);
    const undo = await s.apply(ops);
    if (rnd() < 0.3) {
      await s.apply(undo);
      expect(plain(s)).toEqual(before);
    }
    const g = s.get();
    expect(g.focuses.filter((f) => !f.endDay).length).toBeLessThanOrEqual(1);
    for (const f of g.focuses) if (f.endDay) expect(f.endDay >= f.startDay).toBe(true);
    for (const x of g.trainings) {
      if (x.focusId) expect(g.focuses.some((f) => f.id === x.focusId)).toBe(true);
      else expect(x.reached).toBeUndefined();
    }
    if (i % 50 === 49) expect(await reloaded()).toEqual(plain(s));
  }
});

it('zwei Jahre Alltag: Hinweise bleiben selten und jeder Fokus bekommt Zeit', async () => {
  const rnd = random(9);
  const weak: Record<string, number> = { 'side-u': 0.6, 'mount-u': 0.5, 'guard-u': 0.45, 'back-u': 0.3, 'guard-o': 0.35, stand: 0.15 };
  let hints = 0;
  let backups = 0;
  const lengths: number[] = [];
  const d0 = new Date(2026, 0, 6, 22);
  let count = 0;
  for (let w = 0; w < 104; w++) for (const off of [0, 2]) {
    const at = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + w * 7 + off, 22);
    if (rnd() < 0.15) continue;
    const f = currentFocus(s.get().focuses);
    if (f) weak[f.spot] = (weak[f.spot] ?? 0.2) * 0.93;
    const reached: Reached | undefined = f ? (rnd() < 0.35 ? 'no' : rnd() < 0.6 ? 'tried' : 'worked') : undefined;
    const draft: Draft = { ...emptyDraft(at), stuck: SPOT_IDS.filter((x) => rnd() < (weak[x] ?? 0.04)), ...(reached ? { reached } : {}) };
    expect(isUntouched({ ...draft, stuck: [], reached: undefined } as Draft)).toBe(true);
    await s.apply(saveTraining(s.get(), draft, at));
    count++;
    const ordered = inOrder(s.get().trainings);
    const cur = currentFocus(s.get().focuses);
    if (!cur) {
      const next = suggestion(ordered);
      if (next) await s.apply(startFocus(s.get(), next.spot, at));
    } else {
      const st = focusStats(ordered, cur.id);
      if (focusIsRipe(st, cur)) {
        hints++;
        const next = suggestion(ordered, cur.spot);
        if (next && rnd() < 0.7) {
          lengths.push(st.n);
          await s.apply(startFocus(s.get(), next.spot, at));
        } else await s.apply(keepFocus(s.get()));
      }
    }
    if (backupIsDue(s.get(), at)) {
      backups++;
      await s.apply(quietBackup(s.get(), at));
    }
  }
  expect(count).toBeGreaterThan(160);
  expect(hints).toBeLessThan(count / 4);
  expect(Math.min(...lengths)).toBeGreaterThanOrEqual(3);
  expect(backups).toBeLessThanOrEqual(24);
  console.info(`${count} Trainings, ${hints} Fragen zum Fokus, ${lengths.length} Wechsel, im Schnitt nach ${(lengths.reduce((a, b) => a + b, 0) / lengths.length).toFixed(1)} Trainings, ${backups} Hinweise auf die Sicherung`);
});

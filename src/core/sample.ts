import type { SpotId } from './spots';
import { spot } from './spots';
import { dayKey } from './time';
import type { Data, Focus, Reached, Training } from './types';

/** Made-up trainings for the trial build and for screenshots: two evenings a week, one break, three focuses. */
export function sampleData(now: Date, count = 37): Data {
  let seed = 11;
  const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 16) / 65536;
  const days: string[] = [];
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12);
  while (days.length < count) {
    // Tuesdays and Thursdays, some left out, two weeks off in between.
    const back = days.length;
    if ((d.getDay() === 2 || d.getDay() === 4) && rnd() > 0.12 && !(back === 15 && rnd() > 0.2)) days.unshift(dayKey(d));
    d.setDate(d.getDate() - 1);
  }
  const plan: [SpotId, number, number][] = [['guard-u', 6, 17], ['mount-u', 17, 31], ['side-u', 31, count]];
  const focuses: Focus[] = plan.map(([s, from, to], i) => ({
    id: `f${i}`, spot: s, startDay: days[from]!, startedAt: new Date(`${days[from]}T12:00`).getTime() + i,
    ...(to < count ? { endDay: days[to - 1]! } : {}),
  }));
  const often: [SpotId, (i: number) => number][] = [
    ['side-u', (i) => (i < 31 ? 0.62 : 0.5)], ['mount-u', (i) => (i < 17 ? 0.6 : i < 25 ? 0.4 : 0.15)], ['guard-u', (i) => (i < 9 ? 0.55 : 0.2)],
    ['guard-o', () => 0.34], ['back-u', () => 0.2], ['half-u', () => 0.24], ['stand', () => 0.14], ['turtle-u', () => 0.08], ['mount-o', () => 0.1],
  ];
  const shown = ['Umdrehen aus der Guard', 'Kimura aus der Guard', 'Mit dem Knie an den Beinen vorbei', 'Befreiung aus der Mount', 'Hüftwurf', 'Rücken halten', 'Kragenwürger aus der Mount', 'Armhebel aus der Guard'];
  const next = ['Unterarme früher dazwischen, nicht erst, wenn er liegt', 'Trainer fragen: Wohin mit dem unteren Arm?', 'Nicht flach auf dem Rücken liegen bleiben', 'Eine Runde langsam in Side Control starten', 'Griffe zuerst lösen', 'Beim Brücken über die Schulter, nicht gerade nach oben'];
  const trainings: Training[] = days.map((day, i) => {
    const f = plan.findIndex(([, from, to]) => i >= from && i < to);
    const r = rnd();
    const reached: Reached | undefined = f < 0 ? undefined : r < 0.34 ? 'no' : r < 0.72 ? 'tried' : 'worked';
    const t: Training = { id: `t${i}`, day, createdAt: new Date(`${day}T21:40`).getTime(), stuck: often.filter(([, p]) => rnd() < p(i)).map(([s]) => s) };
    if (f >= 0) Object.assign(t, { focusId: `f${f}`, reached });
    if (rnd() < 0.7) t.shown = shown[Math.floor(rnd() * shown.length)]!;
    if (rnd() < 0.55 || i === count - 1) t.next = i === count - 1 ? next[0]! : next[Math.floor(rnd() * next.length)]!;
    return t;
  });
  const answers = (['guard-u', 'mount-u', 'side-u'] as const).flatMap((s, i) => spot(s).ideas.map(([when, then], k) => ({ id: `a${i}${k}`, spot: s, when, then, createdAt: focuses[i]!.startedAt + k })));
  return { trainings, focuses, answers, settings: [{ id: 'main', lastBackupAt: now.getTime() - 6 * 86_400_000, belt: { color: 'white', stripes: 3, from: dayKey(new Date(now.getFullYear() - 1, now.getMonth() - 7, 3, 12)), since: days[Math.max(0, count - 13)]! } }] };
}

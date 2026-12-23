import type { ReactNode } from 'react';
import { Pencil } from 'lucide-react';
import { BELT_COLORS, beltName, BELTS, howLong, MAX_STRIPES, monthsPerStripe, wayFrom, withColor, withStripes } from '../../core/belt';
import { stuckCounts } from '../../core/stats';
import { isDay, shortDate, trainingDay } from '../../core/time';
import type { Belt, Day, Training } from '../../core/types';
import { saveBelt } from '../../db/actions';
import { settingsOf } from '../../db/store';
import { BeltStrip, Choice, Header, Section, sinceStripe } from '../parts';
import { useNow, useTrainings } from '../hooks';
import { act, toast } from '../toast';

const COLORS = BELT_COLORS.map((c) => [c, BELTS[c].color] as const);
const STRIPES = Array.from({ length: MAX_STRIPES + 1 }, (_, i) => [String(i), String(i)] as const);

/** The real belt from the real coach: where I stand, and what is known about the way on. */
export function BeltScreen() {
  const { data, ordered } = useTrainings();
  const today = trainingDay(useNow());
  const belt = settingsOf(data).belt;
  const save = (b: Belt) => void act(saveBelt(data, b), beltName(b));
  const sub = belt && sinceStripe(ordered, belt);
  return (
    <main>
      <Header title="Dein Gürtel" fallback="trainings" />
      {belt && (
        <div className="px-4 pb-2 pt-1">
          <BeltStrip belt={belt} />
          <p className="pt-3 text-lg font-bold">{beltName(belt)}</p>
          {sub && <p className="text-muted">{sub}</p>}
        </div>
      )}
      <Section title="Farbe"><Choice five label="Farbe" of={COLORS} value={belt?.color} onPick={(c) => c !== belt?.color && save(withColor(belt, c, today))} /></Section>
      {belt && (
        <>
          <Section title="Streifen"><Choice five label="Streifen" of={STRIPES} value={String(belt.stripes)} onPick={(n) => Number(n) !== belt.stripes && save(withStripes(belt, Number(n), today))} /></Section>
          <div className="divide-y divide-line px-4 pt-4">
            <DayRow label={belt.color === 'white' ? 'Mit BJJ angefangen' : `${BELTS[belt.color].name} seit`} value={belt.from} today={today} set={(from) => save({ ...belt, from })} />
            {belt.stripes > 0 && <DayRow label="Letzter Streifen" value={belt.since} today={today} set={(since) => save({ ...belt, since })} />}
          </div>
          <Next belt={belt} ordered={ordered} today={today} />
        </>
      )}
      <div className="h-10" />
    </main>
  );
}

const DayRow = ({ label, value, today, set }: { label: string; value: Day | undefined; today: Day; set: (d: Day) => void }) => (
  <label className="open-row relative flex-wrap">
    <span className="grow font-bold">{label}</span>
    <span className="flex items-center gap-3">
      <span className={value ? '' : 'text-muted'}>{value ? shortDate(value, today) : 'Tag wählen'}</span>
      <Pencil size={18} aria-hidden className="shrink-0 text-muted" />
    </span>
    <input
      type="date" className="day-field absolute inset-0 size-full opacity-0" max={today} value={value ?? ''}
      onChange={(e) => isDay(e.target.value) && (e.target.value <= today ? set(e.target.value) : toast('Der Tag liegt in der Zukunft.'))}
    />
  </label>
);

const de = (n: number) => n.toLocaleString('de-DE');

/** No date and no percentage: nobody but the coach knows. Averages to compare with instead. */
function Next({ belt, ordered, today }: { belt: Belt; ordered: readonly Training[]; today: Day }) {
  const { color, stripes, from, since } = belt;
  const { name } = BELTS[color];
  const way = wayFrom(color);
  const next = way[0];
  if (!next) return null;
  const white = color === 'white';
  return (
    <>
      {stripes < MAX_STRIPES && (
        <Section title="Wann kommt der nächste Streifen?">
          <p>Dafür gibt es keine feste Regel. Gleichmäßig verteilt wäre es etwa alle {monthsPerStripe(color)} Monate.{since && stripes > 0 && ` Deinen letzten hast du ${since === today ? '' : 'vor '}${howLong(since, today)} bekommen.`}</p>
        </Section>
      )}
      <Section title={`Wann kommt der ${BELTS[next.to].name}?`}>
        <p>
          Im Schnitt nach {de(next.years)} Jahren als {name}{BELTS[color].least && `, frühestens nach ${de(BELTS[color].least)}`}.
          {from && ` ${white ? 'Du trainierst' : `Du bist ${name}`} seit ${howLong(from, today)}.`}
        </p>
        <p className="pt-2">{stripes === MAX_STRIPES && 'Nach dem vierten Streifen ist er meist der nächste Schritt. '}Das entscheidet dein Trainer, ein festes Datum gibt es nicht.</p>
      </Section>
      {white && (
        <Section title="Worauf Trainer oft achten">
          <ul className="list-disc space-y-1 pl-5 marker:text-line-strong">
            <li>Du kommst aus Side Control, Mount und Rücken wieder heraus.</li>
            <li>Du verteidigst deine Guard und kommst an den Beinen des anderen vorbei.</li>
            <li>Oben bleibst du oben, und ein paar Abschlüsse klappen.</li>
            <li>Du kommst regelmäßig und passt auf deine Partner auf.</li>
          </ul>
          <Escapes ordered={ordered} />
          <p className="pt-3">Das ist in vielen Schulen ähnlich, aber nirgends festgelegt. Frag deinen Trainer, was dir noch fehlt.</p>
        </Section>
      )}
      {way.length > 1 && (
        <Section title="Und danach">
          <ul className="divide-y divide-line">
            {way.slice(1).map((w) => (
              <li key={w.to} className="flex items-center gap-4 py-3">
                <BeltStrip small belt={{ color: w.to, stripes: 0 }} />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{BELTS[w.to].name}</span>
                  <span className="block text-sm text-muted">{de(w.years)} Jahre als {BELTS[w.from].name}, mindestens {de(BELTS[w.from].least!)}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="pt-2">Vom {name} bis zum Schwarzgurt sind das im Schnitt etwa {Math.round(way.reduce((n, w) => n + w.years, 0))} Jahre.</p>
        </Section>
      )}
      <p className="px-4 pt-6 text-sm text-muted">Schnitt: Umfrage unter 1.948 Leuten, eigene Angaben. Mindestzeiten: Verband IBJJF.{white && ' Zum Blaugurt gibt es keine, nur ein Alter ab 16.'}</p>
    </>
  );
}

/** The one point of the list this app knows something about. */
function Escapes({ ordered }: { ordered: readonly Training[] }): ReactNode {
  const { of, at } = stuckCounts(ordered);
  if (of < 5) return null;
  const times = ([['side-u', 'Side Control'], ['mount-u', 'Mount'], ['back-u', 'Rücken']] as const).map(([id, name]) => `${name} ${at.get(id) ?? 0}-mal`);
  return <p className="pt-3">So oft hingst du in den letzten {of} Trainings unten fest: {times.join(', ')}.</p>;
}

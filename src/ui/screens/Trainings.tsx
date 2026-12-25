import { useMemo, useState } from 'react';
import { cloths, PER_CLOTH } from '../../core/cloth';
import { spot } from '../../core/spots';
import { monthName, shortDate, trainingDay } from '../../core/time';
import type { Training } from '../../core/types';
import { Plus } from 'lucide-react';
import { beltName } from '../../core/belt';
import { settingsOf } from '../../db/store';
import { BeltStrip, Cloth, Foot, Go, Header, sinceStripe } from '../parts';
import { useNow, useTrainings } from '../hooks';
import { go } from '../router';
import { takeSewn } from '../sewn';

const REACHED = { no: 'Fokus kam nicht vor', tried: 'Fokus probiert', worked: 'Fokus geklappt' } as const;
/** About a year. More than that at once makes searching slow. */
const FIRST = 100;
const placesOf = (t: Training) => t.stuck.map((s) => spot(s).name.replace(',', '')).join(', ');

export function Trainings() {
  const { data, ordered } = useTrainings();
  const belt = settingsOf(data).belt;
  const [sewn] = useState(() => takeSewn('trainings'));
  const today = trainingDay(useNow());
  const [q, setQ] = useState('');
  const [everything, setEverything] = useState(false);
  const all = useMemo(() => cloths(ordered), [ordered]);
  const { months, more } = useMemo(() => {
    const need = q.trim().toLocaleLowerCase('de');
    const hit = (t: Training) => !need || [t.next, t.shown, placesOf(t)].some((s) => s?.toLocaleLowerCase('de').includes(need));
    const out: [string, Training[]][] = [];
    const hits = [...ordered].reverse().filter(hit);
    const some = everything ? hits : hits.slice(0, FIRST);
    for (const t of some) {
      const m = monthName(t.day);
      if (out.at(-1)?.[0] === m) out.at(-1)![1].push(t);
      else out.push([m, [t]]);
    }
    return { months: out, more: hits.length - some.length };
  }, [ordered, q, everything]);
  const done = all.slice(0, -1);
  const at = ordered.findIndex((t) => t.id === sewn) - done.length * PER_CLOTH;

  return (
    <>
      <main>
        <Header title={ordered.length === 1 ? '1 Training' : `${ordered.length} Trainings`} />
        <Cloth lines={all.at(-1)!} sew={at < 0 ? undefined : at} />
        <p className="px-4 pt-3 text-sm text-muted">Jedes Training ist eine Naht. Gelb: Fokus geklappt.</p>
        <div className="px-4 pt-5">
          {belt ? (
            <button className="block w-full pt-0.5 text-left" onClick={() => go('guertel')}>
              <BeltStrip belt={belt} />
              <span className="open-row">
                <span className="min-w-0 flex-1"><span className="block font-bold">{beltName(belt)}</span>{sinceStripe(ordered, belt) && <span className="block text-sm text-muted">{sinceStripe(ordered, belt)}</span>}</span>
                <Go />
              </span>
            </button>
          ) : (
            <button className="new-btn" onClick={() => go('guertel')}><Plus size={20} aria-hidden />Gürtel und Streifen eintragen</button>
          )}
        </div>
        {done.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 px-4 pt-5">
            {done.map((lines, i) => (
              <li key={i}>
                <Cloth lines={lines} />
                <span className="mt-1 block text-sm text-muted">{monthName(ordered[i * PER_CLOTH]!.day)} bis {monthName(ordered[(i + 1) * PER_CLOTH - 1]!.day)}</span>
              </li>
            ))}
          </ul>
        )}
        {ordered.length >= 8 && <div className="px-4 pt-5"><input type="search" className="line-field" aria-label="Trainings durchsuchen" placeholder="Suchen, zum Beispiel Kimura" value={q} onChange={(e) => setQ(e.target.value)} /></div>}
        {ordered.length === 0 && <p className="px-4 pt-6">Hier stehen deine Trainings, sobald du eins eingetragen hast.</p>}
        {q && months.length === 0 && <p className="px-4 pt-6">Nichts gefunden.</p>}
        {months.map(([m, ts]) => (
          <section key={m} className="px-4 pt-7 [content-visibility:auto] [contain-intrinsic-size:auto_500px]">
            <h2 className="text-lg font-bold">{m}</h2>
            <ul className="divide-y divide-line">
              {ts.map((t) => (
                <li key={t.id}>
                  <button className="open-row" onClick={() => go(`training-${t.id}`)}>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{shortDate(t.day, today)}</span>
                      {t.shown && <span className="block">{t.shown}</span>}
                      <span className="block text-sm text-muted">{[t.reached && REACHED[t.reached], t.stuck.length ? `Festgehangen: ${placesOf(t)}` : ''].filter(Boolean).join('. ')}</span>
                      {/* A hit has to show why it is one. */}
                      {q.trim() && t.next && <span className="block text-sm">{t.next}</span>}
                    </span>
                    <Go />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {more > 0 && <button className="text-btn mx-4 mt-3" onClick={() => setEverything(true)}>{more} ältere zeigen</button>}
        <div className="h-8" />
      </main>
      <Foot nav="trainings" />
    </>
  );
}

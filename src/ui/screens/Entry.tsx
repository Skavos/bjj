import { useEffect, useRef, useState } from 'react';
import { spot, type SpotId } from '../../core/spots';
import { isDay, trainingDay, when } from '../../core/time';
import type { Draft, Reached } from '../../core/types';
import { draftOf, emptyDraft, focusFor, isUntouched, keepDraft, saveTraining } from '../../db/actions';
import { settingsOf, store, useData } from '../../db/store';
import { Choice, FocusTag, Foot, Header, Tiles } from '../parts';
import { useNow } from '../hooks';
import { back, go } from '../router';
import { markSewn } from '../sewn';
import { act, hush, toast } from '../toast';

/** Typed but not yet on the disk: opened again within that moment, or after a failed write, it is still there. */
let pending: Draft | undefined;

const CHOICES: readonly [Reached, string][] = [['no', 'Kam nicht vor'], ['tried', 'Probiert'], ['worked', 'Geklappt']];

/**
 * One page, nothing required: opening it and tapping „Speichern“ is a complete entry.
 * A new entry is kept while it is being made; a changed one is saved on leaving.
 */
export function Entry({ id }: { id?: string }) {
  const data = useData();
  const now = useNow();
  const old = id ? data.trainings.find((t) => t.id === id) : undefined;
  const [d, setD] = useState<Draft>(() => (old ? draftOf(old) : (pending ?? settingsOf(data).draft ?? emptyDraft(now))));
  const live = useRef(d);
  const dirty = useRef(false);
  const timer = useRef(0);
  /** A double tap must not save twice: „Rückgängig“ would then only undo the second, empty change. */
  const busy = useRef(false);
  const once = (job: () => Promise<void>) => async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      await job();
    } finally {
      busy.current = false;
    }
  };
  const focus = focusFor(data, d);
  const today = trainingDay(now);
  const day = when(d.day, today);

  const flush = () => {
    window.clearTimeout(timer.current);
    if (!dirty.current || live.current.editing) return;
    dirty.current = false;
    const d = live.current;
    void act(keepDraft(store.get(), isUntouched(d) ? undefined : d)).then((ok) => {
      if (ok && pending === d) pending = undefined;
    });
  };
  const change = (p: Partial<Draft>) => {
    live.current = { ...live.current, ...p };
    dirty.current = true;
    if (!live.current.editing) pending = live.current;
    setD(live.current);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, 250);
  };
  useEffect(hush, []);
  useEffect(() => {
    const hide = () => document.visibilityState === 'hidden' && flush();
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      if (dirty.current && live.current.editing) {
        dirty.current = false;
        void act(saveTraining(store.get(), live.current, new Date()), 'Geändert');
      } else flush();
    };
    // Only on leaving: everything needed is in refs.
  }, []);

  const save = once(async () => {
    window.clearTimeout(timer.current);
    if (d.editing && !dirty.current) return back('trainings');
    const was = dirty.current;
    dirty.current = false;
    // First as a draft, so that „Rückgängig“ brings back everything, however fast it was.
    if (was && !d.editing) await act(keepDraft(store.get(), live.current));
    if (!(await act(saveTraining(store.get(), live.current, new Date()), d.editing ? 'Geändert' : 'Eingetragen'))) return void (dirty.current = was);
    if (d.editing) return back('trainings');
    pending = undefined;
    markSewn(live.current.id);
    go('heute', { replace: true });
  });
  const remove = once(async () => {
    window.clearTimeout(timer.current);
    dirty.current = false;
    if (!d.editing) {
      // Same as when saving: „Rückgängig“ needs the last letters too.
      await act(keepDraft(store.get(), live.current));
      pending = undefined;
    }
    if (await act(d.editing ? [{ t: 'trainings', del: d.id }] : keepDraft(store.get(), undefined), d.editing ? 'Training gelöscht' : 'Verworfen')) back(d.editing ? 'trainings' : 'heute');
  });
  const tap = (s: SpotId) => change({ stuck: live.current.stuck.includes(s) ? live.current.stuck.filter((x) => x !== s) : [...live.current.stuck, s] });

  return (
    <>
      <main>
        <Header title="Training" fallback={id ? 'trainings' : 'heute'}>
          <label className="relative grid min-h-12 shrink-0 place-items-center text-[0.9375rem] font-semibold underline decoration-line-strong decoration-1 underline-offset-5">
            Tag: {['Heute', 'Gestern'].includes(day) ? day.toLowerCase() : day}
            <input
              type="date" aria-label="Tag des Trainings" className="day-field absolute inset-0 size-full opacity-0" max={today} value={d.day}
              onChange={(e) => isDay(e.target.value) && (e.target.value <= today ? change({ day: e.target.value }) : toast('Der Tag liegt in der Zukunft.'))}
            />
          </label>
        </Header>

        {focus && (
          <section className="px-4 pb-6">
            <h2 className="mb-2 flex flex-wrap items-center gap-2 text-lg font-bold"><FocusTag />{spot(focus.spot).name}</h2>
            <Choice label="Wie lief dein Fokus?" of={CHOICES} value={d.reached} onPick={(v) => change({ reached: d.reached === v ? undefined : v })} />
          </section>
        )}

        <section className="px-4">
          <h2 className="mb-2 text-lg font-bold">Wo hingst du fest?</h2>
          {data.trainings.length < 3 && <p className="-mt-1 mb-2 text-sm text-muted">Tippe alles an, was vorkam. Du bist die kräftige Figur.</p>}
          <Tiles marked={d.stuck} onTap={tap} />
        </section>

        <div className="space-y-5 px-4 pt-7">
          <Field label="Fürs nächste Mal" placeholder="Idee oder Frage an den Trainer" value={d.next} set={(next) => change({ next })} />
          <Field label="Das haben wir geübt" placeholder="Technik von heute" value={d.shown} set={(shown) => change({ shown })} />
        </div>
        {(d.editing || !isUntouched(d)) && <button className="text-btn mx-4 mt-4" onClick={remove}>{d.editing ? 'Training löschen' : 'Eintrag verwerfen'}</button>}
        <div className="h-4" />
      </main>
      <Foot action={<button className="belt" onClick={save}>Speichern</button>} />
    </>
  );
}

const Field = ({ label, placeholder, value, set }: { label: string; placeholder: string; value: string | undefined; set: (s: string) => void }) => (
  <label className="block">
    <span className="text-lg font-bold">{label}</span>
    <textarea rows={1} className="line-field" placeholder={placeholder} value={value ?? ''} onChange={(e) => set(e.target.value)} />
  </label>
);

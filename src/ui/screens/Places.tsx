import { useState } from 'react';
import { ChevronDown, Pencil, Plus } from 'lucide-react';
import { spot, SPOT_IDS, type SpotId } from '../../core/spots';
import { beforeAndSince, notesAt, stuckCounts, type Counts } from '../../core/stats';
import { recallCards } from '../../core/recall';
import { trainingDay, when } from '../../core/time';
import type { Answer } from '../../core/types';
import { answersAt, endFocus, saveAnswer, startFocus } from '../../db/actions';
import { store } from '../../db/store';
import { BackButton, bigName, FocusTag, Foot, Go, Header, Hero, IfThen, Section, Share } from '../parts';
import { Figure } from '../Figures';
import { useNow, useTrainings } from '../hooks';
import { go } from '../router';
import { act, toast } from '../toast';

const howOften = (n: number, of: number) => (of === 1 ? (n ? 'Im letzten Training' : 'Im letzten Training nicht') : n === 0 ? `Nie in ${of} Trainings` : `${n} von ${of} Trainings`);

/** The answer first: where it happens most. The rest in the order of the tiles. */
export function Places() {
  const { ordered, focus } = useTrainings();
  const counts = stuckCounts(ordered);
  const at = (s: SpotId) => counts.at.get(s) ?? 0;
  const often = SPOT_IDS.filter((s) => at(s) > 0).sort((a, b) => at(b) - at(a));
  const rest = SPOT_IDS.filter((s) => at(s) === 0);
  return (
    <>
      <main>
        <Header title="Positionen" />
        {often.length > 0 && <><Section title="Hier hingst du fest"><List of={often} counts={counts} focus={focus?.spot} /></Section><Section title="Alle anderen"><List of={rest} focus={focus?.spot} /></Section></>}
        {often.length === 0 && <div className="px-4"><p>In welcher hängst du oft fest?</p><List of={rest} focus={focus?.spot} /></div>}
        <div className="h-6" />
      </main>
      <Foot nav="positionen" />
    </>
  );
}
const List = ({ of, counts, focus }: { of: readonly SpotId[]; counts?: Counts; focus: SpotId | undefined }) => (
  <ul className="divide-y divide-line">
    {of.map((id) => (
      <li key={id}>
        <button className="open-row [--ground:var(--bg)]" onClick={() => go(`position-${id}`)}>
          <Figure at={id} className="w-[68px] shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 font-bold">{spot(id).name}{id === focus && <FocusTag />}</span>
            {counts && <><span className="block pb-1 text-sm text-muted">{howOften(counts.at.get(id)!, counts.of)}</span><Share n={counts.at.get(id)!} of={counts.of} /></>}
          </span>
          <Go />
        </button>
      </li>
    ))}
  </ul>
);

export function Place({ id }: { id: SpotId }) {
  const { data, ordered, focus } = useTrainings();
  const now = useNow();
  const s = spot(id);
  const isFocus = focus?.spot === id;
  const answers = answersAt(data, id);
  const notes = notesAt(ordered, data.focuses, id);
  const counts = stuckCounts(ordered);
  const [all, setAll] = useState(false);
  const change = isFocus ? beforeAndSince(ordered, focus) : null;
  const ends = focus && !isFocus && data.trainings.some((t) => t.focusId === focus.id);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(recallCards(answers));
      toast('Kopiert. In Recall unter „Erstellen“ einfügen.');
    } catch {
      toast('Kopieren hat nicht geklappt.');
    }
  };

  return (
    <>
      <main>
        <Hero small at={id} left={<BackButton to="positionen" />} {...(isFocus ? { tag: <FocusTag>Dein Fokus</FocusTag> } : {})} name={<h1 className={bigName}>{s.name}</h1>}
          {...(counts.of ? { line: `Festgehangen: ${howOften(counts.at.get(id) ?? 0, counts.of)}` } : {})} />
        {change && <p className="px-4 pt-5">Vor dem Fokus hingst du hier in {change.before[0]} von {change.before[1]} Trainings fest, seitdem in {change.since[0]} von {change.since[1]}.</p>}
        <Section title="Dein Plan"><Plan id={id} answers={answers} /></Section>
        <Section title="So könnt ihr es üben"><p>{s.round.start} Du gewinnst {s.round.you}, der andere {s.round.other}. Dann von vorn.</p></Section>
        {notes.length > 0 && (
          <Section title="Notizen">
            <ul className="divide-y divide-line">
              {(all ? notes : notes.slice(0, 3)).map((t) => (
                <li key={t.id}>
                  <button className="open-row" onClick={() => go(`training-${t.id}`)}>
                    <span className="min-w-0 flex-1">
                      {t.next && <span className="block">{t.next}</span>}
                      <span className={`block ${t.next ? 'text-sm text-muted' : ''}`}>{when(t.day, trainingDay(now))}{t.shown && `, ${t.shown}`}</span>
                    </span>
                    <Go />
                  </button>
                </li>
              ))}
            </ul>
            {!all && notes.length > 3 && <More onClick={() => setAll(true)}>Alle {notes.length} Notizen</More>}
          </Section>
        )}
        {(answers.length > 0 || isFocus) && (
          <div className="flex flex-col items-start px-4 pt-6">
            {answers.length > 0 && <button className="text-btn" onClick={copy}>Plan als Karten für Recall kopieren</button>}
            {isFocus && <button className="text-btn" onClick={() => act(endFocus(data, new Date()), 'Kein Fokus mehr')}>Fokus beenden</button>}
          </div>
        )}
        <div className="h-8" />
      </main>
      {!isFocus && (
        <Foot
          action={
            <>
              {ends && <p className="pb-2 text-center text-sm text-muted">Dein Fokus {spot(focus.spot).name} endet damit.</p>}
              <button className="belt" onClick={async () => { if (await act(startFocus(store.get(), id, new Date()), `Neuer Fokus: ${s.name}`)) go('heute'); }}>Als Fokus nehmen</button>
            </>
          }
        />
      )}
    </>
  );
}

/** Shows more on the same page: arrow down, never to the right. */
const More = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
  <button className="flex min-h-12 items-center gap-1.5 font-semibold" onClick={onClick}>{children}<ChevronDown size={20} aria-hidden className="text-muted" /></button>
);

function Plan({ id, answers }: { id: SpotId; answers: readonly Answer[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [more, setMore] = useState(answers.length === 0);
  const ideas = spot(id).ideas.filter(([w]) => !answers.some((a) => a.when === w));
  return (
    <>
      <ul className="divide-y divide-line">
        {answers.map((a) => (
          <li key={a.id}>
            {open === a.id ? <Editor id={id} answer={a} close={() => setOpen(null)} /> : (
              <button className="open-row" aria-label={`Wenn ${a.when}, dann ${a.then}. Bearbeiten`} onClick={() => setOpen(a.id)}>
                <span className="min-w-0 flex-1"><IfThen {...a} /></span>
                <Pencil size={18} aria-hidden className="shrink-0 text-muted" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {more && ideas.length > 0 && (
        <>
          <p className="text-sm text-muted">Vorschläge. Was dein Trainer zeigt, geht vor.</p>
          <ul className="divide-y divide-line">
            {ideas.map(([w, t]) => (
              <li key={w} className="flex items-center gap-3 py-3">
                <span className="min-w-0 flex-1">Wenn {w}, dann {t}.</span>
                <button className="outline-btn shrink-0" aria-label={`Nehmen: Wenn ${w}`} onClick={() => act(saveAnswer({ spot: id, when: w, then: t }, new Date()), 'In deinen Plan übernommen')}>Nehmen</button>
              </li>
            ))}
          </ul>
        </>
      )}
      {!more && ideas.length > 0 && <More onClick={() => setMore(true)}>Vorschläge</More>}
      {open === 'new' ? <Editor id={id} close={() => setOpen(null)} /> : (
        <button className="mt-2 flex min-h-12 w-full items-center gap-2 rounded-[3px] border-[1.5px] border-dashed border-line-strong px-4 font-semibold" onClick={() => setOpen('new')}>
          <Plus size={20} aria-hidden />Selbst schreiben
        </button>
      )}
    </>
  );
}

function Editor({ id, answer, close }: { id: SpotId; answer?: Answer; close: () => void }) {
  const [w, setW] = useState(answer?.when ?? '');
  const [t, setT] = useState(answer?.then ?? '');
  const save = async () => {
    const ops = saveAnswer({ ...answer, spot: id, when: w, then: t }, new Date());
    if (!ops.length) return toast('Bitte beide Zeilen ausfüllen.');
    if (await act(ops, answer ? 'Geändert' : 'Hinzugefügt')) close();
  };
  return (
    <div className="space-y-2 py-3">
      <label className="block"><span className="font-bold">Wenn</span><textarea autoFocus rows={1} className="line-field" placeholder="der andere aufsteht" value={w} onChange={(e) => setW(e.target.value)} /></label>
      <label className="block"><span className="font-bold">dann</span><textarea rows={1} className="line-field" placeholder="beide Knöchel festhalten" value={t} onChange={(e) => setT(e.target.value)} /></label>
      <div className="flex flex-wrap items-center gap-x-5 pt-2">
        <button className="outline-btn" onClick={save}>Speichern</button>
        <button className="text-btn" onClick={close}>Abbrechen</button>
        {answer && <button className="text-btn" onClick={async () => { if (await act([{ t: 'answers', del: answer.id }], 'Gelöscht')) close(); }}>Löschen</button>}
      </div>
    </div>
  );
}

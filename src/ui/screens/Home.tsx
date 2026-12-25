import { useState, type ReactNode } from 'react';
import { ChevronRight, Settings as Gear } from 'lucide-react';
import { cloudCares } from '../../core/cloud';
import { spot } from '../../core/spots';
import { focusIsRipe, focusStats, lastNote, suggestion } from '../../core/stats';
import type { Focus, Training } from '../../core/types';
import { answersAt, backupIsDue, keepFocus, quietBackup, startFocus } from '../../db/actions';
import { settingsOf } from '../../db/store';
import { CloudSign } from '../CloudSign';
import { useCloud } from '../cloudSync';
import { bigName, FocusTag, Foot, Hero, IfThen, Section } from '../parts';
import { useNow, useTrainings } from '../hooks';
import { go } from '../router';
import { takeSewn } from '../sewn';
import { act } from '../toast';
import { DEMO } from '../env';

/** One question: what am I working on? Answered before anything has to be read. */
export function Home() {
  const { data, ordered, focus } = useTrainings();
  const note = lastNote(ordered);
  // Gone again if it is taken back.
  const [id] = useState(() => takeSewn('heute'));
  const sewn = ordered.find((t) => t.id === id);
  const gear = (
    <span className="-mr-2 flex">
      <CloudSign onOpen={() => go('einstellungen')} className="-mr-1" />
      <button aria-label="Einstellungen" onClick={() => go('einstellungen')} className="grid size-12 place-items-center"><Gear size={24} aria-hidden /></button>
    </span>
  );
  return (
    <>
      <main>
        {focus ? <WithFocus focus={focus} ordered={ordered} gear={gear} sewn={sewn} /> : <NoFocus ordered={ordered} gear={gear} sewn={sewn} />}
        {note && <Section title="Fürs nächste Mal"><p>{note.next}</p></Section>}
        <Hint />
        {DEMO && <p className="px-4 pt-8 text-sm text-muted">Prototyp mit erfundenen Trainings. Leer anfangen: Zahnrad oben.</p>}
        <div className="h-6" />
      </main>
      <Foot nav="heute" action={<button className="belt" onClick={() => go('eintragen')}>{settingsOf(data).draft ? 'Weiter eintragen' : 'Training eintragen'}</button>} />
    </>
  );
}

interface Top {
  ordered: readonly Training[];
  gear: ReactNode;
  sewn: Training | undefined;
}
function WithFocus({ focus, ordered, gear, sewn }: Top & { focus: Focus }) {
  const { data } = useTrainings();
  const s = focusStats(ordered, focus.id);
  const answers = answersAt(data, focus.spot);
  const open = () => go(`position-${focus.spot}`);
  return (
    <>
      <Hero
        at={focus.spot} sewn={sewn} tag={<FocusTag>Dein Fokus</FocusTag>} right={gear}
        name={<h1><button onClick={open} className={`${bigName} flex min-h-11 w-full items-center justify-between gap-2 text-left`}>{spot(focus.spot).name}<ChevronRight size={24} aria-hidden className="shrink-0" /></button></h1>}
        line={s.n === 0 ? 'Ab dem nächsten Training' : `${s.worked ? `${s.worked}-mal geklappt in` : 'Seit'} ${s.n} ${s.n === 1 ? 'Training' : 'Trainings'}`}
      />
      <Section title="Dein Plan">
        {answers.length > 0
          ? <ul className="space-y-3">{answers.slice(0, 3).map((a) => <li key={a.id}><IfThen {...a} /></li>)}</ul>
          : <><p>Was willst du dort probieren?</p><button className="outline-btn mt-3 w-full" onClick={open}>Plan machen</button></>}
      </Section>
    </>
  );
}

function NoFocus({ ordered, gear, sewn }: Top) {
  const { data } = useTrainings();
  const s = suggestion(ordered);
  if (s) {
    return (
      <>
        <Hero at={s.spot} sewn={sewn} right={gear} name={<h1 className={bigName}>{spot(s.spot).name}</h1>} line={`Am öftesten festgehangen: ${s.n} von ${s.of} Trainings`} />
        <div className="grid gap-2 px-4 pt-5">
          <button className="outline-btn" onClick={() => act(startFocus(data, s.spot, new Date()), `Neuer Fokus: ${spot(s.spot).name}`)}>Als Fokus nehmen</button>
          <button className="outline-btn" onClick={() => go('positionen')}>Andere Position wählen</button>
        </div>
      </>
    );
  }
  return (
    <>
      <Hero at="guard-u" sewn={sewn} right={gear} name={<h1 className={bigName}>Woran willst du arbeiten?</h1>} />
      <div className="px-4 pt-5">
        <p>Such dir eine Position aus, in der du oft festhängst. Nach jedem Training trägst du kurz ein, wie es lief.</p>
        <button className="outline-btn mt-4 w-full" onClick={() => go('positionen')}>Position wählen</button>
      </div>
    </>
  );
}

/** At most one at a time, below everything else, always dismissable. */
function Hint() {
  const { data, ordered, focus } = useTrainings();
  const now = useNow();
  const cloud = useCloud();
  const s = focus && focusStats(ordered, focus.id);
  if (focus && s && focusIsRipe(s, focus)) {
    const next = suggestion(ordered, focus.spot);
    return (
      <Note title="Fokus behalten oder wechseln?" text={next ? `Sonst hingst du am öftesten hier fest: ${spot(next.spot).name}.` : `Du arbeitest seit ${s.n} Trainings daran.`}>
        <button className="outline-btn flex-1" onClick={() => act(keepFocus(data), 'Der Fokus bleibt')}>Behalten</button>
        <button className="outline-btn flex-1" onClick={() => go(next ? `position-${next.spot}` : 'positionen')}>Wechseln</button>
      </Note>
    );
  }
  if (!DEMO && !cloudCares(cloud) && backupIsDue(data, now)) {
    return (
      <Note title="Sicherung" text={settingsOf(data).lastBackupAt ? 'Die letzte ist über einen Monat her.' : 'Deine Trainings liegen nur auf diesem Handy.'}>
        <button className="outline-btn flex-1" onClick={() => act(quietBackup(data, now), 'Hinweis für 30 Tage ausgeblendet')}>Später</button>
        <button className="outline-btn flex-1" onClick={() => go('einstellungen')}>Zur Sicherung</button>
      </Note>
    );
  }
  return null;
}
const Note = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <Section title={title}>
    <p>{text}</p>
    <div className="mt-3 flex flex-wrap gap-2">{children}</div>
  </Section>
);

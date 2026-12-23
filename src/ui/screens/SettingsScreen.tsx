import { useRef, useState } from 'react';
import { APP_NAME, DB_NAME } from '../../config';
import { readBackup, writeBackup } from '../../core/backup';
import { cloudText } from '../../core/cloud';
import { useCloud } from '../cloudSync';
import { sampleData } from '../../core/sample';
import { dayKey, trainingDay, when } from '../../core/time';
import { settingsOf, store } from '../../db/store';
import { Choice, Header, Section } from '../parts';
import { useNow, useTrainings } from '../hooks';
import { getTheme, setTheme, type ThemeChoice } from '../theme';
import { act, toast } from '../toast';
import { DEMO } from '../env';

const THEMES: readonly [ThemeChoice, string][] = [['system', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']];

export function SettingsScreen() {
  const { data } = useTrainings();
  const now = useNow();
  const [theme, pick] = useState(getTheme);
  const file = useRef<HTMLInputElement>(null);
  const last = settingsOf(data).lastBackupAt;
  const cloud = useCloud();

  const save = () => {
    const at = new Date();
    const { trainings, focuses, answers, settings } = store.get();
    const text = writeBackup({ trainings, focuses, answers, settings }, at);
    // Never call something saved that could not be loaded again.
    readBackup(text);
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${DB_NAME}-sicherung-${dayKey(at)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    void act([{ t: 'settings', put: { ...settingsOf(store.get()), lastBackupAt: at.getTime() } }]);
    toast('Sicherung gespeichert');
  };
  const replace = async (next: Parameters<typeof store.replace>[0], text: string) => {
    const old = await store.replace(next);
    toast(text, () => store.replace(old));
  };
  const load = async (f: File) => {
    try {
      await replace(readBackup(await f.text()), 'Sicherung geladen, sie ersetzt alles Bisherige');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Die Datei ließ sich nicht lesen.');
    }
  };

  return (
    <main>
      <Header title="Einstellungen" fallback="heute" />
      {DEMO ? (
        <Section title="Beispieldaten">
          <p>Alle Trainings hier sind erfunden. Zum Ausprobieren kannst du leer anfangen.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button className="outline-btn" onClick={() => replace({ trainings: [], focuses: [], answers: [], settings: [{ id: 'main' }] }, 'Alles leer')}>Leer anfangen</button>
            <button className="outline-btn" onClick={() => replace(sampleData(new Date()), 'Beispieldaten geladen')}>Beispieldaten laden</button>
          </div>
        </Section>
      ) : (
        <Section title="Sicherung">
          <p>{cloud.at === undefined && (last ? `Zuletzt gesichert: ${when(trainingDay(new Date(last)), trainingDay(now))}. ` : 'Noch nie gesichert. ')}{cloudText(cloud, APP_NAME, 'Die Daten liegen nur auf diesem Handy.', now)}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            <button className="outline-btn" onClick={save}>Sicherung speichern</button>
            <button className="text-btn" onClick={() => file.current?.click()}>Sicherung laden</button>
          </div>
          <input ref={file} type="file" accept="application/json,.json" className="hidden" aria-label="Sicherung auswählen" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void load(f); }} />
        </Section>
      )}
      <Section title="Darstellung">
        <Choice label="Darstellung" of={THEMES} value={theme} onPick={(v) => { setTheme(v); pick(v); }} />
      </Section>
      <p className="px-4 pb-10 pt-10 text-sm text-muted">{APP_NAME} {__APP_VERSION__}</p>
    </main>
  );
}

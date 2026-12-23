import { Component, useEffect, type ReactNode } from 'react';
import { APP_NAME } from '../config';
import { isSpot } from '../core/spots';
import { store, useData } from '../db/store';
import { BeltScreen } from './screens/BeltScreen';
import { Entry } from './screens/Entry';
import { Home } from './screens/Home';
import { Place, Places } from './screens/Places';
import { SettingsScreen } from './screens/SettingsScreen';
import { Trainings } from './screens/Trainings';
import { go, useRoute } from './router';
import { ToastHost } from './toast';

const NAMES: Record<string, string> = { heute: 'Heute', eintragen: 'Training eintragen', positionen: 'Positionen', trainings: 'Trainings', guertel: 'Dein Gürtel', einstellungen: 'Einstellungen' };

function Screen() {
  const data = useData();
  const route = useRoute();
  useEffect(() => { document.title = NAMES[route] ? `${APP_NAME}, ${NAMES[route]}` : APP_NAME; }, [route]);
  if (!data.ready) return null;
  if (route === 'eintragen') return <Entry key="new" />;
  if (route === 'positionen') return <Places />;
  if (route === 'trainings') return <Trainings />;
  if (route === 'guertel') return <BeltScreen />;
  if (route === 'einstellungen') return <SettingsScreen />;
  const place = route.startsWith('position-') ? route.slice(9) : undefined;
  if (isSpot(place)) return <Place key={place} id={place} />;
  const training = route.startsWith('training-') ? route.slice(9) : undefined;
  if (training && data.trainings.some((t) => t.id === training)) return <Entry key={training} id={training} />;
  return <Home />;
}

/** An error shows a way out instead of an empty page. The data is not touched. */
class SafetyNet extends Component<{ children: ReactNode }, { broken: boolean }> {
  override state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  override render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="p-6">
        <h1 className="patch-type text-[1.75rem]">Hier ging etwas schief</h1>
        <p className="mt-3">Deine Trainings sind noch da.</p>
        <button className="outline-btn mt-5" onClick={() => { go('heute', { replace: true }); location.reload(); }}>Neu laden</button>
      </main>
    );
  }
}

export function App() {
  const { ready, unsaved } = useData();
  useEffect(() => {
    // Coming back: a second window or the backup may have written in the meantime.
    const again = () => document.visibilityState === 'visible' && !store.get().unsaved && void store.load();
    document.addEventListener('visibilitychange', again);
    return () => document.removeEventListener('visibilitychange', again);
  }, []);
  return (
    <SafetyNet>
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col">
        {ready && unsaved && <p role="alert" className="bg-ink px-4 py-2 text-sm text-bg">Dieser Browser speichert hier nichts. Was du einträgst, ist nach dem Schließen weg.</p>}
        <Screen />
      </div>
      <ToastHost />
    </SafetyNet>
  );
}

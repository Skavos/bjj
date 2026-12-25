import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './ui/index.css';
import { App } from './ui/App';
import { startCloudSync } from './ui/cloudSync';
import { DEMO } from './ui/env';
import { setUpPress } from './ui/press';
import { sampleData } from './core/sample';
import { store } from './db/store';

// Long press on the app icon, „Training eintragen“: turn the query into a page once.
if (new URLSearchParams(location.search).get('neu') === 'training') history.replaceState(null, '', `${location.pathname}#eintragen`);

setUpPress();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

void (async () => {
  await store.load();
  const { trainings, focuses, answers, settings } = store.get();
  if (DEMO && !trainings.length && !focuses.length && !answers.length && !settings.length) await store.replace(sampleData(new Date()));
})();
void navigator.storage?.persist?.();

// The first screen comes first. After that the app saves itself to the own Nextcloud, if Klarheit is connected.
if (!DEMO) setTimeout(startCloudSync, 1500);

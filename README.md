# BJJ

Kurzes Trainingstagebuch für Brazilian Jiu-Jitsu, für **einen** Nutzer. Läuft als PWA komplett offline unter [skavos.github.io/bjj](https://skavos.github.io/bjj/), die Daten liegen auf dem Handy. Soll sie einmal anders heißen, reicht `APP_NAME` in `src/config.ts`. Datenbank und Sicherung heißen immer `bjj`.

**Wozu:** Von Training zu Training geht verloren, woran man gerade arbeitet. Die App hält genau das fest: eine Position als Fokus, ein kleiner Plan dazu, und nach einigen Wochen sieht man, wo man immer wieder festhängt.

## Was die App kann
- **Heute:** der Fokus als Bild, dein Plan dazu, die Notiz fürs nächste Mal, ein Knopf zum Eintragen.
- **Eintragen:** die Positionen antippen, in denen du festhingst. Nichts ist Pflicht, fünf Tipps reichen.
- **Positionen:** wo du in den letzten 10 Trainings am öftesten festhingst, dazu Plan, Vorschläge und eine Übungsrunde.
- **Trainings:** jedes Training ist eine Naht auf dem Stoff, gelb, wenn der Fokus geklappt hat. Darunter dein Gürtel mit Streifen und die Liste mit Suche.
- **Dein Gürtel:** Farbe, Streifen, Trainings seit dem letzten Streifen und was über den Weg zum nächsten Gürtel bekannt ist.
- **Einstellungen:** Sicherung als Datei, Darstellung.

## Zusammenspiel mit den anderen Apps
- **Sicherung in der eigenen Nextcloud:** geht von selbst, wenn Klarheit im selben Browser verbunden ist (Symbol neben dem Zahnrad). Das Senden übernimmt Klarheits Seite `sichern.html` (`src/ui/cloudSync.ts`). Nur in eine Richtung, geladen wird nie von selbst. Alte Dateien aus Tresor lassen sich weiter laden.
- **Recall:** „Plan als Karten für Recall kopieren“, einfügen unter „Erstellen“, sie landen in „Prüfen“.
- **Kilo** zählt BJJ-Tage und Belastung. Hier wird beides nicht noch einmal gefragt.

## Entwickeln
`npm install`, dann `npm run dev`, `npm test`, `npm run build`. `npm run build:demo` baut die Fassung mit erfundenen Beispieldaten nach `dist-demo`.

Veröffentlicht wird per GitHub Actions auf GitHub Pages (Settings, Pages, Source: GitHub Actions). Der Pfad folgt dem Namen des Repos. Das Repo muss auf demselben Konto liegen wie die anderen Apps, sonst erreicht Klarheit die Daten nicht.

## Zeichnungen
`node scripts/figures.mjs` zeichnet alle Positionen neu nach `src/ui/drawings.ts`, `node scripts/icon.mjs` und `npm run icons` das App-Symbol. Die Haltungen stammen aus [GrappleMap](https://github.com/Eelis/GrappleMap), das seine Autoren als gemeinfrei veröffentlicht haben. Danke dafür. Nur der Fußhebel ist selbst gestellt.

## Dokumentation
| Datei | Inhalt |
|---|---|
| [AGENTS.md](AGENTS.md) | Regeln und Wünsche, verbindlich für jede Änderung. `CLAUDE.md` bindet sie nur ein. |
| [docs/DESIGN.md](docs/DESIGN.md) | Gestaltung „Gi“, Bedeutung jedes Bausteins |
| [docs/ENTSCHEIDUNGEN.md](docs/ENTSCHEIDUNGEN.md) | was entschieden und verworfen wurde |
| [docs/GRUNDLAGEN.md](docs/GRUNDLAGEN.md) | Studien, was über Gürtel bekannt ist |
| [docs/UX-TEST.md](docs/UX-TEST.md) | was geprüft ist und ein Test zum Selbermachen |

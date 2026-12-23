# CLAUDE.md – BJJ

Persönliche BJJ-App (Android-PWA, GitHub Pages) für **einen** Nutzer, etwa zwei Trainings pro Woche. UI deutsch, Code und Kommentare englisch, Commits deutsch.

## Leitidee
**Eine Sache von Training zu Training weitertragen.** Eintragen dauert unter einer Minute, nichts ist Pflicht. Begründungen und Quellen: `docs/GRUNDLAGEN.md`, Gestaltung: `docs/DESIGN.md`, Prüfungen: `docs/UX-TEST.md`.

## Vor jeder Änderung: lohnt sie sich?
Gilt für jede Änderung an der App, auch wenn der Nutzer sie selbst vorschlägt, und für eigene Vorschläge. „Never change a running system“: Was läuft, bleibt, wenn der Nutzen nicht klar größer ist. Vor dem Bauen prüfen:
1. **Zweck:** Hilft sie dem, wofür die App da ist, oder schadet sie ihm?
2. **Risiko:** Was könnte dabei kaputtgehen (Daten, Bedienung, Offline, Updates)?
3. **Aufwand:** Lohnt sie sich, obwohl die App dadurch komplexer wird? Geht es einfacher oder ganz ohne?

Spricht etwas dagegen: erst kurz und ehrlich sagen und eine Empfehlung geben, dann den Nutzer entscheiden lassen. Spricht nichts dagegen: einfach machen, ohne Rückfrage.

## Verbote (Konflikt melden, nicht still umsetzen)
1. Keine Streaks, Punkte, Abzeichen, Wochenziele oder Erinnerungen an verpasste Trainings. Der echte Gürtel mit echten Streifen ist erlaubt, denn ihn vergibt der Trainer. Nie ein Datum oder Prozent bis zum nächsten.
2. Kein Pflichtfeld beim Eintragen, keine Rückfrage beim Speichern.
3. Höchstens **ein** Fokus und höchstens **ein** Hinweis gleichzeitig.
4. Nichts doppelt erfassen, was Kilo (Belastung, BJJ-Tage), Klarheit (Termine) oder Recall (Lernkarten) schon macht.
5. Keine fremden Server, kein Tracking. Die CSP in `vite.config.ts` nicht lockern. Einzige Ausnahme, vom Nutzer gewünscht: die Sicherung in die eigene Nextcloud. Sie sendet nicht BJJ, sondern Klarheits eingebettete Seite (`cloudSync.ts`), nur in eine Richtung.
6. Kein medizinischer Rat und keine Ampel zur Trainingsbereitschaft.
7. Keine Namen von Trainern, Partnern oder Vereinen in Repo, Tests oder Beispieldaten.

## UX-Regeln
- **Sehen statt lesen:** Positionen immer als Bild mit Namen, die kräftige Figur ist der Nutzer. Nur die acht Hauptstellungen, keine Untervarianten: Sonst passt das Eintragen nicht auf einen Bildschirm, und die Häufigkeiten verteilen sich zu dünn.
- **Zeichnungen** nicht von Hand malen. Sie kommen aus `scripts/figures.mjs` (3D-Haltungen aus GrappleMap, gemeinfrei). Keine Fotos fremder Leute oder aus Shops, das Repo ist öffentlich.
- **Gleiches gleich, Verschiedenes verschieden:** Jedes Aussehen hat genau eine Bedeutung, Tabelle in `docs/DESIGN.md`. Neue Elemente zuerst dort einordnen. Gelb ist nur der Fokus.
- Höchstens eine gefüllte Hauptaktion pro Seite (Gürtel).
- Jede Änderung hat „Rückgängig“. Löschen ohne Rückfrage.
- **Nichts ändert sich still:** Endet ein Fokus durch einen neuen, steht es über dem Knopf.
- Beim Eintragen stehen die Positionen immer an derselben Stelle. Nur in „Positionen“ zählt die Häufigkeit.
- Text ≥ 7:1, Umrisse ≥ 3:1 (Test). Tippziele ≥ 44 px, Schrift ≥ 13 px. Bedienbar bei 320 px Breite und 200 % Schrift.
- Texte kurz und alltäglich, kein Zuspruch. Keine Zeichen wie „→“, „…“, „·“ oder Gedankenstriche.
- Namen der Stellungen wie auf der Matte, aber nie halb übersetzt: Half Guard, nicht „halbe Guard“. Alles andere in klarem Deutsch: „an den Beinen vorbei“, „umdrehen“, „abklopfen“ statt Pass, Sweep, Submission (Test).
- Wörter: Training, Fokus, Position (nicht Stelle), Plan, festhängen, Sicherung, Darstellung.
- Vorschläge zu Techniken sind übliche Grundlagen, der Trainer geht vor. Runden an den Beinen immer ohne Abschluss.

## Technik
- Vite, React, TypeScript strict, Tailwind 4, Dexie, Zod, Lucide, vite-plugin-pwa, Vitest.
- `src/core` reine Logik ohne React (Tests Pflicht) · `src/db` Speicher · `src/ui` Oberfläche.
- Alle Daten liegen im Arbeitsspeicher (`Store`), jede Änderung geht über `apply(ops)` und liefert ihr Rückgängig. Erst schreiben, dann anzeigen.
- Der Trainingstag beginnt um 4:00. Tage sind lokale `YYYY-MM-DD`-Strings.
- `APP_NAME` ist der einzige Ort für den Namen. `DB_NAME` und `FORMAT` nie ändern, Klarheit liest sie (`src/utils/apps.js` dort). Neue Tabellen nimmt es von selbst mit. Schema nur über neue `version()`, nie destruktiv.
- Die Reihenfolge der Nähte (`cloth.ts`) nie ändern, sonst sehen alte Stoffe anders aus.
- Vor jedem Commit: `npm test`, `npm run build`, Verbote geprüft.

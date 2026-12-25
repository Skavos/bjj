# AGENTS.md – BJJ

Persönliche BJJ-App (Android-PWA, GitHub Pages) für **einen** Nutzer, etwa zwei Trainings pro Woche. Oberfläche deutsch, Code und Kommentare englisch.

## Leitidee
**Eine Sache von Training zu Training weitertragen.** Eintragen dauert unter einer Minute, nichts ist Pflicht. Die App bleibt klein: Sie ist die Notiz zwischen zwei Trainings, keine Technik-Bibliothek.

## Zusammenarbeit (in allen Apps gleich)
- **Vor jeder Änderung: lohnt sie sich?** Gilt auch, wenn der Nutzer sie selbst vorschlägt, und für eigene Vorschläge. „Never change a running system“: Was läuft, bleibt, wenn der Nutzen nicht klar größer ist.
  1. **Zweck:** Hilft sie dem, wofür die App da ist, oder schadet sie ihm?
  2. **Risiko:** Was könnte dabei kaputtgehen (Daten, Bedienung, Offline, Updates)?
  3. **Aufwand:** Lohnt sie sich, obwohl die App dadurch komplexer wird? Geht es einfacher oder ganz ohne?

  Spricht etwas dagegen: erst kurz und ehrlich sagen und eine Empfehlung geben, dann den Nutzer entscheiden lassen. Spricht nichts dagegen: einfach machen, ohne Rückfrage.
- **Eigenes Urteil:** Nicht sofort zustimmen. Bei einem Einwand neu prüfen und begründen, auch wenn das Ergebnis „bleibt so“ heißt. „Entscheide du“ heißt: entscheiden und kurz begründen.
- **Fertig ist eine App**, wenn man sie gern öffnet, alles gleich findet, ihr vertraut und nicht mehr über sie nachdenkt. Das dann auch sagen und nicht von selbst den nächsten Umbau vorschlagen.
- **Belege vor Gefühl:** Studien und Messungen entscheiden, mit Quelle und ehrlicher Grenze. Vorher in `docs/ENTSCHEIDUNGEN.md` nachsehen: Verworfenes nicht wieder vorschlagen.
- **Nichts ungefragt entfernen:** Funktionen und gewohnte Abläufe erst nach Rückfrage streichen. Geht es um Logik oder Bedienung, bleibt das Aussehen.
- **Verlass geht vor:** Daten gehen nie verloren, alte Sicherungen bleiben lesbar, alles läuft offline. Speicherformate nur erweitern.
- **Firefox für Android:** Dort laufen die Apps, als Symbol auf dem Startbildschirm. Nichts darf nur in Chrome gehen. Wurde nur mit Chromium geprüft, das dazusagen.
- **Diktierte Nachrichten:** Namen und Fachwörter kommen oft falsch an. Sinngemäß verstehen, die Deutung kurz nennen, nur bei echter Unklarheit fragen.
- **Antworten an den Nutzer:** deutsch, kurz, einfache Wörter. Immer sagen, was geprüft ist und was nicht (das echte Handy meist nicht).
- **Sichtbare Änderungen** erst als Bild zeigen (hell, dunkel, kleines Handy), wenn sie mehr als eine Kleinigkeit sind. Geht es um Geschmack oder Logik: ein paar Entwürfe mit Empfehlung und wenige Fragen zum Antippen.
- **Git:** Oft arbeiten mehrere Chats gleichzeitig. Vor dem Anfangen und vor jedem Push `git fetch` und `origin/main` zusammenführen, nie überschreiben, nie force-push. Ein Push auf `main` geht sofort aufs Handy: nur, wenn der Nutzer es in diesem Chat erlaubt hat. Danach den Lauf in GitHub Actions abwarten und Bescheid sagen, wenn es online ist. Commits deutsch: was sich ändert und warum.
- **Öffentliches Repo:** nie echte Daten, Namen, Adressen (auch nicht von Nextcloud oder Worker), Schlüssel oder Persönliches aus Chats in Code, Tests, Bildern oder Doku.
- **Doku mitziehen:** Ändert sich eine Regel, hier den alten Satz ersetzen, keinen zweiten anhängen. Gründe und Verworfenes gehören nach `docs/ENTSCHEIDUNGEN.md`. Diese Datei bleibt unter 200 Zeilen.

## Aussehen und Texte (in allen Apps gleich)
- **Kein KI-Look, der wichtigste Wunsch:** keine Floskeln, keine Erklärtexte zur Oberfläche, keine Verläufe, Schatten, Pillen, Kästen um alles oder farbigen Balken links, keine Allerweltsschrift, kein Creme mit Terrakotta, kein Lila. Das Aussehen kommt aus der Sache der App: eigen, aber schlicht und ruhig.
- **Gleiches gleich, Verschiedenes verschieden**, im Aussehen und in den Wörtern. Jede Funktion hat genau einen Platz und einen Namen.
- **SEEV** (Salience, Effort, Expectancy, Value): Häufiges und Wichtiges auffällig und nah am Daumen, Seltenes weiter weg oder zugeklappt, alles dort, wo man es erwartet. **CRAP** (Contrast, Repetition, Alignment, Proximity) für die Anordnung.
- **Nicht überladen:** eine gefüllte Hauptaktion je Seite, höchstens ein Hinweis, nichts zweimal sagen, kein Scrollen wegen ein paar Punkten. Aber nie etwas verstecken, das der Nutzer geplant oder eingetragen hat.
- **Nichts ändert sich still:** Ein Knopf tut nur, was darauf steht. Ändert sich noch etwas mit, steht es am Knopf oder in der Rückmeldung. „Rückgängig“ statt Rückfrage. Nichts taucht plötzlich auf oder verschwindet, ohne dass man sieht, warum.
- **Keine Verwaltung:** Die App schlägt vor, der Nutzer wählt. Wenige Begriffe, keine Frage, die die App selbst beantworten kann, kein Druck durch etwas, das gerade nicht geht.
- **Belohnen statt bestrafen:** keine Tages-Serien, keine Münzen, kein Schuldgefühl, nie Rot für Versäumtes. Nichts beschönigen und nichts behaupten, was nicht stimmt.
- **Texte:** kurz, alltägliches Deutsch, keine halben Übersetzungen, kein Zuspruch. Wörter statt Zeichen: keine „→“, „…“, „·“, „✓“ und keine Gedankenstriche in der Oberfläche.

## BJJ: Verbote (Konflikt melden, nicht still umsetzen)
1. Keine Serien, Punkte, Abzeichen, Wochenziele oder Erinnerungen an verpasste Trainings. Der echte Gürtel mit echten Streifen ist erlaubt, denn ihn vergibt der Trainer. Nie ein Datum oder Prozent bis zum nächsten.
2. Kein Pflichtfeld beim Eintragen, keine Rückfrage beim Speichern.
3. Höchstens **ein** Fokus und höchstens **ein** Hinweis gleichzeitig.
4. Nichts doppelt erfassen, was Kilo (Belastung, BJJ-Tage), Klarheit (Termine) oder Recall (Lernkarten) schon macht.
5. Keine fremden Server, kein Tracking. Die CSP in `vite.config.ts` nicht lockern. Einzige Ausnahme, vom Nutzer gewünscht: die Sicherung in die eigene Nextcloud. Sie sendet nicht BJJ, sondern Klarheits eingebettete Seite (`src/ui/cloudSync.ts`), nur in eine Richtung.
6. Kein medizinischer Rat und keine Ampel zur Trainingsbereitschaft.
7. Keine Namen von Trainern, Partnern oder Vereinen in Repo, Tests oder Beispieldaten.

## BJJ: was der Nutzer will
- **Sehen statt lesen:** Positionen immer als Bild mit Namen, die kräftige Figur ist der Nutzer. Man muss auf einen Blick erkennen, was passiert.
- **Nur die acht Hauptstellungen**, keine Untervarianten. Sonst passt das Eintragen nicht auf einen Bildschirm, und die Häufigkeiten verteilen sich zu dünn.
- **Zeichnungen nie von Hand malen**, das sah schief aus. Sie kommen aus `scripts/figures.mjs` (3D-Haltungen aus GrappleMap, gemeinfrei). Keine Fotos fremder Leute oder aus Shops, das Repo ist öffentlich.
- **Gürtel mit Streifen** ansehen und einordnen: Trainings seit dem letzten Streifen und übliche Zeiten als Schnitt zum Vergleich, nie als Vorhersage.
- **Nichts ändert sich still:** Endet ein Fokus durch einen neuen, steht es über dem Knopf.
- Beim Eintragen stehen die Positionen immer an derselben Stelle. Nur in „Positionen“ zählt die Häufigkeit.
- Vorschläge zu Techniken sind übliche Grundlagen, der Trainer geht vor. Runden an den Beinen immer ohne Abschluss.

## Gestaltung „Gi“
Tabelle aller Bausteine in `docs/DESIGN.md`. Neue Elemente zuerst dort einordnen: Jedes Aussehen hat genau eine Bedeutung.
- Blauer Stoff, weißer Faden, schwarzer Gürtel. Der genähte Gürtel unten ist die eine Hauptaktion. Gelb ist nur der Fokus, nie Schmuck und nie Warnung.
- Dela Gothic One nur für Positionen und Seitentitel, M PLUS 2 für alles andere.
- Text ≥ 7:1, Umrisse ≥ 3:1 (Test). Tippziele ≥ 44 px, Schrift ≥ 13 px. Bedienbar bei 320 px Breite und 200 % Schrift.
- Bewegung gibt es zweimal: die neue Naht auf dem Stoff, und was der Finger trifft, gibt nach (`press.ts`). Kein Ton.

## Wörter
- Namen der Stellungen wie auf der Matte und nie halb übersetzt: Half Guard, nicht „halbe Guard“. Alles andere in klarem Deutsch: „an den Beinen vorbei“, „umdrehen“, „abklopfen“ statt Pass, Sweep, Submission (Test).
- Training, Fokus, Position (nicht Stelle), Plan, festhängen, Sicherung, Darstellung.

## Technik
- Vite, React, TypeScript strict, Tailwind 4, Dexie, Zod, Lucide, vite-plugin-pwa, Vitest. Neue Abhängigkeiten nur mit Grund.
- `src/core` reine Logik ohne React (Tests Pflicht), `src/db` Speicher, `src/ui` Oberfläche.
- Alle Daten liegen im Arbeitsspeicher (`Store`), jede Änderung geht über `apply(ops)` und liefert ihr Rückgängig. Erst schreiben, dann anzeigen.
- Der Trainingstag beginnt um 4:00. Tage sind lokale `YYYY-MM-DD`-Strings.
- `APP_NAME` ist der einzige Ort für den Namen. **`DB_NAME` und `FORMAT` nie ändern**, Klarheit liest sie (`src/utils/apps.js` dort). Neue Tabellen nimmt es von selbst mit. Schema nur über eine neue `version()`, nie destruktiv.
- Die Reihenfolge der Nähte (`src/core/cloth.ts`) nie ändern, sonst sehen alte Stoffe anders aus.
- Alle Apps unter `skavos.github.io` teilen sich Speicher und Cache: nur Eigenes anfassen.

## Prüfen
- Vor jedem Commit: `npm test`, `npm run build`, Verbote geprüft.
- `npm run build:demo` baut eine Fassung mit erfundenen Daten für Bilder. Nach neuen Zeichnungen: Erkennt man die Stellung klein, in Graustufen und ohne Text?

## Wo steht was
- `README.md`: was die App kann, Befehle
- `docs/DESIGN.md`: Bedeutung jedes Bausteins, Zeichnungen, Platz
- `docs/GRUNDLAGEN.md`: Studien, was über Gürtel bekannt ist, eigene Annahmen
- `docs/ENTSCHEIDUNGEN.md`: Entscheidungen und Verworfenes. **Vor einer Änderung lesen.**
- `docs/UX-TEST.md`: was geprüft ist, Test zum Selbermachen

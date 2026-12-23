# Gestaltung: „Gi“

Blauer Stoff, weißer Faden, schwarzer Gürtel, dazu Bilder der Positionen. Leitsatz: **sehen statt lesen.** Jede Position ist eine Zeichnung mit zwei Menschen, die kräftige Figur bist immer du. So zeigt eine Zeichnung beide Seiten, und niemand muss „unten“ erst übersetzen.

## Gleiches sieht gleich aus, Verschiedenes verschieden
| Aussehen | Bedeutung | sonst nie |
|---|---|---|
| Gürtel (dunkel, genäht) | die eine Hauptaktion, immer unten | höchstens einer pro Seite |
| Umriss | andere Aktion | nie zum Auswählen |
| Unterstrichen | seltene Aktion oder Ausweg | |
| Graue Fläche, gewählt blau mit Haken | eins oder mehrere auswählen | nie eine Aktion |
| Zeile mit Pfeil nach rechts | öffnet eine Seite | |
| Pfeil nach unten | zeigt mehr auf derselben Seite | |
| Stift | bearbeiten | |
| Gestrichelt mit Plus | etwas Neues schreiben | |
| Linie | Textfeld | |
| Gelb | der Fokus | nie Schmuck, nie Warnung |
| Balken | Anteil an den letzten Trainings | |
| Wolke mit Haken, Pfeile im Kreis, durchgestrichene Wolke | in Nextcloud gesichert, sichert gerade, offline oder klappt nicht | nur neben dem Zahnrad |
| Flacher Gürtel, kommt vom linken Rand, mit Streifen | dein echter Gürtel | kein Text darauf, damit er nicht wie der Knopf aussieht |

## Zeichnungen
Gerendert statt gemalt: `scripts/figures.mjs` stellt zwei Menschen in 3D, sieht sie von der Seite an, von der man die Stellung am besten erkennt, und zeichnet die Umrisse als flache Formen nach. Jede Figur hat zwei Töne, Licht und Schatten (`--me`, `--me-2`, `--other`, `--other-2`), und einen Spalt zum anderen. So stimmen Körper und Griffe, und die Farben folgen Hell, Dunkel und der Auswahl.
- **Side Control:** von vorn, beide Köpfe sichtbar, einer liegt quer. Von der Seite war es ein Knäuel.
- **Beinhebel:** ein gerader Fußhebel, der Fuß steckt sichtbar unter der Achsel. Verschlungene Beine erkennt klein niemand.
- **Fotos** sind verworfen: Freie Bilder gab es nicht in einem Stil, und die übrigen gehören Shops.

## CRAP
- **Kontrast:** Dela Gothic One nur für Positionen und Seitentitel, M PLUS 2 für alles andere. Ein großes Bild, ein dunkler Knopf, der Rest ruhig.
- **Wiederholung:** Kopf mit Bild, Name und einer Zeile auf „Heute“ und bei jeder Position gleich. Eine Position sieht überall gleich aus.
- **Ausrichtung:** eine linke Kante bei 16 px, auch für das Bild. Zentriert nur Text in Knöpfen.
- **Nähe:** „unten“ und „oben“ stehen im Feld, das man antippt, nicht als Überschrift darüber. 32 px zwischen Abschnitten, wenige px innerhalb.

## Platz nach SEEV
Aufmerksamkeit folgt Auffälligkeit (Salience), Aufwand (Effort), Erwartung (Expectancy) und Nutzen (Value).

| Was | Wann gebraucht | Folge |
|---|---|---|
| Fokus | vor jedem Training | größtes Bild, oben auf „Heute“ |
| Training eintragen | nach jedem Training | unten beim Daumen, wie in den anderen Apps |
| Plan, Notiz | vor jedem Training | direkt darunter, ohne Tippen |
| Wo hingst du fest? | nach jedem Training | feste Anordnung vom Stand bis zum Boden, ohne Scrollen sichtbar |
| Häufigste Position | alle paar Wochen | erste Zeile in „Positionen“ |
| Gürtel | alle paar Monate | unter dem Stoff bei „Trainings“, nicht auf „Heute“ |
| Darstellung, Sicherung laden | selten | Zahnrad oben rechts, wie in Klarheit und Recall |

## Farbe und Bewegung
Farben in `src/ui/tokens.css`, Kontraste per Test. Du und der andere unterscheiden sich in der Helligkeit, nicht nur im Farbton.
Bewegung gibt es einmal: Die neue Naht wird gezogen, wenn man nach dem Eintragen „Trainings“ öffnet. Mit `prefers-reduced-motion` steht sie sofort da.
Der Stoff hat 46 Nähte, dann beginnt ein neuer. Es gibt keine Lücke für ein verpasstes Training. Eine Naht ist um einen Stich versetzt, wenn der Fokus vorkam, dadurch sieht jeder Stoff anders aus.

## Ausprobiert und verworfen
- **Der Stoff oben auf „Heute“:** fiel am meisten auf und sagte am wenigsten. Jetzt steht dort die Position.
- **Leere Kästen mit Spaltentiteln „Ich unten“ und „Ich oben“:** Man musste Zeile und Spalte kombinieren.
- **Strichfiguren und von Hand gezeichnete Körper:** wirkten schief, besonders Side Control und Beinhebel.
- **Rot für den Fokus:** sah im Formular aus wie ein Fehler.
- **Kreuze zum Zählen:** brauchten eine Erklärung. Balken und „6 von 10 Trainings“ nicht.
- **Umrandete Auswahlfelder:** sahen aus wie Knöpfe.

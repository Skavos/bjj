# Entscheidungen

Was entschieden wurde und warum, damit es nicht noch einmal ausprobiert wird. Regeln stehen in [AGENTS.md](../AGENTS.md), Studien in [GRUNDLAGEN.md](GRUNDLAGEN.md). „Nutzer“ heißt: ausdrücklich so gewünscht.

## Was gilt
| Entscheidung | Grund |
|---|---|
| Name schlicht „BJJ“ | Nutzer. Ein Fantasiename war vorgeschlagen und wurde abgelehnt. |
| Ein Fokus über mehrere Trainings, nicht jede Woche ein neuer | Bei zwei Trainings pro Woche käme sonst nichts zusammen. Nach acht Trainings oder dreimal geklappt fragt die App. |
| Zeichnungen aus 3D-Haltungen (GrappleMap) | Nutzer: Von Hand gezeichnete Körper waren nicht zu erkennen, vor allem Side Control und Beinhebel. |
| Acht Hauptstellungen, keine Untervarianten | Mehr passt beim Eintragen nicht auf einen Bildschirm. |
| Gürtel mit Streifen, übliche Zeiten nur als Schnitt | Nutzer wollte den Weg einordnen können. Ein Datum oder Prozentwert wäre erfunden, das weiß nur der Trainer. |
| „Half Guard“, sonst klares Deutsch | Nutzer: „halbe Guard“ klingt falsch. |
| Sicherung in die eigene Nextcloud über Klarheit, nur in eine Richtung | Nutzer: nichts von Hand sichern müssen, und nie ein alter Stand über einem neuen. |

## Verworfen: Funktionen
| Idee | Warum nicht |
|---|---|
| Jede Woche ein neuer Fokus | Das sind bei dir nur zwei Trainings. Die App fragt nach acht Trainings oder wenn es dreimal geklappt hat. |
| Hinweise auf den „äußeren Fokus“ | McKay et al. 2024 finden nach Korrektur für nicht veröffentlichte Ergebnisse praktisch keinen Effekt ([Quelle](https://raw.github.com/cartermaclab/carterlab-papers/main/2024_mckay-etal_reporting-bias-not-external-focus-a-robust-bayesian-meta-analysis-and-systematic-review-of-the-external-focus-of-attention.pdf)). |
| Belastung (sRPE), Bereitschaft, Krafttraining | Macht Kilo. |
| Sprachnotiz mit Gemini | Für vier Felder reicht das Diktat der Tastatur. Kein Key, keine Kosten, läuft offline. |
| Technik-Bibliothek, Ablaufdiagramme | Viel Pflege, wird selten gelesen. Was man behalten will, gehört als Karte nach Recall. |
| Native App, SQLite, Gesundheitsdaten | Die anderen Apps laufen als PWA mit IndexedDB, das reicht hier. |
| Verletzungen auf einer Körperkarte | Sinnvoll denkbar (in einer Umfrage etwa 5,5 Verletzungen je 1000 Trainingsstunden, am häufigsten das Knie, [Quelle](https://pmc.ncbi.nlm.nih.gov/articles/PMC8721390)), aber erst, wenn du es vermisst. |

## Verworfen: Aussehen
- **Der Stoff oben auf „Heute“:** fiel am meisten auf und sagte am wenigsten. Jetzt steht dort die Position.
- **Leere Kästen mit Spaltentiteln „Ich unten“ und „Ich oben“:** Man musste Zeile und Spalte kombinieren.
- **Strichfiguren und von Hand gezeichnete Körper:** wirkten schief, besonders Side Control und Beinhebel.
- **Rot für den Fokus:** sah im Formular aus wie ein Fehler.
- **Kreuze zum Zählen:** brauchten eine Erklärung. Balken und „6 von 10 Trainings“ nicht.
- **Umrandete Auswahlfelder:** sahen aus wie Knöpfe.
- **Fotos:** Freie Bilder gab es nicht in einem Stil, und die übrigen gehören Shops.

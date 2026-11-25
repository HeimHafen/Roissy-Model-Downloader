# Château Grand Roissy – Model Downloader V1.3 Premium Collection

## Installation
Bestehendes Repository `HeimHafen/-Roissy-Model-Downloader` verwenden. Dateien im Root ersetzen, Commit und Push. `.nojekyll` behalten. Kein neues Repository. Die Speicher-Schlüssel für Bestand und Downloadliste sind gegenüber V1.2.1 unverändert; gleiche Browser-Adresse und kein Löschen der Websitedaten vorausgesetzt. API-Token bleibt wie bisher nur im Arbeitsspeicher.

## Neu
- 2.540 Suchkombinationen (20 Suchbereiche, acht Stilpräfixe und zusätzliche Serien-/Herstellersuchen). Suchläufe mit 6/12/24/48/96 Begriffen. Suchposition pro Bereich/Stil lokal gespeichert; Treffer selbst bleiben nur bis zum Neuladen im Arbeitsspeicher. Interessante Treffer als Favoriten sichern.
- 14 Zielbereiche mit zusammen 700 Modellen, zusätzlich flexible Anbau-Reserve. Vorhandene 55 Modell-IDs übernommen; Raumzuordnungen aus bestehenden Kategorien sind vorläufig und editierbar.
- Große Original-Miniaturbilder aus der Sketchfab-API, Favoriten, manuelle Bewertung (30/25/20/15/10), Freigabe ab 90/100 bei geeigneter Lizenz und Downloadfreigabe. Keine automatische Behauptung von Fotorealismus.
- Bis zu zehn geprüfte Premium-Favoriten in die bisherige Downloadliste übernehmen. Direkte manuelle Auswahl und alter Sammeldownload bleiben möglich. Ähnliche Serien suchen erzeugt eine Namens-/Urheber-Suchanfrage; keine Garantie für zusammengehörige Serien.
- Filter für vorhandene und vorgemerkte Modelle, Lizenz und Flächen; Planungsdatei (Favoriten, Bewertungen, Raumzuordnungen, Suchposition) exportieren/importieren.
- Paketlimit 120 MiB, bis fünf Modelle pro ZIP unverändert. Originaldateien und Urheberliste werden wie bisher exportiert.

## Prüfstand
JavaScript-Syntax, HTML-ID-Verweise, unveränderte Bestands- und Katalogdaten und ZIP-Integrität geprüft. Node-VM-Test mit simuliertem DOM und API: 55 Modelle, 700 Zielmenge, eindeutige Suchkombinationen, Suche, Favoriten, Freigabe, Übernahme, Duplikatfilter und Speicherung über Neuinitialisierung erfolgreich. Browsernavigation wurde in der Testumgebung blockiert; Live-API, reale Safari-Oberfläche und echter ZIP-Download wurden für diese Version nicht erneut verifiziert. Kein Modell wurde tatsächlich neu heruntergeladen.

## Vorgehen
1. Sketchfab verbinden.
2. Premium-Suche öffnen, Bereich wählen (z. B. Eingangshalle), 24 Begriffe und Automatisch suchen.
3. Interessante Treffer als Favoriten markieren und Originalmodelle prüfen. In der Favoritenliste bewerten, Zielraum wählen und geprüfte Favoriten übernehmen.
4. Nächste fünf Modelle laden, ZIP speichern und das Speichern erst bestätigen, wenn die Datei vorhanden ist.
5. Planungsdatei gelegentlich sichern. Modell-ZIPs weiterhin separat behalten.

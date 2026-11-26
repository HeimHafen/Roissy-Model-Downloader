# Château Grand Roissy · Model Downloader V1.5 – Sammelmodus

## Installation
Bestehendes Repository `HeimHafen/-Roissy-Model-Downloader` beibehalten.
Die Dateien aus diesem ZIP direkt in den Repository-Root übernehmen,
Commit und Push durchführen. Kein neues Repository erforderlich.
Anschließend dieselbe GitHub-Pages-Adresse in Safari aktualisieren.
`.nojekyll` beachten. Keine Website-Daten löschen, keine andere Domain
verwenden: Die Speicher-Keys der bestehenden App sind unverändert.
Der Sketchfab-Token bleibt wie bisher nur im Arbeitsspeicher und muss
nach einem Neuladen neu verbunden werden.

## Schnellstart
1. Sketchfab verbinden.
2. Oben „Zum Sammeldownload“ antippen.
3. ZIP-Größe auswählen: **120 MiB Standard** oder **240 MiB große Pakete**.
4. „Sammeldownload starten“ antippen.
5. Die App lädt alle offenen Modell-IDs nacheinander, bis die Paketgröße
   erreicht ist. Es gibt keine Obergrenze von fünf Modellen mehr.
6. Das fertige ZIP speichern; alternativ „ZIP teilen“, sofern dein iPhone
   dieses Dateiformat in der nativen Teilen-Funktion unterstützt.
7. Den Erhalt der Datei prüfen, dann „Gespeichert · automatisch weiter“
   antippen. Das nächste Paket wird automatisch vorbereitet.
8. Alle neuen ZIPs in ChatGPT hochladen. Je nach Teilen-Funktion des iPhones
   lässt sich ein Paket auch direkt an ein verfügbares Ziel weitergeben.

## Warum nach Dateigröße?
Modelle unterscheiden sich stark in der Größe. Die App bündelt so viele
Modelle wie möglich unterhalb des gewählten Größenlimits, inklusive
ZIP-Verzeichnis und Lizenzdateien. Darum kann ein Paket zehn, zwanzig,
hundert oder mehr kleine Modelle enthalten, bei großen Dateien aber
weniger. 240 MiB kann die Zahl notwendiger ZIPs reduzieren, braucht
jedoch mehr Arbeitsspeicher. Wenn Safari instabil wird, verwende 120 MiB.
Es wird jeweils nur ein Paket im Arbeitsspeicher vorbereitet.

## Sicherheit, Erhalt des Bestands, Fehler
- Google Drive ist aus der Oberfläche entfernt. Kein neues Konto, keine
  zusätzliche Anmeldung und keine zusätzliche Cloud-Verbindung.
- Bestehende lokale Queue-, Bestands- und Premium-Planungsdaten werden
  unter denselben Schlüsseln gespeichert und nicht zurückgesetzt.
- Nur offene Modell-IDs werden geladen. Bereits bestätigte, importierte
  und doppelte Modelle überspringt der Sammelmodus. Die Downloadliste
  selbst kann auch bereits gespeicherte IDs enthalten.
- Original-GLB oder Original-glTF-ZIP (inkl. Texturen) werden unverändert
  gepackt. Die aktuelle Downloadfreigabe und CC-BY-/CC0-Lizenz werden
  wie bisher geprüft. Urheber und Quelle bleiben in URHEBER.txt und
  manifest.json erhalten. Bei Integration in ein Spiel die Attribution
  weiterführen.
- Ein Modell wird nicht als gespeichert markiert, solange der Benutzer
  nicht den Erhalt des ZIPs bestätigt. Wenn der Browser nach dem
  Speichern neu geladen wurde, kann das ZIP unter „Bereits gesammelte
  Modelle“ importiert werden.
- „Sammellauf anhalten“ pausiert. Erfolgreich geladene Dateien werden
  nach Möglichkeit als Paket vorbereitet. Nach einer Bestätigung kann
  das Paket gesichert und der Lauf später fortgesetzt werden.
- Bei HTTP 401, 403, 429 oder Netzwerkfehler: Der Lauf pausiert, bereits
  bestätigte Dateien bleiben erhalten, die nicht geladenen Modelle
  sind weiterhin offen. Andere nicht verfügbare Modelle werden
  protokolliert und bleiben für einen späteren neuen Lauf offen.
- Das ZIP kann erneut gespeichert werden, wenn die erste Safari-
  Speicherung nicht geklappt hat. Erst bestätigte Dateien zählen als
  Bestand.
- Safari kann im Hintergrund pausieren; lasse die Seite beim Laden
  geöffnet. Die App kann keine erfolgreiche Übertragung an ChatGPT
  automatisch bestätigen. Die iOS-Teilen-Funktion ist optional;
  ChatGPT als Teilen-Ziel ist nicht vorausgesetzt.

## Prüfstand
JavaScript-Syntax, ID-Verweise, unveränderte Original-Skripte und
Seed-/Katalogdaten geprüft. Automatisierter Node-VM-Test mit simuliertem
DOM und Sketchfab-Antworten für 125 Altbestands-IDs, 315 Listeneinträge
und 190 offene Modelle:
- 120-MiB-Modus erzeugte Test-ZIPs mit 118, 21 und 50 Modellen.
- Simulierter 429 pausierte korrekt; das abgebrochene Modell wurde
  nach Fortsetzung geladen, keines wurde doppelt übertragen.
- Lizenzablehnung blieb offen. Bestand wurde erst nach bestätigtem Export
  erhöht. Teilen-Abbruch, erfolgreiche Teilen-Rückmeldung, Stopp und
  automatisches nächstes ZIP wurden geprüft.
- 240-MiB-Modus erzeugte bei den simulierten kleinen Testdateien ein
  Paket mit 189 Modellen von 189,2 MiB.
- Die erzeugten ZIPs wurden tatsächlich auf CRC-Integrität, Manifest,
  Modelldateigröße und Lizenzdatei geprüft.

Die reale Modellanzahl pro ZIP richtet sich ausschließlich nach den
Dateigrößen. Kein Live-Sketchfab-Download und kein echter Safari-
Speichertest auf dem iPhone durchgeführt.

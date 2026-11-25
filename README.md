# Château Grand Roissy – Model Downloader V1.2.1

Eigenständige statische Web-App. Kein Bestandteil des Schloss-Spiels. Keine fremden Skripte oder Server, kein eingebauter API-Schlüssel.

## Start auf dem iPhone
1. ZIP entpacken. Im bestehenden Repository `HeimHafen/-Roissy-Model-Downloader` die Dateien in der Wurzel ersetzen bzw. ergänzen (nicht in das Schloss-Repository).
2. GitHub: Settings → Pages → Deploy from a branch → main / (root). Die von GitHub angezeigte HTTPS-URL in Safari öffnen.
3. Auf der selbst bereitgestellten Seite unter „API-Token in Sketchfab öffnen“ den persönlichen API-Token im eigenen Sketchfab-Konto ermitteln. Nur in der eigenen App eingeben; niemals in GitHub-Dateien, Chat oder Screenshots. „Verbinden“ prüft `/v3/me`. Der Token bleibt im JS-Arbeitsspeicher bis Neuladen oder Trennen. Die API akzeptiert Token-Authentifizierung für Data API; ob Downloads mit deinem Konto erlaubt sind, muss real getestet werden. Falls nicht, offizielles OAuth verwenden.
4. Katalog filtern, bis zu zehn Kandidaten auswählen, automatisch zuordnen. Nur eindeutige exakte Namensübereinstimmungen werden übernommen; ansonsten manuell über die Live-Suche das korrekte Original auswählen. Die 95 Suchnamen sind Kandidaten aus der bisherigen Recherche, keine Garantie für Verfügbarkeit.
5. Downloadliste kontrollieren. „Nächste 5 Modelle laden“. Nur CC0 und CC BY werden automatisiert angenommen; Freigabe/Lizenz/Urheber werden erneut abgerufen. Keine Kaufmodelle oder geschützten Modelle. Bei 401/403/429 wird der Batch angehalten. GLB wird bevorzugt, sonst glTF-ZIP ohne Konvertierung. 120 MiB Modellbytes pro Paket als vorsichtiger mobiler Richtwert, keine garantierte iPhone-Kompatibilität. Größere Modelle einzeln über die Originalseite herunterladen.
6. „Fertiges ZIP speichern“ antippen und den tatsächlichen Download in Dateien kontrollieren. Nur bei erfolgreicher Speicherung bestätigen. Das Paket enthält Kategorieordner, Originaldateien, URHEBER.txt und manifest.json. Die Liste ist lokal gespeichert, nicht die Modelldateien. Bei Neuladen muss ein nicht gespeichertes Paket erneut geladen werden.

## Offizielles OAuth
Für Implicit Grant bei Sketchfab eine eigene App registrieren (Name, Sketchfab-Username, Grant-Typ, genaue HTTPS-Redirect-URI, siehe Anzeige im Tool). Registrierte Client-ID in die App eingeben. Kein Client-Secret in statische Seiten. Callback prüft den State und entfernt das Token aus der URL. Ohne registrierte Client-ID ist diese Anmeldung nicht nutzbar.

## Quellen
- https://sketchfab.com/developers/download-api
- https://sketchfab.com/developers/download-api/downloading-models
- https://sketchfab.com/developers/oauth
- https://docs.sketchfab.com/data-api/v3/index.html
- https://sketchfab.com/developers/download-api/guidelines

## Teststatus
JavaScript-Syntax geprüft. Browserprüfung bei 390px Breite mit simulierten API-Antworten: Katalog, Filter, Anmeldung, Suche, NC-Lizenz ausgeschlossen, Warteschlange, Dateisignatur, ZIP und CRC, Urheberdatei sowie keine Tokenablage im LocalStorage bestanden. Kein Live-API-Download: DNS-Zugriff aus der Testumgebung nicht möglich. OAuth und Safari auf echtem iPhone nicht getestet. Modelle sind nicht im App-Paket enthalten; die App ist noch nicht veröffentlicht. Keine automatische GLB-Konvertierung oder 3D-Qualitätsprüfung.

Für die Spielintegration alle Lizenzinformationen beibehalten, Änderungen kennzeichnen und Urheber im Spiel zugänglich machen. Die 22 Bestandsnamen sind anhand der bisherigen Uploads erfasst, nicht als Dateien enthalten.

## V1.1 – Lizenz- und Listen-Fix
CC Attribution wird auch bei fehlendem Lizenz-Slug erkannt. Bei widersprüchlichen Angaben wird das Modell nicht übernommen. Die manuelle und automatische Übernahme fragt Modell-Details ab. Die Ergebnisliste zeigt, ob ein Modell bereits erfasst, nicht freigegeben oder noch zu prüfen ist. Vor jedem Download wird die Lizenz erneut geprüft. 11 lokale Lizenztests und JavaScript-Syntaxprüfung bestanden. Echter Sketchfab-Download weiterhin nicht verifiziert. Für ein Update im bestehenden Repository nur index.html ersetzen; catalog.json bleibt unverändert.

## V1.2 – Upgrade der bestehenden App
Kein neues Repository: Im vorhandenen `Roissy-Model-Downloader` ausschließlich `index.html` ersetzen (vollständiges Paket zusätzlich verfügbar). `catalog.json` bleibt unverändert. Die Warteschlange verwendet weiterhin `roissy.queue.v1`, daher bleiben die vorhandenen Einträge bei gleicher HTTPS-Adresse erhalten. Keine Token übernehmen oder speichern.

Neu: 55 eindeutige Modell-IDs aus 23 bereitgestellten ZIPs (71 Einträge), Bestandssuche, Import von ZIP-Manifesten und JSON, JSON-Bestandsexport, automatische Suche nach 12 Bereichen und 8 Stilbegriffen, CC BY/CC0-Filter, API-Flächenlimit, Warnung ab 250.000 Flächen, bis zu 10 sichtbare neue Treffer zur Downloadliste, kontrollierte Suchläufe mit Stopp und Fortsetzung. Bereits im Bestand befindliche Modell-IDs werden nicht nochmals geladen. Frühere Bestandsnamen ohne verifizierte UID werden weiterhin separat angezeigt. Die ursprüngliche Batch-Logik, persönliche Token-/OAuth-Anmeldung, maximal fünf Modelle und 120 MiB pro Paket, GLB/glTF-ZIP, Urheberliste und manuelle Speicherbestätigung bleiben erhalten. GLB-Header und JSON werden zusätzlich geprüft; Dreieckzahl wird aus den Mesh-Primitiven ermittelt (ohne Instanzierung; kein visueller Qualitätstest). Bei glTF-ZIP bleiben API-Flächen eine Näherung.

Tests: Chromium 390px mit simulierten API-Antworten und simuliertem LocalStorage: 55 Modelle, Layout ohne horizontalen Überlauf, manuelle Suche, automatische Suche, Lizenz-/Flächenfilter, Duplikate, Sammelauswahl, Anmeldung, Batch, GLB-Prüfung, ZIP-CRC, Urheberliste, Bestandsimport und Speicherung der lokalen Daten geprüft. Echte HTTPS-Navigation, Live-Sketchfab-Download und Safari auf iPhone sind nicht verifiziert. Der API-Zugang wird wie bisher lokal in der App eingegeben.

## V1.2.1 – Veröffentlichungs-Neustart
Neue sichtbare Versionskennung im Header und Titel; unveränderter V1.2-Programmcode, unveränderter Katalog und unveränderte LocalStorage-Schlüssel. `.nojekyll` kennzeichnet die App als statische Seite. Im bestehenden Repository Dateien in der Wurzel ersetzen bzw. ergänzen, Commit auf `main`, Push. GitHub Actions auf einen neuen Lauf prüfen. Ein neuer Commit kann einen Build auslösen; eine serverseitige GitHub-Störung oder blockierte Warteschlange lässt sich durch dieses Paket nicht garantiert beheben. Keine Website-Daten löschen.

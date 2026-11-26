# Château Grand Roissy – Model Downloader V1.4 · Privates Cloud-Modelllager

## Installation (bestehendes Repository)
Das bestehende Repository `HeimHafen/-Roissy-Model-Downloader` beibehalten.
Die Dateien dieses Pakets direkt in den Repository-Root übertragen, Commit und Push.
`.nojekyll` behalten. Kein neues Repository erforderlich. Die Website anschließend
unter derselben HTTPS-Adresse in Safari öffnen; lokale Bestands-, Such- und
Favoritendaten bleiben bei unverändertem Browser-Ursprung und ohne Löschen von Website-Daten erhalten.
Die vorhandenen 55 Seed-Modell-IDs und 95 Katalog-Kandidaten wurden nicht verändert.

## Was V1.4 ergänzt
- Privates Google-Drive-Modelllager: Google Drive erstellt bei der ersten bestätigten
  Synchronisierung einen eigenen Ordner `Roissy-Modelllager` in deinem Konto.
  Die App nimmt keine Freigabeänderungen vor und verweigert die Synchronisierung
  in einen als geteilt erkannten Ordner.
- Downloadliste oder gesamten Bestand unmittelbar von Sketchfab ins Modelllager sichern.
  Modell-IDs, die bereits im Cloud-Lager gespeichert sind, werden übersprungen.
- Weiterhin Lizenz- und Downloadprüfung bei Sketchfab; nur CC BY / CC0.
  Die Dateien werden nicht verändert; GLB bevorzugt, sonst Original-glTF-ZIP.
- Einzelmodell bis 120 MiB, Upload in 8-MiB-Abschnitten mit Statusabfrage bei
  vorübergehenden Fehlern. Kein automatisches Aufwecken oder Hintergrund-Download.
- Fortsetzen durch erneutes Starten: abgeschlossene Modelle bleiben erhalten; nur fehlende
  Modelle werden erneut heruntergeladen. Bei Sketchfab-/Drive-Sperren, abgelaufenem
  Token oder Anfragelimit Anmeldedaten prüfen und später weiterarbeiten.
- Cloud-Modellliste mit Suchfilter, Namen, Lizenz, Urheber, Modellquelle, Größe und
  individueller Drive-Datei. JSON-Katalog `ROISSY-MODELLLAGER.json` enthält
  bestätigte Dateien, Modell-IDs, Raum, Urheber, Lizenz und private Drive-IDs.
  Der Katalog wird am Ende eines Abgleichs bzw. durch „Cloud-Bestand prüfen“ aktualisiert.
- Alte ZIP-Funktion in Abschnitt 04 bleibt vollständig erhalten.

## Einmalige Google-Drive-Einrichtung
Die App sendet Modelle über die offizielle Drive API direkt in dein Google-Konto.
Die OAuth-Client-ID ist eine öffentliche Anwendungskennung, kein geheimes Passwort.

1. Öffne https://console.cloud.google.com/ und erstelle ein eigenes Google-Cloud-Projekt,
   z. B. „Roissy Modelllager“. Du musst keine öffentliche Freigabe einrichten.
2. Aktiviere in diesem Projekt die **Google Drive API**.
3. Richte den OAuth-Zustimmungsbildschirm ein. Bei einer externen App im Testmodus
   füge deine eigene Google-E-Mail-Adresse als Testnutzer hinzu.
4. Erstelle einen OAuth-Client vom Typ **Webanwendung** und trage den unter
   „Einmalige Google-Drive-Einrichtung“ in V1.4 angegebenen JavaScript-Ursprung
   exakt ein (nur Schema und Host, ohne Projektpfad).
5. Kopiere ausschließlich die Client-ID (endet auf `.apps.googleusercontent.com`)
   in V1.4. Kein Client-Secret eingeben.
6. Tippe auf „Google Drive verbinden“; beim ersten Laden des Google-Anmeldeskripts
   kann ein zweites Antippen erforderlich sein. Wähle dein Konto und bestätige
   den von Google angezeigten Zugriff auf von dieser App erstellte Dateien.
7. Verbinde Sketchfab wie bisher. Wähle „Downloadliste direkt synchronisieren“
   für neue ausgewählte Modelle oder „Gesamten Bestand synchronisieren“ für den Altbestand.
8. Bestätige die Synchronisierung. Lass Safari geöffnet, bis die Statusmeldung erscheint.
   Für einen ersten Test empfiehlt sich eine kleine Downloadliste.
9. Öffne „Modelllager öffnen“ und prüfe die originalen Dateien und den JSON-Katalog.
   Die Verbindung kann jederzeit getrennt werden. Bei einer abgelaufenen Sitzung erneut anmelden.

Offizielle Google-Anleitung zur Web-Client-ID:
https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid

## Zugriff auf das Modelllager
Deine Dateien bleiben in deinem privaten Drive-Konto. Diese Erweiterung verbindet
nur deine Browser-App mit Drive, nicht andere Dienste mit deinem Konto. Ein
privater Drive-Link allein berechtigt externe Nutzer oder Dienste nicht zum
Download. Du kannst die Dateien im Drive selbst abrufen und bei Bedarf bewusst
eine gezielte, von dir autorisierte Übergabe vornehmen; keine öffentlichen
Links sind voreingestellt. Das JSON-Verzeichnis erleichtert die Auswahl und
enthält keine Zugangstokens.

## Sicherheit und Grenzen
- Google-Zugriffsscope `drive.file` statt umfassender Drive-Freigabe.
  Google- und Sketchfab-Zugangstokens sind nur zur Laufzeit im Arbeitsspeicher.
  Nur die öffentliche Client-ID wird lokal gespeichert. Das Modelllager wird
  im angemeldeten Konto erstellt; keine andere Person erhält automatisch Zugriff.
- Nur offizielle Google-Drive-API als Upload-Ziel zugelassen. OAuth-Popup erfordert
  eine autorisierte Web-Adresse. Die App verarbeitet die Binärdaten im Browser.
- Der vorhandene Bestand im Browser war bisher nur eine Metadatenliste. Fehlende
  Cloud-Modelle müssen erneut authentifiziert bei Sketchfab abgerufen werden.
  Bestehende ZIP-Dateien werden nicht gelöscht. Falls ein Modell nicht mehr
  herunterladbar ist, kann das ursprüngliche ZIP weiterhin separat genutzt werden.
- Speicherplatz im Drive und etwaige Quoten des eigenen Kontos beachten.
- Bei Nutzung im Spiel müssen Urheber, Quelle und Lizenz für alle Nutzer
  zugänglich bleiben; Änderungen am Modell sind entsprechend anzugeben.

## Prüfstand
JavaScript-Syntax, unveränderte Seed-/Katalogdaten, IDs, ZIP-Inhalt und
Dateiübertragung im automatisierten Node-VM-Test mit simulierten HTTP-Antworten
geprüft. Erfolgreich: OAuth-Verbindungsablauf simuliert, keine Datei schreibt
beim bloßen Verbinden, private Ordnererstellung, zwei Original-GLB-Übertragungen
über die Abschnittsgrenze hinweg, HTTP-503-Wiederaufnahme, Lizenz-/Freigabesperre,
Urheberdaten im Katalog, Wiederholung ohne doppelte Dateien, Altbestandsabgleich
und Trennen. Keine echte Google-/Sketchfab-Anmeldung oder reale Dateiübertragung
durchgeführt; mobiler Live-Browser-Test in dieser Umgebung nicht möglich.
Die neue Funktion ist **implementiert und simuliert getestet**, eine echte
End-to-End-Prüfung mit deinem Konto steht noch aus.

## V1.3-Funktionen unverändert
Premium-Suche mit 2.540 Suchkombinationen, 14 Zielbereiche / 700 Modelle,
Favoriten und manuelle Bewertung, Zielräume, Planungsdatei,
automatische Zuordnung und bisherige ZIP-Downloads (maximal fünf Modelle
und 120 MiB je Paket).

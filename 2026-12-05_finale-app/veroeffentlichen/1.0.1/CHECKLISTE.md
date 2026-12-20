# Checkliste Version 1.0.1

Wichtig vorab: Version 1.0 läuft noch in der Prüfung. Solange kein Ergebnis da ist, erstellst du kein neues Archiv aus dem geänderten Projekt, das 1.0 ersetzen würde. Eine neue Version in App Store Connect geht vermutlich erst, wenn 1.0 freigegeben oder abgelehnt ist [geraten]. Die Swift-Änderungen wurden hier nicht gebaut; Xcode muss sie erst fehlerfrei bauen.

## A. Dateien ins Xcode-Projekt (nach dem 1.0-Ergebnis)
1. Aus dem Repo (Branch claude/fasting-schedule-models) diese Dateien in dein Projekt kopieren: ios/FastFlow/NativeBridge.swift, ios/FastFlow/WebAppView.swift, ios/FastFlow/Web/webapp.html, ios/Config/FastFlow.entitlements, ios/FastFlow.xcodeproj/project.pbxproj.
   Alternativ iCloud in Xcode selbst entfernen: Target FastFlow → Signing & Capabilities → iCloud → Papierkorb-Symbol. Dann Version/Build von Hand setzen.
2. Du siehst: Target FastFlow → General: Version 1.0.1, Build 2. Gleiches beim Widget-Target.
3. Du siehst: unter Signing & Capabilities nur noch App Groups, kein iCloud.
4. Product → Clean Build Folder, dann bauen (Cmd+B). Du siehst: „Build Succeeded“. Bei Fehlern schick mir den Text.
5. Auf dem echten iPhone testen: Einrichtung zeigt drei Haken, „Weiter“ erst nach allen dreien aktiv; Profil → „Alles zurücksetzen“ funktioniert.

## B. Archiv und Upload
1. Gerät „Any iOS Device“ wählen, Product → Archive, dann Distribute App → App Store Connect → Upload.
2. Du siehst in TestFlight: Build 1.0.1 (2), „Bereit zur Übermittlung“.

## C. App Store Connect
1. Neue Version 1.0.1 anlegen. Neuerungen: Text aus NEUERUNGEN-DE.md.
2. Build 2 auswählen. Anmerkungen: Text aus PRUEFER-ANMERKUNGEN-EN.md.
3. Datenschutz-Angaben bleiben „Daten werden nicht erhoben“.
4. Erst wenn DSA-Status „Aktiv“ ist und du bereit bist: zur Prüfung einreichen, manuelle Veröffentlichung wählen.

## D. Website (erst wenn 1.0.1 live ist)
Hochladen aus veroeffentlichen/1.0.1/: datenschutz-live-mit-template.html (als datenschutz.html) und support.html. Bis dahin bleibt der 1.0-Text online, weil 1.0 noch iCloud nutzt.

## Offen
- Nutzer, die 1.0 schon eingerichtet haben, sehen den neuen Haken nicht. Willst du eine erneute Einwilligung, brauche ich eine Entscheidung, bevor ich das baue.
- Die alte iCloud-Kopie von 1.0 bleibt in der iCloud der Nutzer. Sauberer wäre, sie in 1.0.1 einmal zu löschen und das Capability erst in 1.0.2 zu entfernen. [wahrscheinlich]
- Rechtsfragen zu Art. 9 und Verantwortlichem: Fachperson fragen.

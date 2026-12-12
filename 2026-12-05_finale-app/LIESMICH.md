# FastFlow – finale App (Stand 05.12.2026)

Neu am 12.12.2026: **Abo mit 7 Tagen gratis, danach 9,99 € im Jahr.** Ohne Abo kommt man nach der Gratis-Woche nicht mehr in die App, die Daten bleiben aber erhalten. Anleitung zum Testen und zum Einrichten in App Store Connect: `ios/README.md`, Abschnitt „Abo“.

Änderungen gegenüber dem Stand vom 29.11.2026:
- Keine Backup- und iCloud-Funktion mehr. Die Daten liegen in einer Datei auf dem iPhone und bleiben bei App-Updates erhalten.
- Kein „Alles zurücksetzen“, kein „Verlauf löschen“, keine Beispieldaten. Wer von vorn beginnen will, löscht die App vom iPhone.

| Was | Wo |
|---|---|
| Xcode-Projekt (App + Homescreen-Widgets) | `ios/FastFlow.xcodeproj` |
| Xcode-Projekt nur App, falls das andere nicht baut | `ios/FastFlow-OhneWidgets.xcodeproj` |
| Schritt-für-Schritt-Anleitung | `ios/README.md` |
| Web-Version der App als einzelne Datei (läuft im Browser) | `webapp.html` |
| Automatische Tests (neu: `tests/abotest.js` für das Abo) | `tests/` |

Zum Starten: Ordner auf einen Mac kopieren, `ios/FastFlow.xcodeproj` öffnen, Team wählen, ▶ drücken.

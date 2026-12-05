# FastFlow – finale App (Stand 05.12.2026)

Änderungen gegenüber dem Stand vom 29.11.2026:
- Keine Backup- und iCloud-Funktion mehr. Die Daten liegen in einer Datei auf dem iPhone und bleiben bei App-Updates erhalten.
- Kein „Alles zurücksetzen“, kein „Verlauf löschen“, keine Beispieldaten. Wer von vorn beginnen will, löscht die App vom iPhone.

| Was | Wo |
|---|---|
| Xcode-Projekt (App + Homescreen-Widgets) | `ios/FastFlow.xcodeproj` |
| Xcode-Projekt nur App, falls das andere nicht baut | `ios/FastFlow-OhneWidgets.xcodeproj` |
| Schritt-für-Schritt-Anleitung | `ios/README.md` |
| Web-Version der App als einzelne Datei (läuft im Browser) | `webapp.html` |
| Automatische Tests | `tests/` |

Zum Starten: Ordner auf einen Mac kopieren, `ios/FastFlow.xcodeproj` öffnen, Team wählen, ▶ drücken.

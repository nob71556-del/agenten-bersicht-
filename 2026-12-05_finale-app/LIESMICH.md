# FastFlow – finale App (Stand 05.12.2026)

Neu am 12.12.2026: **Abo mit 7 Tagen gratis, danach 9,99 € im Jahr.** Ohne Abo kommt man nach der Gratis-Woche nicht mehr in die App, die Daten bleiben aber erhalten. Anleitung zum Testen und zum Einrichten in App Store Connect: `ios/README.md`, Abschnitt „Abo“.

Außerdem 12.12.2026: Schriften sind jetzt in der App eingebettet. Vorher lud die App sie von Google nach. Das ist weg, die App stellt keine Netzwerkanfragen mehr.

Änderungen gegenüber dem Stand vom 29.11.2026:
- Die Daten liegen in einer Datei auf dem iPhone und bleiben bei App-Updates erhalten. Neu (12.12.): iCloud-Abgleich für iPhone, iPad und neues Handy (braucht das bezahlte Entwicklerkonto, siehe `ios/README.md`).
- Kein „Verlauf löschen“ und keine Beispieldaten. Zurücksetzen gibt es wieder (Profil › „Alles zurücksetzen“), aber nur mit zwei Bestätigungen und Hinweis, dass der Verlauf danach unwiederbringlich weg ist.

| Was | Wo |
|---|---|
| Xcode-Projekt (App + Homescreen-Widgets) | `ios/FastFlow.xcodeproj` |
| Xcode-Projekt nur App, falls das andere nicht baut | `ios/FastFlow-OhneWidgets.xcodeproj` |
| Schritt-für-Schritt-Anleitung | `ios/README.md` |
| Web-Version der App als einzelne Datei (läuft im Browser) | `webapp.html` |
| Veröffentlichen: Anleitung, Datenschutz, Impressum, Store-Texte | `veroeffentlichen/` |
| Automatische Tests (neu: `tests/abotest.js` für das Abo) | `tests/` |

Zum Starten: Ordner auf einen Mac kopieren, `ios/FastFlow.xcodeproj` öffnen, Team wählen, ▶ drücken.

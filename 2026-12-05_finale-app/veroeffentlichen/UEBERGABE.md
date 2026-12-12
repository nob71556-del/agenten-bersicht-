# Übergabe: FastenWelle veröffentlichen (Kurzfassung für die Person mit dem Mac)

Die ausführliche Anleitung steht in `ANLEITUNG.md`. Diese Seite sagt, was **zuerst und parallel** passiert, damit es schnell geht.

## Vorher klären (sonst gibt es Ärger)
1. **Wem gehört das Apple-Konto?** Der Kontoinhaber ist rechtlich der Verkäufer. Sein Name steht öffentlich im App Store und muss zu Impressum und Datenschutz passen (dort steht aktuell Katrin Barbaros, LIEBHABEREI). Ist es jemand anderes, ändert man die Texte vorher.
2. Wenn eine andere Person für den Kontoinhaber arbeitet: Der Inhaber lädt sie in App Store Connect unter „Benutzer und Zugriff“ ein (Rolle „App-Manager“ oder „Admin“). **Niemals Apple-ID und Passwort weitergeben.**
3. **Ein Mac mit Xcode ist Pflicht.** Ohne Mac kann man die App nicht bauen oder hochladen.

## Sofort starten, ohne auf Apple zu warten (heute)
Das Entwicklerkonto braucht 1 bis 2 Tage. In dieser Zeit schon erledigen:
1. `FastenWelle-Xcode.zip` entpacken, `ios/FastFlow.xcodeproj` öffnen, als Ziel einen iPhone-Simulator wählen, ▶ drücken. Das geht ohne bezahltes Konto.
2. Wenn Xcode **Fehler** zeigt (rote Meldungen): Text oder Screenshot an Claude schicken. Das ist das größte Risiko, denn der Swift-Code wurde noch nie gebaut.
3. Mit der Datei `ios/Config/FastFlow.storekit` das Abo im Simulator testen (Anleitung in `ios/README.md`, Abschnitt Abo).
4. Screenshots im Simulator „iPhone 16 Pro Max“ aufnehmen: Heute, Plan, Analyse, Gewicht, Profil, Widgets.
5. Webseiten prüfen: Diese vier Adressen müssen öffnen: `/apps.html`, `/fastenwelle/index.html`, `/fastenwelle/datenschutz.html`, `/fastenwelle/support.html`.

## Dann, sobald das Konto freigeschaltet ist
Reihenfolge wie `ANLEITUNG.md` Schritte 5 bis 11. Die Texte zum Kopieren stehen in `STORE-TEXTE.md`.

## Was schon geprüft ist (Stand 12.12.2026)
- Bezahlschranke zeigt Preis, 7 Tage gratis, automatische Verlängerung, Kündigung, „Käufe wiederherstellen“, Links zu Nutzungsbedingungen und Datenschutz.
- Datenschutz-Dateien für App und Widget sind im Projekt. Die App stellt keine Netzwerkanfragen und hat keine Werbung, kein Tracking, kein Konto.
- Symbol 1024×1024 ohne Transparenz. Nur iPhone. Verschlüsselungs-Angabe im Projekt gesetzt.
- Altersbestätigung ab 18 und Gesundheitshinweis in der Einrichtung. Die Texte zu Körperphasen sind vorsichtig formuliert und nennen die Beleglage.

## Was Apple trotzdem ablehnen könnte
- Bauen schlägt fehl oder das Abo lässt sich im Test nicht kaufen: Produkt-ID in App Store Connect muss genau `de.fastflow.gezeiten.jahr` heißen, Status „Bereit zur Einreichung“.
- Ein Link der Webseiten öffnet nicht (Datenschutz, Support).
- Die App wirkt wie „nur eine Webseite“ (Richtlinie 4.2). Gegenargumente in den Prüfhinweisen: Widgets, lokale Mitteilungen, Haptik, Abo über StoreKit.
- Prüfer finden Gesundheitsversprechen. Im Store-Text keine medizinischen Aussagen machen.
- Abo-Screenshot für die Prüfung fehlt oder zeigt nicht die echte Bezahlschranke.
Eine Ablehnung ist kein Drama: Apple nennt den Grund, man korrigiert und reicht erneut ein (meist 1 bis 2 Tage).

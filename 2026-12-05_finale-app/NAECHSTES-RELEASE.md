# Nächstes Release (nach 1.0): offene Entscheidungen

Stand: 13.12.2026. Entscheidung der Inhaberin: **iCloud-Sicherung/-Abgleich im nächsten Release entfernen.**

## iCloud entfernen (Grund: Gesundheitsangaben liegen nicht app-seitig verschlüsselt in iCloud)
- Code: `CloudSnapshot` in `ios/FastFlow/NativeBridge.swift` (NSUbiquitousKeyValueStore, nur LZFSE-Komprimierung, keine Verschlüsselung); `cloud.*` in `webapp.html`; Beobachter in `WebAppView.swift`.
- Xcode: Capability „iCloud / Key-value storage" und den iCloud-Entitlement-Eintrag entfernen.
- Datenschutz (`veroeffentlichen/datenschutz.html`): Kasten oben, Punkt 2, 6 und 7 anpassen; Punkt 6 auf „iOS-Geräte-/iCloud-Sicherung durch das System" beschränken.
- App Store Connect: Anmerkungen der App-Prüfung (Abschnitt „External services") ohne iCloud neu formulieren.
- Tests anpassen: `tests/cloudtest*`.

## Weitere offene Punkte
- Ausdrückliche Einwilligung zur Verarbeitung von Gesundheitsangaben (Art. 9 DSGVO) prüfen lassen; aktuell stützt sich die Erklärung auf „freiwillige Eingabe".
- Datenschutzerklärung durch Fachperson prüfen lassen (Drittland-Hinweis zu Apple, Widerrufsrecht).
- Händlerstatus (DSA): Status „In Prüfung"; erst veröffentlichen, wenn „Aktiv".
- Kontakt-E-Mail vereinheitlichen (Impressum: kontakt@, Apple-DSA-Eintrag: verwaltung@).

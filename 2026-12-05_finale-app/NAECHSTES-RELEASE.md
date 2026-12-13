# Nächstes Release (nach 1.0): offene Entscheidungen

Stand: 13.12.2026. Entscheidung der Inhaberin: **iCloud-Sicherung/-Abgleich im nächsten Release entfernen.**

## iCloud entfernen (Grund: Gesundheitsangaben liegen nicht app-seitig verschlüsselt in iCloud)
- Code: `CloudSnapshot` in `ios/FastFlow/NativeBridge.swift` (NSUbiquitousKeyValueStore, nur LZFSE-Komprimierung, keine Verschlüsselung); `cloud.*` in `webapp.html`; Beobachter in `WebAppView.swift`.
- Xcode: Capability „iCloud / Key-value storage" und den iCloud-Entitlement-Eintrag entfernen.
- Datenschutz (`veroeffentlichen/datenschutz.html`): Kasten oben, Punkt 2, 6 und 7 anpassen; Punkt 6 auf „iOS-Geräte-/iCloud-Sicherung durch das System" beschränken.
- App Store Connect: Anmerkungen der App-Prüfung (Abschnitt „External services") ohne iCloud neu formulieren.
- Tests anpassen: `tests/cloudtest*`.

## Weitere offene Punkte
- **Entscheidung 13.12.2026:** Ausdrücklicher Einwilligungs-Haken (Art. 9 DSGVO) im Onboarding kommt im nächsten Release (eigener, nicht vorangekreuzter Haken, Zeitstempel lokal, Widerruf im Profil). Aktuell stützt sich die Erklärung auf „freiwillige Eingabe". Rechtsfrage an Fachperson: nötig, wenn Daten nur auf Gerät und in iCloud des Nutzers liegen?
- Gespeicherte Daten laut Code: Vorname (max. 30 Zeichen), Gewicht (kg, Datum), Fastenzeiten/-plan, Tages-Anpassungen, Wasserzähler, Fortschritt. Nicht gespeichert: Größe, Alter, Geschlecht, Zielgewicht, Medikamente. Gewicht ist der klarste Gesundheitsdatenfall, der Rest eine Grauzone; vorerst alles vorsichtig als Gesundheitsangabe behandeln.
- Datenschutzerklärung durch Fachperson prüfen lassen (Drittland-Hinweis zu Apple, Widerrufsrecht).
- Händlerstatus (DSA): Status „In Prüfung"; erst veröffentlichen, wenn „Aktiv".
- Kontakt-E-Mail vereinheitlichen (Impressum: kontakt@, Apple-DSA-Eintrag: verwaltung@).

## Textkorrekturen (bereits in `webapp.html` beider Kopien eingearbeitet, noch NICHT im eingereichten Build 1.0)
- Kein Komma vor „und" bei verbundenen Hauptsätzen (19 Stellen in App-Texten; Code-Kommentare unverändert).
- Profil: „Flo sitzt oben rechts in der Kopfzeile und verdeckt nichts." wurde zu „Flo sitzt oben rechts in der Kopfzeile."
- Tests nach der Änderung: abotest, flotest, resettest, cloudtest, offlinetest, speichertest bestanden.

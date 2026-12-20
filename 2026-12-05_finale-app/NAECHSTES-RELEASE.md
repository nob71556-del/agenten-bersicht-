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

## Entscheidung Speicherung (13.12.2026)
- iCloud (Key-Value-Sync) wird entfernt. Daten bleiben lokal mit iOS-Dateischutz (`.completeFileProtectionUntilFirstUserAuthentication`, `NativeBridge.swift` Zeile 209) und im Geräte-Backup von iOS.
- Offen: `isExcludedFromBackup` setzen? Dann Datenverlust bei Gerätewechsel. Später entscheiden.
- Nur falls Sync zurückkommt: Verschlüsselung vor dem Schreiben (AES-GCM mit CryptoKit, Schlüssel im iCloud-Schlüsselbund `kSecAttrSynchronizable`, Fallback für fehlenden Schlüsselbund nötig) oder CloudKit mit verschlüsselten Feldern. Nicht getestet.

## Dateien
- Datenschutz, Projektfassung: `veroeffentlichen/datenschutz.html`
- Datenschutz, Live-Fassung mit Website-Template: `veroeffentlichen/datenschutz-live-mit-template.html` (Stand 13.12.2026, dies auf die Website hochladen)


## Stand 13.12.2026: Version 1.0.1 vorbereitet (im Repo, nicht gebaut)
Änderungen: iCloud-Code und Entitlement entfernt, Einwilligungs-Haken (#obConsent) mit Zeitstempel, Textkorrekturen, Version 1.0.1 / Build 2, Tests angepasst. Unterlagen: veroeffentlichen/1.0.1/ (Datenschutz, Support, Anmerkungen EN, Neuerungen DE, CHECKLISTE.md).
Nachtrag 14.12.2026: Einwilligung wird für Altnutzer beim ersten Start nachgeholt (Fenster, nicht wegtippbar; „Ablehnen“ löscht alles). Neuer Test tests/consenttest.js. Offen: Löschung der alten iCloud-Kopie (nicht gebaut).

## Merken: Preis in Dollar und Anmeldefenster beim Testen in Xcode (14.12.2026)
Ursache (vom Nutzer bestätigt): In Xcode war keine StoreKit Configuration gewählt. Dann fragt die App den echten Sandbox-Store: Preis in US-Dollar (8,99 $) und das Fenster „Bei Apple Account anmelden“. Kein Fehler im Code (Subscription.swift, FastFlow.storekit unverändert seit 1.0).
Lösung zum Testen: Product → Scheme → Edit Scheme → Run → Options → StoreKit Configuration → FastFlow.storekit (Simulator zeigt dann 9,99 €). Gilt nur für Xcode-Läufe, nicht für Archive/TestFlight/App Store.
Beobachtung: Auf dem echten iPhone per Kabel erscheint mit gewählter StoreKit-Konfiguration kein Abo (Ursache offen; Code nicht geändert). Echter Preis zeigt sich in TestFlight.
Wenn der Preis in Dollar erscheint oder das Anmeldefenster kommt: zuerst diese Einstellung prüfen.

## Nachtrag 20.12.2026: Neues Design in 1.0.1 (aus Lovable-Export 17.12.)
Das Lovable-Paket ist eine Expo-App (kein Swift) und nur Vorlage. Das Design ist in `ios/FastFlow/Web/webapp.html` (und die Kopie `webapp.html`) umgesetzt: Farben/Karten/Knöpfe nach Design-Leitfaden, Mond statt Ring, Wellen mit Flo (Bilder eingebettet, 3 Posen), Schrift Bricolage Grotesque (eingebettet, kein Netz), Ebbe/Flut-Hintergrund, Einblend-Animationen, „Geschafft“-Karte mit jubelndem Flo, Willkommen mit Mond und winkendem Flo, Plan-Vorlagen als Kacheln. App-Symbol ersetzt (`AppIcon-1024.png`, 1024 px ohne Alpha). Widgets: nur Farbwerte in `TideTheme.swift` angepasst (kein neuer Code, keine neue Schrift). Keine neuen Dateien, keine neuen Rechte, pbxproj unverändert. Alle Tests grün (matrix, space, flotest, offlinetest, abo-, consent-, reset-, cloud-, speichertest); offlinetest prüft jetzt Bricolage statt Sora/Nunito/JetBrains.
Offen: Widgets im neuen Stil (Mond mit Füllstand, Bricolage) und SwiftUI-Neubau (frühestens 2.0); neue Store-Screenshots (tests/storeshots*.js erzeugen sie aus der App).

Nachtrag 20.12.2026 (2): Flos Notizbuch-Karte in Flos Stimme, passend zur Phase (Ebbe/Flut/Nacht), wechselt alle 4 h und beim Antippen; Flo erzählt beim ersten Antippen dieselbe Notiz (tests/notiztest.js). Nur webapp.html, kein Swift.

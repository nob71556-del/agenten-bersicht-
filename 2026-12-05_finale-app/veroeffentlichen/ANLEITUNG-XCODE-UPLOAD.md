# Anleitung: Von der ZIP bis zum Upload in App Store Connect (Xcode)

So haben wir 1.0.1 gebaut und hochgeladen. Jeder Schritt hat ein „Du siehst:“, an dem du erkennst, dass er geklappt hat.

## 1. Projekt öffnen
1. ZIP entpacken (zum Beispiel `FastenWelle-Xcode-1.0.1.zip`). Es entsteht ein Ordner `ios`.
2. In `ios` die Datei `FastFlow.xcodeproj` doppelklicken. Du siehst: Xcode öffnet das Projekt, links die Dateien.
3. Alte Version vorher sichern: den alten Ordner umbenennen, zum Beispiel in `ios-1.0`.

## 2. Einstellungen im Target FastFlow
Links in der Dateiliste das blaue Projekt **FastFlow** anklicken, dann unter **TARGETS** **FastFlow** wählen.
1. Reiter **Signing & Capabilities**: Haken bei „Automatically manage signing“, **Team** auf Katrin Barbaros. Bundle-ID: `de.liebhabereidesign.fastflow`. Du siehst: „Xcode Managed Profile“, keine roten Fehler.
2. Dasselbe Team beim Target **FastFlowWidgetExtension** setzen.
3. Unter Capabilities darf nur **App Groups** stehen, **kein iCloud** (in 1.0.1 entfernt). Falls iCloud noch da ist: Papierkorb-Symbol rechts.
4. Reiter **General**: Version **1.0.1**, Build **2** (beim Widget gleich). Bei jedem neuen Upload muss der Build höher sein als der letzte.

## 3. Bauen und auf dem iPhone testen
1. Oben als Ziel dein iPhone wählen (oder einen Simulator), **Product → Clean Build Folder**, dann **Cmd+B**. Du siehst: „Build Succeeded“.
2. **▶** drücken. Du siehst: die App startet. In der Einrichtung gibt es drei Haken, „Weiter“ ist erst nach allen dreien aktiv.

## 4. Preis und Anmeldefenster beim Test in Xcode (wichtig)
- Ohne StoreKit-Konfiguration fragt Xcode den echten Sandbox-Store: Preis in **Dollar** (8,99 $) und das Fenster „Bei Apple Account anmelden“. Das ist kein Fehler im Code.
- Zum Testen mit Euro-Preis: **Product → Scheme → Edit Scheme → Run → Options → StoreKit Configuration → `FastFlow.storekit`**. Du siehst: 9,99 €, kein Anmeldefenster. Das gilt nur für Läufe aus Xcode, nicht für das Archiv.
- Im Simulator klappt das. Auf einem iPhone am Kabel erschien das Abo bei uns nicht zuverlässig, Ursache offen. Die App direkt mit ▶ aus Xcode starten, nicht über das Symbol.
- Den echten Preis für Nutzer siehst du in TestFlight.

## 5. Archivieren und hochladen
1. Oben als Ziel **Any iOS Device (arm64)** wählen.
2. **Product → Archive**. Du siehst: den Organizer mit dem Archiv, Version 1.0.1 (2).
3. **Distribute App → App Store Connect → Distribute** (Voreinstellungen lassen). Du siehst: „Uploaded to Apple“ in der Liste der Archive.

## 6. App Store Connect
1. **TestFlight**: nach etwa 10 bis 30 Minuten steht der Build dort mit „Bereit zur Übermittlung“.
2. Version 1.0 muss veröffentlicht sein, damit neben „iOS-App“ ein **+** für eine neue Version erscheint.
3. **+ → 1.0.1**. Den Build **1.0.1 (2)** wählen. „Neuerungen“ aus `1.0.1/NEUERUNGEN-DE.md`, Anmerkungen (Englisch) aus `1.0.1/PRUEFER-ANMERKUNGEN-EN.md`, Veröffentlichung **manuell**. **Sichern**, dann „Zur Prüfung hinzufügen“.
4. Die Datenschutzseite ohne iCloud (`1.0.1/datenschutz-live-mit-template.html`) erst hochladen, wenn 1.0.1 live ist.

## 7. TestFlight auf dem iPhone
1. App Store Connect → TestFlight → **Interne Tests → +** → Gruppe anlegen (zum Beispiel „Intern“), dich als Tester:in hinzufügen, den Build **1.0.1 (2)** auswählen.
2. Auf dem iPhone die App **TestFlight** öffnen, mit derselben Apple-ID wie in App Store Connect angemeldet. Du siehst: FastenWelle mit **Installieren**. Einen Einladungscode brauchst du für interne Tests nicht.

## Typische Stolpersteine
- **Dollar-Preis oder Anmeldefenster:** StoreKit Configuration nicht gewählt (Abschnitt 4).
- **Neuer Projektordner:** Team und Scheme-Einstellungen sind nicht in der ZIP, du musst sie neu setzen (Abschnitt 2 und 4).
- **Kein „+“ für neue Version:** 1.0 ist noch nicht veröffentlicht.
- **Build fehlt in TestFlight:** noch in Verarbeitung, oder die Testgruppe hat den Build nicht.

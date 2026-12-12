# FastenWelle veröffentlichen, Schritt für Schritt (Stand 12.12.2026)

Diese Anleitung beginnt dort, wo du jetzt bist: Entwicklerkonto ist aktiv, Website ist online. Es geht um App Store Connect (appstoreconnect.apple.com) und Xcode.
Alle Texte zum Kopieren stehen in `STORE-TEXTE.md`. Wo die Bezeichnung in Apples Oberfläche leicht abweichen kann, steht „(kann anders heißen)".

**Feste Werte, die du immer wieder brauchst**

| Was | Wert |
|---|---|
| App-Name | `FastenWelle: Intervallfasten` |
| Bundle-ID | `de.liebhabereidesign.fastflow` (unsichtbar für Nutzer, bleibt so) |
| Abo-Produkt-ID | `de.fastflow.gezeiten.jahr` (unsichtbar, bleibt so) |
| Datenschutz-URL | `https://www.liebhaberei-design.de/fastenwelle/datenschutz.html` |
| Support-URL | `https://www.liebhaberei-design.de/fastenwelle/support.html` |
| Kontakt | `kontakt@liebhaberei-design.de` |
| Preis | Kostenlos, Abo 9,99 € pro Jahr, 7 Tage gratis |

---

## Phase 0: Vorher prüfen (10 Minuten)

- [ ] Die drei Website-Adressen (Datenschutz, Support, Impressum) öffnen im Browser. Bei „FastFlow" auf der Seite: **nicht** einreichen, erst die Seiten tauschen.
- [ ] Auf `datenschutz.html` steht „Alles zurücksetzen". Dann ist es die neue Fassung.
- [ ] In Xcode bei **beiden** Zielen (FastFlow und FastFlowWidgetExtension) ist das Team gesetzt, und es steht **kein roter Fehler**.
- [ ] Bei Ziel FastFlow unter **Signing & Capabilities** sind vorhanden: **App Groups**, **iCloud** (nur „Key-value storage") und **In-App Purchase**. Fehlt etwas: oben links **+ Capability**, das Wort eintippen, doppelklicken.

---

## Phase 1: Bundle-ID bei Apple registrieren

Die App-Kennung muss bei Apple existieren, bevor du sie in App Store Connect auswählen kannst. Bei automatischem Signing macht Xcode das, sobald es mit dem bezahlten Team einmal erfolgreich baut.

1. In Xcode Gerät **iPhone von Noel** wählen, **▶** drücken. Es darf kein roter Fehler kommen. (Dabei legt Xcode die App-ID und die App Group bei Apple an.)
2. Prüfen auf **developer.apple.com/account** → **Zertifikate, IDs und Profile** (Certificates, Identifiers & Profiles) → **Identifiers**: Dort steht jetzt `de.liebhabereidesign.fastflow` und `de.liebhabereidesign.fastflow.Widget` (kann anders heißen).
3. Klicke auf die App-ID `de.liebhabereidesign.fastflow` und prüfe, dass **App Groups**, **iCloud** und **In-App Purchase** angehakt sind. Wenn etwas fehlt, anhaken und **Save**.

**Wenn die ID nicht erscheint:** In Xcode beim Ziel FastFlow unter Signing das Team kurz auf „None" und wieder auf dein Team stellen und nochmal ▶. Oder in Identifiers auf **+** klicken → **App IDs** → **App** → Beschreibung `FastenWelle`, Bundle-ID **Explicit** `de.liebhabereidesign.fastflow`, die drei Fähigkeiten ankreuzen → **Register**.

---

## Phase 2: App in App Store Connect anlegen

1. **appstoreconnect.apple.com** → **Meine Apps** → **+** → **Neue App**.
2. Ausfüllen:
   - **Plattformen:** iOS
   - **Name:** `FastenWelle: Intervallfasten` (Meldet Apple „bereits in Verwendung", dann den Untertitel nutzen und den Namen auf `FastenWelle` kürzen.)
   - **Primärsprache:** Deutsch
   - **Bundle-ID:** `FastenWelle` bzw. `de.liebhabereidesign.fastflow` aus der Liste wählen
   - **SKU:** `fastenwelle-001` (nur für dich, beliebig)
   - **Benutzerzugriff:** Voller Zugriff
3. **Erstellen.**

**Danach öffnet sich die App-Seite.** Links stehen Menüpunkte: App-Informationen, Preise und Verfügbarkeit, App-Datenschutz, Monetarisierung (Abonnements), Version 1.0.

---

## Phase 3: App-Informationen (linke Leiste)

**App-Informationen**
- **Untertitel:** `Fasten im Takt der Gezeiten`
- **Kategorie primär:** Gesundheit & Fitness, **sekundär:** Lifestyle
- **Inhaltsrechte:** „Enthält keine Inhalte von Dritten" (ehrlich: die Schriften sind Open Source (OFL), die Grafiken sind eigen). Falls Apple fragt: Nein.
- **Altersfreigabe:** Fragebogen ehrlich ausfüllen. Es gibt keine Gewalt, keine Glücksspiele. Wichtig sind die Fragen zu **Gesundheits- und Wellnessthemen**: Ja. Ergebnis ist meist 4+ oder 12+. Die App-Texte schreiben „ab 18 Jahren": das ist ein Hinweis in der App, die Freigabe bei Apple kann niedriger sein [wahrscheinlich], wenn Apple die höhere Stufe nicht anbietet.
- **Datenschutz-URL:** siehe Tabelle oben.

**Preise und Verfügbarkeit**
- **Preis der App:** Kostenlos (0 €).
- **Verfügbarkeit:** Alle Länder oder nur Deutschland, Österreich, Schweiz. Für den Anfang empfehle ich **Deutschland, Österreich, Schweiz**, weil die App deutsch ist [geraten].

**App-Datenschutz**
1. **Datenschutzerklärung-URL:** siehe Tabelle.
2. **Datenerhebung:** „Daten werden nicht erhoben" (Data Not Collected) wählen. Das stimmt, weil nichts an uns geht [wahrscheinlich ok]. Hinweis: Apples Abo-Zahlung läuft bei Apple, nicht bei dir.
3. **Veröffentlichen** (Publish) klicken.

---

## Phase 4: Abo anlegen

**Monetarisierung → Abonnements** (kann anders heißen).

1. **Abonnementgruppe erstellen:** Referenzname `FastenWelle`. Danach ein **Anzeigename der Gruppe** (Deutsch): `FastenWelle`.
2. In der Gruppe **Abonnement erstellen:**
   - **Referenzname:** `FastenWelle Jahresabo`
   - **Produkt-ID:** `de.fastflow.gezeiten.jahr` (genau so, auch wenn es unlogisch aussieht)
3. **Abonnementdauer:** 1 Jahr.
4. **Preis:** Deutschland 9,99 €, den Rest rechnet Apple um (Prüfe die Liste, ob die Preise für deine Länder passen).
5. **Einführungsangebote** (Introductory Offers) → **+** → Typ **Kostenlos**, Dauer **1 Woche**, Land: alle, Zielgruppe: **Neue Abonnenten**.
6. **Lokalisierung (Deutsch):** Anzeigename `FastenWelle Jahresabo`, Beschreibung `Alle Funktionen von FastenWelle, ein Jahr lang`.
7. **Prüfinformationen (Review Information):** Ein **Screenshot der Bezahlschranke** hochladen (iPhone-Bildschirmfoto, siehe Phase 5) und die Anmerkung: `Bezahlschranke nach der Einrichtung`.
8. Status prüfen: Er muss **„Bereit zur Einreichung"** heißen (nicht „Metadaten fehlen"). Fehlt etwas, steht es als Warnung dabei.

---

## Phase 5: Screenshots machen

Pflicht ist die größte iPhone-Größe. Aktuell ist das **6,9 Zoll** (Auflösung **1320 × 2868** oder **1290 × 2796**) [geraten, in App Store Connect steht die verlangte Größe direkt über dem Upload-Feld]. Mindestens 1, empfohlen 5–6.

**So geht es am einfachsten (Simulator):**
1. In Xcode oben als Gerät **iPhone 16 Pro Max** (oder das größte, das du findest) wählen, **▶**.
2. Im Simulator Abo kaufen (mit der Testpreisliste), die App einrichten, Beispieldaten **von Hand** eingeben (die App hat absichtlich keine Beispieldaten).
3. Pro Bildschirm: **Cmd + S** im Simulator. Die Datei landet auf dem Schreibtisch.
4. Bilder: **Heute**, **Plan**, **Analyse**, **Gewicht**, **Profil**, **Bezahlschranke** (für das Abo).

---

## Phase 6: Seite „Version 1.0" ausfüllen

Links **iOS-App → 1.0 Vorbereitung auf die Einreichung**.

- **Screenshots** hochladen (Phase 5).
- **Werbetext, Beschreibung, Schlüsselwörter:** aus `STORE-TEXTE.md` kopieren.
- **Support-URL:** siehe Tabelle. **Marketing-URL:** leer lassen.
- **Version:** 1.0.
- **Copyright:** `2026 Katrin Barbaros` (der Name aus dem Impressum und dem Konto).
- **App-Prüfung → Anmeldeinformationen:** „Anmeldung erforderlich" **ausschalten** (die App hat keine).
- **Kontakt:** Name, Telefon, E-Mail (für Rückfragen von Apple).
- **Notizen:** Text aus `STORE-TEXTE.md` („Hinweise für die Prüfung"). Zusätzlich: `Zum Testen des Abos: Sandbox-Konto. Die App funktioniert nach Start der Testphase vollständig.`
- **Version freigeben:** „Manuell veröffentlichen" wählen, dann bestimmst du den Zeitpunkt nach der Genehmigung.

**Das Abo an die Version hängen:** Weiter unten gibt es **In-App-Käufe und Abonnements** (kann anders heißen). Beim ersten Einreichen wählst du dort `FastenWelle Jahresabo` aus. Fehlt der Bereich, erscheint er erst, wenn der Build hochgeladen ist.

---

## Phase 7: App hochladen (Xcode)

1. In Xcode links das Projekt **FastFlow** anklicken, Ziel **FastFlow** → Reiter **General**: **Version 1.0**, **Build 1**. (Bei jedem neuen Hochladen erhöhst du **Build** um 1: 2, 3, …)
2. Bei **Minimum Deployments** steht iOS 17.0. Lass es.
3. Oben als Gerät **Any iOS Device (arm64)** wählen (nicht dein iPhone, nicht den Simulator).
4. Menü **Product → Archive.** Dauert einige Minuten. Dann öffnet sich das Fenster **Organizer**.
5. Archiv markieren → **Distribute App** → **App Store Connect** → **Distribute** (Upload).
6. Bei den Fragen die Voreinstellungen lassen („Automatically manage signing"). Am Ende steht „Upload successful".
7. In App Store Connect nach 10–30 Minuten unter **TestFlight** den Build ansehen. Steht „Verarbeitung" (Processing), warten.
8. Frage **Exportvorschriften** (Verschlüsselung): **Nein** wählen bzw. „Standardverschlüsselung ausgenommen". Die App hat dazu schon den Schalter `ITSAppUsesNonExemptEncryption = NO`.

**Probleme beim Archive:** Rote Fehler zu „Signing" oder „Profile": Team prüfen (beide Ziele). Fehler zu „App Group" oder „iCloud": Capability auf developer.apple.com in der App-ID (Phase 1) kontrollieren und in Xcode bei Signing & Capabilities auf **Try Again** klicken.

---

## Phase 8: Testen mit TestFlight

1. In App Store Connect → **TestFlight** → **Interne Tests** → **+** → Gruppe `Intern` → dich als Tester hinzufügen (mit deiner Apple-ID E-Mail).
2. Auf dem iPhone die App **TestFlight** aus dem App Store laden, dort `FastenWelle` installieren.
3. **Checkliste (alles auf dem echten iPhone):**
   - [ ] App startet, Einrichtung klappt, 18+ und Gesundheitshinweis erscheinen.
   - [ ] Bezahlschranke zeigt den **echten Preis** (9,99 €) und „7 Tage gratis starten".
   - [ ] Kauf im Sandbox-Modus klappt, danach öffnet sich die App. (TestFlight-Käufe sind kostenlos.)
   - [ ] „Käufe wiederherstellen" funktioniert.
   - [ ] Mitteilungen kommen (zum Beispiel Erinnerung vor Ende des Essensfensters).
   - [ ] Widgets lassen sich hinzufügen (Homescreen lange drücken → **+** → FastenWelle) und zeigen Daten.
   - [ ] Zurücksetzen mit zwei Bestätigungen löscht alles.
   - [ ] Ohne Internet läuft die App weiter.

Findest du Fehler: Screenshot oder Beschreibung an mich, ich korrigiere, du erhöhst die Build-Nummer und lädst neu hoch.

---

## Phase 9: Zur Prüfung einreichen

1. Auf der Seite **Version 1.0** weiter unten bei **Build** auf **+** klicken und den hochgeladenen Build wählen.
2. Alle Pflichtfelder müssen ausgefüllt sein (rote Hinweise beachten).
3. **Zur Prüfung hinzufügen** (Add for Review) → **An App-Prüfung senden** (Submit).
4. Status: **Bereit zur Einreichung** → **Wartet auf Prüfung** → **In Prüfung** → **Bereit zum Verkauf** oder **Abgelehnt**. Es dauert meist 1–2 Tage [wahrscheinlich].
5. Bei „Abgelehnt": Im Prüfungsbericht (Resolution Center) stehen die genauen Gründe. Den Text an mich schicken, ich formuliere die Antwort oder korrigiere die App.

---

## Phase 10: Nach der Genehmigung

- [ ] **Veröffentlichen:** In App Store Connect auf „Diese Version veröffentlichen" klicken (weil „manuell" gewählt).
- [ ] Den **Store-Link** der App kopieren (`https://apps.apple.com/de/app/…`) und auf deiner Website unter „Apps" und in `/fastenwelle/index.html` eintragen (statt „Bald im App Store").
- [ ] Den alten Website-Ordner `/fastflow/` löschen, wenn alle neuen Adressen laufen.
- [ ] Nach einer Woche reinschauen: Bewertungen, Abstürze (Xcode → Organizer → Crashes).

---

## Häufige Ablehnungsgründe und Antworten (Apple-Richtlinien, Nummern können abweichen)

| Grund | Was du tun kannst |
|---|---|
| **Minimale Funktionalität (4.2)** (Web-App im Rahmen) | Antworte, dass die App Homescreen-Widgets, lokale Mitteilungen, Haptik, StoreKit-Abo und eine native Speicherung nutzt und offline funktioniert. |
| **Gesundheitsaussagen (1.4 / 5.1.3)** | Die App ersetzt keine ärztliche Beratung, die Phasenbeschreibungen sind vorsichtig formuliert und mit Belegstufe. Auf Nachfrage genaue Stellen nennen. |
| **Abo-Angaben (3.1.2)** | Die Bezahlschranke enthält Preis, Laufzeit, automatische Verlängerung, Kündigungshinweis, „Käufe wiederherstellen", Links zu Nutzungsbedingungen und Datenschutz. |
| **Datenschutz-Link kaputt (5.1.1)** | Website-Adressen prüfen (Phase 0). |
| **App stürzt ab / lädt nicht** | Bei Fehlern den Bericht schicken. |
| **Name zu ähnlich (4.1 / 5.2)** | Anderen Namen wählen, Untertitel anpassen. |

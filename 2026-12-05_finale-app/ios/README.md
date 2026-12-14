# FastenWelle – Xcode-Projekt (die internen Xcode-Namen heißen noch „FastFlow“, die App heißt FastenWelle) mit Homescreen-Widgets

iPhone-App im Gezeiten-Design (Flo, animiertes Meer, Körperphasen, Perlen, tägliche Anpassungen)
mit echten iOS-Mitteilungen, Haptik und **sieben Homescreen-Widgets**.

> Das Projekt wurde ohne Mac erstellt und ist **noch nie in Xcode gebaut worden**. Fehler beim ersten
> Build sind möglich. Schick die Fehlermeldung (Text oder Screenshot), dann wird sie behoben.

## Zwei Projektdateien

| Datei | Inhalt | Wann nehmen |
|---|---|---|
| `FastFlow.xcodeproj` | App **und** Widgets | Standard |
| `FastFlow-OhneWidgets.xcodeproj` | nur die App | Falls das Widget-Projekt nicht baut. Die App läuft dann trotzdem. |

Beide nutzen dieselben Dateien im Ordner `FastFlow`.

## Was du brauchst

- Mac mit **Xcode 16 oder neuer**
- iPhone mit **iOS 17 oder neuer** oder den Simulator
- Apple-ID. Die kostenlose reicht zum Testen auf dem eigenen iPhone (App läuft dann 7 Tage, danach erneut ▶).

## Starten

1. `FastFlow.xcodeproj` öffnen.
2. Links das blaue Projekt **FastFlow** anklicken.
3. Unter **TARGETS** nacheinander `FastFlow` und `FastFlowWidgetExtension` wählen, jeweils im Reiter
   **Signing & Capabilities** bei **Team** deine Apple-ID einstellen. Es muss bei beiden dasselbe Team sein.
4. Oben als Schema **FastFlow** (nicht die Extension) und dein iPhone oder einen Simulator wählen, dann **▶**.
5. App einmal öffnen und einrichten. Erst danach haben die Widgets Daten.

### Falls Xcode meldet, dass die Bundle-ID vergeben ist

Die ID wird an **einer** Stelle geändert, damit App, Widgets und gemeinsamer Speicher zusammenpassen:

1. Blaues Projekt **FastFlow** anklicken, dann unter **PROJECT** (nicht Targets) `FastFlow` wählen.
2. Reiter **Build Settings**, im Suchfeld `APP_BUNDLE_ID` eingeben.
3. Wert ändern, z. B. `de.deinname.fastenwelle`.

Bitte **nicht** das Feld „Bundle Identifier“ in Signing & Capabilities direkt ändern.

### Falls die Widgets nur „FastenWelle öffnen“ zeigen

Dann fehlt der gemeinsame Speicher (App Group):

1. Target `FastFlow` → **Signing & Capabilities** → Abschnitt **App Groups**. Dort muss
   `group.<deine Bundle-ID>` angehakt sein. Fehlt der Eintrag: **+** klicken und genau diesen Namen anlegen.
2. Dasselbe beim Target `FastFlowWidgetExtension`.
3. App vom iPhone löschen, neu starten (▶), App öffnen.

## Deine Daten und App-Updates

Alles, was du in FastenWelle einträgst (Profil, Plan, Fastenphasen, Gewicht, Einstellungen), liegt in einer Datei auf dem iPhone, außerhalb der App.

- **Bei App-Updates bleibt sie unverändert erhalten.** Ein Update tauscht nur die Oberfläche aus.
- Die Datei wird atomar geschrieben (erst temporär, dann ersetzt) und nur, wenn der Inhalt gültig ist. Ein kaputter Stand ersetzt nie einen guten.
- Das Datenformat hat eine Versionsnummer (aktuell 3). Ältere Dateien liest die App weiter, Zusatzfelder einer neueren Version bleiben erhalten.
- **Zurücksetzen:** Im Profil gibt es „Alles zurücksetzen“. Es braucht zwei Bestätigungen (Schritt 1 von 2 mit Liste, Schritt 2 von 2 als „Letzte Warnung“: Historie ist weg und nicht wiederherstellbar). Das Abbrechen ist die Hauptaktion. Das Zurücksetzen löscht den Stand auf dem Gerät, in iCloud und auf den anderen Geräten. Das Abo bleibt bestehen.

**Zwei Regeln, damit nichts verloren geht:**
- **Bundle-ID nie ändern**, sobald jemand die App benutzt: `APP_BUNDLE_ID` (Build Settings). Für iOS wäre es sonst eine andere App.
- **Neue Version einfach über die alte installieren.** Die App nicht vorher löschen.

## iCloud-Abgleich (neues iPhone, mehrere Geräte)

Die App legt eine komprimierte Kopie des Zustands im iCloud-Schlüssel-Wert-Speicher ab (`Config/FastFlow.entitlements`, Schlüssel
`com.apple.developer.ubiquity-kvstore-identifier`). Alle Geräte mit derselben Apple-ID gleichen sich ab. Die Stände werden **zusammengeführt**,
nie blind überschrieben (neuerer Eintrag gewinnt, Einträge von beiden Geräten bleiben). Auf einem neuen Gerät oder nach Löschen und
neu Installieren holt die App den Stand beim Start aus iCloud. Das Profil zeigt in der Karte „Sicherung“, ob iCloud aktiv ist.

**Voraussetzungen und Grenzen:**
- Braucht das **bezahlte Apple-Entwicklerkonto**. In Xcode beim Ziel FastFlow unter Signing & Capabilities „iCloud“ prüfen: **Key-value storage** muss angehakt sein.
- **Vor dem Konto im Simulator testen:** Fehlt dir das Team, melde Xcode bei „Signing“ kein Team, und falls es dennoch wegen iCloud meckert, setze unter Build Settings
  `CODE_SIGN_ENTITLEMENTS` vorübergehend auf `Config/FastFlow-OhneICloud.entitlements`. Zurücksetzen auf `Config/FastFlow.entitlements`, bevor du für den App Store baust.
- Ist iCloud aus oder der Nutzer nicht angemeldet, arbeitet die App mit der lokalen Datei weiter (Profil zeigt den Hinweis).
- Der iCloud-Speicher fasst höchstens 1 MB. Die App komprimiert und lehnt ab 800 KB ab. Fünf Jahre täglicher Einträge ergeben nach Messung mit Testdaten rund 55 KB (gzip, LZFSE ist ähnlich) [wahrscheinlich].
- Der Zustand liegt in der iCloud des Nutzers. Löscht er die App, bleibt der iCloud-Stand und kommt bei der Neuinstallation zurück. Wer von vorn beginnen will, nutzt „Alles zurücksetzen“ im Profil. Löscht er nur die App, bleibt der iCloud-Stand.
- iPad: Die App ist für das iPhone gebaut (`TARGETED_DEVICE_FAMILY = 1`). Auf dem iPad läuft sie als iPhone-App im kleinen Fenster. Eine eigene iPad-Oberfläche gibt es noch nicht.
- Der Abgleich wurde mit nachgebildeter iCloud getestet (`tests/cloudtest.js`), nie mit echten Geräten.

## Widgets auf den Homescreen legen

1. Auf dem Homescreen eine freie Stelle gedrückt halten.
2. Oben links **Bearbeiten** → **Widget hinzufügen** (ältere iOS-Version: das **+**).
3. Nach **FastenWelle** suchen, Widget und Größe wählen, **Widget hinzufügen**.

| Widget | Größen | Zeigt |
|---|---|---|
| Gezeiten | klein, mittel, Sperrbildschirm (rund, rechteckig, Zeile) | Fasten oder Essen, Live-Countdown, Fortschrittsring |
| Körper | klein, mittel | Aktuelle Körperphase mit laufender Fastenzeit |
| Dein Mond | klein | Mond, der sich mit der Fastenzeit füllt |
| Wochenbilanz | klein, mittel | Mehr oder weniger gefastet als geplant |
| Perlen & Rang | klein, mittel | Perlen, Rang, Fortschritt, nächstes Abzeichen |
| Wasser | klein | Gläser zählen, **Knopf direkt im Widget** |
| Fahrplan | mittel | Die nächsten drei Essensfenster |

Sperrbildschirm: Sperrbildschirm gedrückt halten → **Anpassen** → Sperrbildschirm → Widget-Bereich antippen → FastenWelle.

### So bleiben die Widgets aktuell

- Die App übergibt den Widgets die Essensfenster der nächsten 16 Tage. Fasten/Essen, Countdown, Mond und
  Körperphase stimmen deshalb auch, wenn du die App tagelang nicht öffnest.
- Perlen, Serie und Wochenbilanz ändern sich erst, wenn du FastenWelle öffnest (dort werden Fastenphasen eingetragen).
- Tippst du im Wasser-Widget auf „+ 1 Glas“, übernimmt die App den Stand beim nächsten Öffnen.
- Nach mehr als 16 Tagen ohne App-Start zeigen die Widgets „FastenWelle öffnen“.

## Abo: 7 Tage gratis, danach 9,99 € im Jahr

Nach der Einrichtung sieht man eine Bezahlschranke („7 Tage gratis starten“). Ohne Abo und ohne Gratis-Woche
kommt man nicht in die App. Apple verwaltet Testzeit, Zahlung und Verlängerung (StoreKit 2, `FastFlow/Subscription.swift`).
Die App fragt nur den Status ab und speichert dazu nichts in deiner Datendatei, deine Daten bleiben also immer erhalten,
auch wenn das Abo ausläuft. Nach dem Ablauf kommt die Schranke zurück, bis man wieder abonniert.
„Käufe wiederherstellen“ und „Abo verwalten“ (Profil) sind eingebaut, Apple verlangt beides.

**Testen in Xcode (ohne echtes Geld, ohne App-Store-Eintrag):**
1. Product › Scheme › Edit Scheme › Run › Options › StoreKit Configuration › `FastFlow.storekit` wählen
   (liegt in `Config/`; fehlt sie in der Liste: „Other…“ und die Datei aus `ios/Config` wählen).
2. App starten, einrichten, auf „7 Tage gratis starten“ tippen. Der Kauf wird simuliert.
3. Debug › StoreKit › Manage Transactions: dort Abo ablaufen lassen oder die Zeit beschleunigen, um die Schranke nach der Gratis-Woche zu sehen.

**Für den echten Verkauf (alles in App Store Connect, braucht das bezahlte Developer-Konto):**
- Verträge, Steuern und Bankverbindung ausfüllen („Paid Apps“-Vertrag).
- Abo-Gruppe anlegen, darin ein Abo mit der **Produkt-ID `de.fastflow.gezeiten.jahr`** (steht in `Subscription.swift`),
  Dauer 1 Jahr, Preis 9,99 €, Einführungsangebot „Gratis“ für 1 Woche.
- Datenschutzerklärung online stellen und ihren Link in `webapp.html` bei `SUB_PRIVACY_URL` eintragen (in
  `Web/webapp.html` und in der Datei darüber). Apple verlangt den Link in der App und im Store-Eintrag.
- Datenschutzangaben in App Store Connect: „Datenerfassung“ = keine Daten erfasst. Die Dateien `PrivacyInfo.xcprivacy` (App und Widget) sind schon dabei und melden den App-Group-Speicher (Grund 1C8F.1).
- Der Preis in der App kommt von Apple und passt sich an, was du in App Store Connect einstellst.

## Aufbau

| Pfad | Zweck |
|---|---|
| `FastFlow/FastFlowApp.swift` | App-Start |
| `FastFlow/WebAppView.swift` | Zeigt die mitgelieferte Oberfläche (offline) |
| `FastFlow/NativeBridge.swift` | Mitteilungen, Haptik, Datei-Speicher, iCloud-Abgleich, Datenübergabe an die Widgets |
| `FastFlow/Subscription.swift` | Jahresabo mit 7 Gratis-Tagen (StoreKit 2) |
| `FastFlow/Web/webapp.html` | Die komplette App-Oberfläche |
| `FastFlowWidget/WidgetData.swift` | Daten lesen, Zustand je Zeitpunkt, Timeline |
| `FastFlowWidget/TideTheme.swift` | Aussehen: Nachtmeer, Mond, Ring, Perle |
| `FastFlowWidget/FastFlowWidgets.swift` | Die sieben Widgets und der Wasser-Knopf |
| `Config/` | Berechtigungen (App Group), Info.plist der Widget-Erweiterung, `FastFlow.storekit` zum Testen des Abos |

Neue Dateien in `FastFlow` oder `FastFlowWidget` übernimmt Xcode automatisch.

## Bekannte Grenzen

- **Abo nie auf einem echten Gerät geprüft:** Der Swift-Code ist nicht kompiliert, getestet ist nur die Oberfläche mit nachgebildeter Store-Antwort. Das Konfigurationsfile `FastFlow.storekit` ist von Hand geschrieben und kann in Xcode eine Korrektur brauchen.
- **Kein Apple Health:** Gewicht wird von Hand eingetragen.
- **App Store:** Apple lehnt Apps ab, die nur eine Webseite zeigen (Richtlinie 4.2). Diese App bringt ihre
  Oberfläche offline mit und hat native Mitteilungen, Haptik und Widgets. Das spricht für eine Zulassung,
  garantiert ist sie nicht. Für eine Einreichung kommen hinzu: Apple Developer Program (99 € pro Jahr),
  Datenschutzerklärung, App-Datenschutzangaben, Altersfreigabe 18+ und Screenshots.

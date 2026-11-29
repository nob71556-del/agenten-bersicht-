# FastFlow – Xcode-Projekt mit Homescreen-Widgets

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
3. Wert ändern, z. B. `de.deinname.fastflow`.

Bitte **nicht** das Feld „Bundle Identifier“ in Signing & Capabilities direkt ändern.

### Falls die Widgets nur „FastFlow öffnen“ zeigen

Dann fehlt der gemeinsame Speicher (App Group):

1. Target `FastFlow` → **Signing & Capabilities** → Abschnitt **App Groups**. Dort muss
   `group.<deine Bundle-ID>` angehakt sein. Fehlt der Eintrag: **+** klicken und genau diesen Namen anlegen.
2. Dasselbe beim Target `FastFlowWidgetExtension`.
3. App vom iPhone löschen, neu starten (▶), App öffnen.

## Deine Daten: Sicherung, iCloud und App-Updates

Alles, was du in FastFlow einträgst (Profil, Plan, Fastenphasen, Gewicht, Einstellungen), liegt auf drei Ebenen geschützt:

| Ebene | Was sie tut | Braucht |
|---|---|---|
| **1. Datei auf dem iPhone** | Der Stand liegt in einer Datei außerhalb der App. **Bei App-Updates bleibt sie unverändert.** Vor jedem Überschreiben bewahrt die App den letzten guten Stand als Kopie auf (höchstens stündlich eine, dazu eine ältere pro Tag). Ist die Hauptdatei beschädigt, nimmt die App die Kopie. | nichts |
| **2. iCloud-Backup des iPhones** | Die Datei gehört zum automatischen iPhone-Backup. Auf einem **neuen iPhone** kommt alles bei der Einrichtung mit zurück. | In den iPhone-Einstellungen: *[dein Name] › iCloud › iCloud-Backup* **an** |
| **3. iCloud-Abgleich** | Eine zweite, komprimierte Kopie in iCloud. Sie gleicht sich mit allen Geräten derselben Apple-ID ab und stellt auf einem neuen iPhone den Stand nach dem ersten Start wieder her, **auch ohne Geräte-Backup**. | **Bezahltes Apple-Entwicklerkonto** (siehe unten) |

Ebene 1 und 2 funktionieren mit jeder Apple-ID, auch der kostenlosen. Ebene 3 ist zusätzlich.

### iCloud-Abgleich einschalten (nur mit bezahltem Entwicklerkonto, 99 € im Jahr)

Apple erlaubt die iCloud-Berechtigung nur mit bezahltem Konto. Mit der kostenlosen Apple-ID würde das Projekt sonst gar nicht bauen. Darum ist sie standardmäßig **aus**.

1. In Xcode das Projekt **FastFlow** anklicken, Target **FastFlow**, Reiter **Build Settings**.
2. Im Suchfeld `CODE_SIGN_ENTITLEMENTS` eingeben.
3. Den Wert von `Config/FastFlow.entitlements` auf `Config/FastFlow-iCloud.entitlements` ändern.
4. Team wählen (bezahltes Konto), bauen. Xcode legt die iCloud-Berechtigung beim Signieren selbst an.
5. In der App unter **Profil › Sicherung** steht dann „iCloud-Abgleich: Aktiv“.

### So geht kein Stand beim Aktualisieren verloren

- **Bundle-ID nie ändern**, sobald Nutzer die App haben: `APP_BUNDLE_ID` (Build Settings). Eine andere ID ist für iOS eine andere App, die Daten wären dann weg.
- **Neue Version einfach über die alte installieren** (in Xcode ▶, später über TestFlight oder den App Store). Die App **nicht vorher löschen**: Beim Löschen verschwindet die lokale Datei (Ebene 1). Ebene 2 und 3 holen den Stand dann zurück.
- Das Datenformat hat eine Versionsnummer (aktuell 3). Ältere Dateien liest die App weiter und wandelt sie beim Speichern um. Von einer **neueren** App-Version geschriebene Zusatzfelder bleiben erhalten und werden nicht gelöscht.
- Die Web-Oberfläche liegt in der App (`FastFlow/Web/webapp.html`), die Daten außerhalb. Ein Update tauscht nur die Oberfläche aus.

### Wie der Abgleich arbeitet

- Es wird **zusammengeführt**, nie blind überschrieben: Phasen und Gewichte beider Geräte bleiben, bei Einstellungen gewinnt die neuere Änderung. Bewusst Gelöschtes kommt nicht zurück.
- **„Alles zurücksetzen“** (Profil) gilt auch für iCloud und die anderen Geräte.
- **Neues iPhone ohne Geräte-Backup:** App öffnen und kurz warten. Die App sucht in iCloud und stellt Profil, Plan und Verlauf automatisch wieder her, ohne dass du die Einrichtung durchlaufen musst. Hast du auf dem neuen iPhone schon eingerichtet, bevor die Sicherung ankam, fragt die App vor dem Wiederherstellen nach.
- **Mitteilungen** sind gerätespezifisch und müssen auf dem neuen iPhone einmal wieder eingeschaltet werden.
- Größe: Selbst nach Jahren bleibt der Stand weit unter dem iCloud-Limit (1 MB).

## Widgets auf den Homescreen legen

1. Auf dem Homescreen eine freie Stelle gedrückt halten.
2. Oben links **Bearbeiten** → **Widget hinzufügen** (ältere iOS-Version: das **+**).
3. Nach **FastFlow** suchen, Widget und Größe wählen, **Widget hinzufügen**.

| Widget | Größen | Zeigt |
|---|---|---|
| Gezeiten | klein, mittel, Sperrbildschirm (rund, rechteckig, Zeile) | Fasten oder Essen, Live-Countdown, Fortschrittsring |
| Körper | klein, mittel | Aktuelle Körperphase mit laufender Fastenzeit |
| Dein Mond | klein | Mond, der sich mit der Fastenzeit füllt |
| Wochenbilanz | klein, mittel | Mehr oder weniger gefastet als geplant |
| Perlen & Rang | klein, mittel | Perlen, Rang, Fortschritt, nächstes Abzeichen |
| Wasser | klein | Gläser zählen, **Knopf direkt im Widget** |
| Fahrplan | mittel | Die nächsten drei Essensfenster |

Sperrbildschirm: Sperrbildschirm gedrückt halten → **Anpassen** → Sperrbildschirm → Widget-Bereich antippen → FastFlow.

### So bleiben die Widgets aktuell

- Die App übergibt den Widgets die Essensfenster der nächsten 16 Tage. Fasten/Essen, Countdown, Mond und
  Körperphase stimmen deshalb auch, wenn du die App tagelang nicht öffnest.
- Perlen, Serie und Wochenbilanz ändern sich erst, wenn du FastFlow öffnest (dort werden Fastenphasen eingetragen).
- Tippst du im Wasser-Widget auf „+ 1 Glas“, übernimmt die App den Stand beim nächsten Öffnen.
- Nach mehr als 16 Tagen ohne App-Start zeigen die Widgets „FastFlow öffnen“.

## Aufbau

| Pfad | Zweck |
|---|---|
| `FastFlow/FastFlowApp.swift` | App-Start |
| `FastFlow/WebAppView.swift` | Zeigt die mitgelieferte Oberfläche (offline) |
| `FastFlow/NativeBridge.swift` | Mitteilungen, Haptik, Datei-Speicher mit Sicherungskopien, iCloud-Abgleich, Datenübergabe an die Widgets |
| `FastFlow/Web/webapp.html` | Die komplette App-Oberfläche |
| `FastFlowWidget/WidgetData.swift` | Daten lesen, Zustand je Zeitpunkt, Timeline |
| `FastFlowWidget/TideTheme.swift` | Aussehen: Nachtmeer, Mond, Ring, Perle |
| `FastFlowWidget/FastFlowWidgets.swift` | Die sieben Widgets und der Wasser-Knopf |
| `Config/` | Berechtigungen (App Group; `FastFlow-iCloud.entitlements` zusätzlich mit iCloud-Abgleich) und Info.plist der Widget-Erweiterung |

Neue Dateien in `FastFlow` oder `FastFlowWidget` übernimmt Xcode automatisch.

## Bekannte Grenzen

- **Kein Apple Health:** Gewicht wird von Hand eingetragen.
- **App Store:** Apple lehnt Apps ab, die nur eine Webseite zeigen (Richtlinie 4.2). Diese App bringt ihre
  Oberfläche offline mit und hat native Mitteilungen, Haptik und Widgets. Das spricht für eine Zulassung,
  garantiert ist sie nicht. Für eine Einreichung kommen hinzu: Apple Developer Program (99 € pro Jahr),
  Datenschutzerklärung, App-Datenschutzangaben, Altersfreigabe 18+ und Screenshots.

# FastFlow – Xcode-Projekt

iPhone-App mit dem Gezeiten-Design (Flo, animiertes Meer, Körperphasen, Perlen und Abzeichen),
dazu echte iOS-Mitteilungen, Haptik (Vibration bei Tipp und Erfolg) und dauerhaftes Speichern auf dem iPhone.

> Das Projekt wurde ohne Mac erstellt und ist **noch nie in Xcode gebaut worden**. Kleine Fehler beim
> ersten Build sind möglich. Schick die Fehlermeldung, dann wird sie behoben.

## Was du brauchst

- Einen Mac mit **Xcode 16 oder neuer** (kostenlos im Mac App Store)
- Ein iPhone mit **iOS 17 oder neuer** und ein USB-Kabel, oder den iPhone-Simulator in Xcode
- Eine Apple-ID. Zum Testen auf dem eigenen iPhone reicht die kostenlose. Für den App Store brauchst du
  das Apple Developer Program (99 € pro Jahr).

## In 5 Minuten starten

1. Den Ordner `ios` auf den Mac kopieren und `FastFlow.xcodeproj` doppelklicken.
2. Links auf **FastFlow** (blaues Symbol) klicken, dann Target **FastFlow** und den Reiter **Signing & Capabilities** öffnen.
3. Bei **Team** deine Apple-ID wählen (*Add an Account…*, falls noch keine eingetragen ist).
4. Meldet Xcode, dass die Bundle-ID schon vergeben ist: **Bundle Identifier** ändern, z. B. auf
   `com.deinname.fastflow`.
5. Oben dein iPhone oder einen Simulator auswählen und **▶ Run** (⌘R) drücken.

Auf dem iPhone beim ersten Mal: *Einstellungen › Allgemein › VPN & Geräteverwaltung* öffnen und
deinem Entwicklerzertifikat vertrauen. Mit der kostenlosen Apple-ID läuft die App 7 Tage, danach
in Xcode erneut auf ▶ drücken.

## Aufbau

| Datei | Zweck |
|---|---|
| `FastFlow/FastFlowApp.swift` | App-Start, Mitteilungen auch im Vordergrund anzeigen |
| `FastFlow/WebAppView.swift` | Zeigt die mitgelieferte Oberfläche (offline) im WebView |
| `FastFlow/NativeBridge.swift` | Brücke: Mitteilungen planen, Haptik, Speichern als Datei |
| `FastFlow/Web/webapp.html` | Die komplette App-Oberfläche (gleich wie die Web-Version) |
| `FastFlow/Assets.xcassets` | App-Icon (Mond über dem Meer) und Akzentfarbe |

Neue Dateien im Ordner `FastFlow` übernimmt Xcode automatisch, es ist nichts manuell hinzuzufügen.

## Funktionen in der iOS-App

- **Mitteilungen:** Profil › Erinnerungen › Schalter „Mitteilungen“. Geplant werden bis zu 60 Erinnerungen
  (etwa 4 Wochen voraus). Beim Öffnen der App und bei jeder Planänderung werden sie neu berechnet.
- **Haptik:** leichtes Antippen bei Knöpfen, Erfolgsvibration bei Konfetti und Abzeichen.
- **Speichern:** Plan, Verlauf und Gewicht liegen als Datei auf dem iPhone. Sie bleiben beim Update der App
  erhalten und werden beim Löschen der App gelöscht.
- **Offline:** Alles funktioniert ohne Internet. Nur die Schriftarten kommen von Google Fonts. Ohne Internet
  nutzt die App die iPhone-Systemschrift.

## Bekannte Grenzen

- **Kein Widget, kein Apple Health:** Die nativen Prototypen dafür liegen im Repo-Hauptordner
  (`FastFlowWidget/`, `WeightTrend.swift`), sind aber nicht an diese App angebunden.
- **App Store:** Apple lehnt Apps ab, die nur eine Webseite zeigen (Richtlinie 4.2). Diese App bringt ihre
  Oberfläche offline mit und hat native Mitteilungen und Haptik, das spricht für eine Zulassung. Garantiert
  ist sie nicht. Für eine Einreichung kommen hinzu: Datenschutzerklärung, App-Datenschutzangaben
  (Daten bleiben auf dem Gerät), Altersfreigabe 18+ und Screenshots.

## Web-Oberfläche aktualisieren

`FastFlow/Web/webapp.html` ist die Web-App mit einem kleinen HTML-Rahmen für iOS. Nach Änderungen an der
Web-App die Datei ersetzen und in Xcode neu bauen.

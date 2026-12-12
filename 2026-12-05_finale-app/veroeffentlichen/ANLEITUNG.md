# FastenWelle veröffentlichen, Schritt für Schritt

Mach die Schritte in dieser Reihenfolge. Hake ab, was fertig ist. Alle Preise und Fristen von Apple habe ich nicht neu geprüft, sie können sich ändern.

## Schritt 1: Deine Angaben einsetzen (erledigt)
Name, Adresse, E-Mail und Datum sind in den Seiten eingetragen (Katrin Barbaros, LIEBHABEREI, Mauchentalstr. 7, 72584 Hülben, kontakt@liebhaberei-design.de). Prüfe sie noch einmal. Der Name muss derselbe sein wie beim Apple-Entwicklerkonto.

(Alter Text, falls du etwas ändern willst:)
In den vier Seiten im Ordner `veroeffentlichen/` stehen Platzhalter in eckigen Klammern: `[VOR- UND NACHNAME]`, `[STRASSE HAUSNUMMER]`, `[PLZ ORT]`, `[E-MAIL]`, `[DATUM]`.
Ersetze sie überall (Suchen und Ersetzen im Editor). Oder schick mir die Angaben im Chat, dann setze ich sie ein.
Wichtig: Diese Adresse ist **öffentlich** (Impressum und App-Store-Seite). Nimm eine Adresse, die du öffentlich zeigen willst.

## Schritt 2: Die Seiten ins Internet stellen
**Weg A, empfohlen: auf deine eigene Domain.** Lege auf liebhaberei-design.de einen Ordner `fastenwelle` an und lade die vier Dateien hinein. Lade sie **nicht** in den Hauptordner, dort liegt schon deine `datenschutz.html`, die du sonst überschreibst. Danach müssen diese Adressen funktionieren:
- https://www.liebhaberei-design.de/fastenwelle/datenschutz.html (diese Adresse ist schon in der App eingetragen)
- https://www.liebhaberei-design.de/fastenwelle/support.html
- https://www.liebhaberei-design.de/fastenwelle/index.html

**Weg B: kostenlos über GitHub Pages** (dann musst du die Adresse in der App ändern, Schritt 3):
1. Auf github.com ein **neues öffentliches Repository** anlegen, Name zum Beispiel `fastenwelle-info`.
2. Die vier Dateien `index.html`, `datenschutz.html`, `impressum.html`, `support.html` hochladen (Add file › Upload files).
3. Settings › Pages › „Deploy from a branch“ › Branch `main`, Ordner `/ (root)` › Save.
4. Nach 1 bis 2 Minuten stehen die Seiten unter `https://DEIN-NAME.github.io/fastenwelle-info/`.
5. Öffne jede der vier Seiten im Browser und prüfe, dass nirgends mehr eckige Klammern stehen.
Danach habe ich die drei Adressen, die du brauchst: Datenschutz, Support, Marketing (Startseite).

## Schritt 3: Datenschutz-Link in die App eintragen
In `webapp.html` und in `ios/FastFlow/Web/webapp.html` die Zeile `const SUB_PRIVACY_URL = '';` mit der Adresse füllen,
zum Beispiel `'https://DEIN-NAME.github.io/fastenwelle-info/datenschutz.html'`. (Oder du schickst mir die Adresse, ich trage sie ein.)

## Schritt 4: Apple Developer Programm (1 bis 2 Tage Wartezeit)
1. Apple-ID mit Zwei-Faktor-Anmeldung bereithalten.
2. Auf developer.apple.com/programs/enroll als **Einzelperson** anmelden, 99 € pro Jahr.
3. Warten, bis Apple die Mitgliedschaft freischaltet (E-Mail).
Ohne dieses Konto gibt es keinen Verkauf und kein Abo.

## Schritt 5: Verträge, Steuern, Bank (App Store Connect › Business)
1. „Vereinbarungen“: Paid Apps Agreement annehmen.
2. Bankkonto und Steuerangaben ausfüllen.
3. **Händlerstatus (EU):** Angeben, dass du Händler bist (Name, Adresse, Telefon, E-Mail). Das erscheint öffentlich auf der App-Seite.
4. Small Business Program beantragen, damit Apple nur 15 % statt 30 % einbehält.

## Schritt 6: Xcode vorbereiten (auf dem Mac)
1. `ios/FastFlow.xcodeproj` öffnen. Bei **beiden** Zielen (FastFlow, FastFlowWidgetExtension) unter Signing & Capabilities dein **Team** wählen, „Automatically manage signing“ an.
2. **Bundle-ID:** `de.liebhabereidesign.fastflow` kann schon vergeben sein. Dann unter Build Settings `APP_BUNDLE_ID` ändern (zum Beispiel `de.deinname.fastenwelle`). Das geht nur **vor dem ersten Upload**, danach nie mehr. Das Widget bekommt automatisch `.Widget` angehängt.
3. Beim Ziel FastFlow unter „+ Capability“: **In-App Purchase** hinzufügen. Beim Ziel FastFlow zusätzlich „iCloud“ mit **Key-value storage** hinzufügen bzw. prüfen. Bei beiden Zielen prüfen, dass **App Groups** an ist (gleiche Gruppe `group.` plus Bundle-ID).
4. Das Abo muss dieselbe Produkt-ID haben wie in `Subscription.swift`: `de.fastflow.gezeiten.jahr`. (Die Produkt-ID kann beliebig sein, muss in App Store Connect aber genauso heißen.)
5. Auf deinem iPhone starten und prüfen. Mit der Datei `FastFlow.storekit` (siehe `ios/README.md`, Abschnitt Abo) das Abo testen, ohne Geld auszugeben.

## Schritt 7: App in App Store Connect anlegen
1. Meine Apps › „+“ › Neue App. Plattform iOS, Name `FastenWelle: Intervallfasten` (kann vergeben sein, dann ändern), Sprache Deutsch, Bundle-ID aus Schritt 6, SKU frei wählbar, zum Beispiel `fastflow1`.
2. Texte aus `STORE-TEXTE.md` einfügen (Untertitel, Beschreibung, Schlüsselwörter, Werbetext).
3. **Datenschutz-URL** und **Support-URL** aus Schritt 2 eintragen.
4. **Datenschutzangaben der App:** „Daten werden nicht erfasst“ wählen. (Stimmt, solange keine Software von Dritten dazukommt.)
5. **Altersfreigabe:** Fragebogen ehrlich ausfüllen, höchste Stufe, wenn angeboten (18+).
6. **Preis:** App kostenlos. Verfügbarkeit: Länder wählen (Deutschland, Österreich, Schweiz reichen für den Start).
7. **Exportvorschriften:** Die App nutzt keine eigene Verschlüsselung. Im Projekt ist das schon eingetragen, in Connect also „Nein“ beziehungsweise „Ausgenommen“ antworten.

## Schritt 8: Abo anlegen (App Store Connect › Monetarisierung › Abos)
Genaue Werte stehen am Ende von `STORE-TEXTE.md`: Gruppe `FastenWelle`, Produkt-ID `de.fastflow.gezeiten.jahr`, Dauer 1 Jahr, 9,99 €, Einführungsangebot Gratis für 1 Woche (neue Abonnenten). Anzeigename und Beschreibung auf Deutsch ausfüllen. Für die Prüfung ein echtes Screenshot der Bezahlschranke hochladen. Status muss „Bereit zur Einreichung“ werden.

## Schritt 9: Screenshots
Im Simulator iPhone 16 Pro Max (6,9 Zoll) starten und je ein Bild von Heute, Plan, Analyse, Gewicht, Profil, Widgets machen (Cmd+S im Simulator). Mindestens 3, maximal 10.

## Schritt 10: Hochladen und selbst testen
1. In Xcode: Zielgerät „Any iOS Device (arm64)“, Product › Archive › Distribute App › App Store Connect › Upload.
2. In App Store Connect › TestFlight: Dein Build erscheint nach ein paar Minuten. Dich selbst als internen Tester hinzufügen, über die TestFlight-App auf dem iPhone installieren.
3. Teste in TestFlight: Einrichtung, Kauf („7 Tage gratis starten“, Abo ist in TestFlight ein Test ohne echte Abbuchung), Käufe wiederherstellen, Widgets, Mitteilungen, App schließen und neu öffnen.

## Schritt 11: Zur Prüfung einreichen
Bei der App-Version das Build auswählen, die Abo-Gruppe zur Version hinzufügen, die Prüfhinweise aus `STORE-TEXTE.md` einfügen, „Zur Prüfung hinzufügen“. Die Prüfung dauert meist 1 bis 2 Tage.

## Wo Apple am ehesten ablehnt [wahrscheinlich]
- **4.2 (nur eine Webseite):** Die App ist eine mitgelieferte Oberfläche, hat aber Widgets, Mitteilungen und Haptik. Falls abgelehnt: in den Notizen auf diese nativen Funktionen hinweisen.
- **3.1.2 (Abo):** Preis, Laufzeit, Verlängerung, Links und „Käufe wiederherstellen“ müssen sichtbar sein. Ist drin.
- **1.4.1 / 5.1.3 (Gesundheit):** Aussagen wie „Zellreinigung“ oder „Reparatur im Körper“ können als medizinische Behauptung gelten. Die Körperphasen in der App sind mit Belegstufen versehen. Falls Apple fragt, diese Stufen und den Gesundheitshinweis nennen. Im Store-Text keine medizinischen Versprechen machen.
- **Fehler beim Test:** Prüfer testen mit Sandbox-Konto. Wenn der Kauf dort scheitert, liegt es fast immer an der Produkt-ID oder am Abo-Status in App Store Connect.

## Was ich nicht prüfen konnte
Ich kann hier weder Xcode starten noch auf ein iPhone installieren. Der Swift-Code ist deshalb nie kompiliert worden. Wenn Xcode einen Fehler zeigt: Text oder Screenshot im Chat schicken, ich behebe ihn.

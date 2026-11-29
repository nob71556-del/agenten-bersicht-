# Tests der Web-Oberfläche

Laufen mit Node und Playwright gegen `webapp.html` (bzw. `ios/FastFlow/Web/webapp.html`).

| Datei | Prüft |
|---|---|
| `sync_test.js` | Zusammenführen und Wiederherstellen der Sicherung (reine Rechenlogik): `node sync_test.js sync_part.js` |
| `cloudtest.js` | Zwei simulierte iPhones mit gemeinsamem iCloud: neues Handy, App-Update, Offline-Änderungen, Zurücksetzen, beschädigte Datei |
| `flotest.js` | Flos Sätze sind nie negativ (sucht in allen Lagen nach verbotenen Wörtern) |
| `matrix.js` | Alle Seiten auf zwölf Bildschirmgrößen: nichts ragt heraus, überlappt oder ist abgeschnitten |
| `space.js` | Am Seitenende bleibt Platz über Flos Sprechblase |

`sync_part.js` ist die Kopie der Abgleich-Logik, die `sync_test.js` einliest.

# Tests der Web-Oberfläche

Laufen mit Node und Playwright gegen `webapp.html` (bzw. `ios/FastFlow/Web/webapp.html`).

| Datei | Prüft | Aufruf |
|---|---|---|
| `speichertest.js` | Daten bleiben bei App-Updates erhalten, alte Dateiformate werden gelesen, Zusatzfelder neuerer Versionen bleiben, kein Zurücksetzen, keine Beispieldaten, kein Backup/iCloud | `node speichertest.js ../ios/FastFlow/Web/webapp.html` |
| `matrix.js` | Alle Seiten auf zwölf Bildschirmgrößen: nichts ragt heraus, überlappt oder ist abgeschnitten | `node matrix.js ../webapp.html` |
| `flotest.js` | Flos Sätze sind nie negativ (sucht in allen Lagen nach verbotenen Wörtern) | `node flotest.js ../webapp.html` |
| `space.js` | Am Seitenende bleibt Platz über Flos Sprechblase | `node space.js ../webapp.html` |

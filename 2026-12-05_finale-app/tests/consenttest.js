// Prüft die Einwilligung (1.0.1): Haken in der Einrichtung, Nachholen für Altnutzer, Ablehnen löscht.
// Aufruf: node consenttest.js <absoluter pfad zu ios/FastFlow/Web/webapp.html>
const { chromium } = require('playwright');
let fails = 0; const T = (n, c, x = '') => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : '  ' + x)); };
(async () => { try {
  const b = await chromium.launch(); let stored = null;
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.exposeFunction('__bridge', async m => { if (m.type === 'storage.get') return stored; if (m.type === 'storage.set') { stored = m.value; return true; } if (m.type === 'sub.status') return { state: 'active', expires: Date.now() + 9e9 }; return true; });
  await p.addInitScript(() => { window.webkit = { messageHandlers: { fastflow: { postMessage: m => window.__bridge(m) } } }; });
  const load = async () => { await p.goto('file://' + process.argv[2]); await p.waitForFunction(() => state.ready === true); await p.waitForTimeout(600); };
  await load();
  await p.click('#obNext'); await p.fill('#obName', 'Noel'); await p.click('#obNext');
  T('Einrichtung: „Weiter“ ist anfangs gesperrt', await p.$eval('#obNext', n => n.disabled));
  await p.check('#obAdult'); await p.check('#obHealth');
  T('Mit zwei Haken bleibt „Weiter“ gesperrt', await p.$eval('#obNext', n => n.disabled));
  await p.check('#obConsent');
  T('Mit drei Haken ist „Weiter“ aktiv', !(await p.$eval('#obNext', n => n.disabled)));
  await p.uncheck('#obConsent');
  T('Haken wieder weg: „Weiter“ gesperrt (Widerruf vor dem Start)', await p.$eval('#obNext', n => n.disabled));
  await p.check('#obConsent'); await p.click('#obNext'); await p.fill('#obStart', '09:00'); await p.click('#obNext'); await p.click('#obFinish'); await p.waitForTimeout(1200);
  T('Zeitstempel der Einwilligung gespeichert', !!(await p.evaluate(() => localStorage.getItem('ff-consent-at'))));
  T('Neuer Nutzer sieht kein Nachhol-Fenster', !(await p.$('#rcYes')));
  // Altnutzer: Profil da, Zeitstempel fehlt
  await p.evaluate(() => localStorage.removeItem('ff-consent-at')); await load();
  T('Altnutzer: Einwilligungs-Fenster erscheint', !!(await p.$('#rcYes')));
  T('Einwilligen ist erst nach dem Haken aktiv', await p.$eval('#rcYes', n => n.disabled));
  await p.mouse.click(5, 5); await p.waitForTimeout(400);
  T('Tippen neben das Fenster schließt es nicht', !!(await p.$('#rcYes')));
  await p.check('#rcBox'); await p.click('#rcYes'); await p.waitForTimeout(500);
  T('Nach Einwilligung: Fenster zu, Zeitstempel da, App läuft', !(await p.$('#rcYes')) && !!(await p.evaluate(() => localStorage.getItem('ff-consent-at'))) && !!(await p.evaluate(() => state.profile)));
  // Ablehnen
  await p.evaluate(() => localStorage.removeItem('ff-consent-at')); await load();
  await p.click('#rcNo'); await p.waitForTimeout(1000);
  const a = await p.evaluate(() => ({ prof: state.profile, onb: !document.getElementById('onboard').hidden, ts: localStorage.getItem('ff-consent-at') }));
  T('Ablehnen löscht alles und startet die Einrichtung', !a.prof && a.onb && !a.ts, JSON.stringify(a));
  T('Keine JS-Fehler', errs.length === 0, errs.join(' | '));
  await b.close();
} catch (e) { fails++; console.log('FAIL Ausnahme', e.message); }
console.log(fails ? fails + ' FEHLER' : 'ALLES BESTANDEN'); process.exit(fails ? 1 : 0); })();

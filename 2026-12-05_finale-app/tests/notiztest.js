const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.addInitScript(() => localStorage.setItem('ff-consent-at', '1'));
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(900);
  await p.click('#obNext'); await p.fill('#obName', 'Noel'); await p.click('#obNext'); await p.check('#obAdult'); await p.check('#obHealth'); await p.check('#obConsent'); await p.click('#obNext'); await p.fill('#obStart', '09:00'); await p.click('#obNext'); await p.click('#obFinish'); await p.waitForTimeout(1500);
  let ok = true; const chk = (n, c) => { console.log((c ? '✓ ' : '✗ ') + n); if (!c) ok = false; };
  await p.evaluate(() => { state.prefs.widgets = [...new Set([...state.prefs.widgets, 'tip'])]; state.prefs.floMode = 'quiet'; renderView(false); });
  await p.waitForTimeout(500);
  const t0 = await p.textContent('.wtip .tiptext'); chk('Karte zeigt Notiz', t0.length > 20);
  await p.evaluate(() => { floHide(); flo.pending = null; }); await p.waitForTimeout(600);
  await p.click('[data-flohead]'); await p.waitForTimeout(2500);
  const bub = await p.textContent('#bubble .txt'); chk('Flo sagt zuerst die Notiz der Karte', t0.startsWith(bub.slice(0, 20)) || bub.startsWith(t0.slice(0, 20)));
  // Karte antippen -> naechste Notiz, Flo liest sie vor
  await p.click('.wtip'); await p.waitForTimeout(2500);
  const t1 = await p.textContent('.wtip .tiptext'); chk('Karte wechselt beim Antippen', t1 !== t0);
  const bub2 = await p.textContent('#bubble .txt'); chk('Flo liest die neue Notiz vor', bub2.startsWith(t1.slice(0, 20)));
  // Phase: Ebbe vs Flut
  const r = await p.evaluate(() => { const o = {}; for (const m of [3, 15]) { /* nur Logik */ } return { f: NOTES.filter(n => n.c === 'f').length, e: NOTES.filter(n => n.c === 'e').length }; });
  chk('Notizen fuer Ebbe und Flut vorhanden', r.f >= 2 && r.e >= 2);
  // Tastatur
  await p.focus('.wtip'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  chk('Enter blaettert weiter', (await p.textContent('.wtip .tiptext')) !== t1);
  chk('keine JS-Fehler', errs.length === 0); if (errs.length) console.log(errs);
  console.log(ok ? 'ALLES BESTANDEN' : 'FEHLER'); await b.close(); process.exit(ok ? 0 : 1);
})();

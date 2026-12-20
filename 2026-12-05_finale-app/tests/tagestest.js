// Prüft die Tagesart im Plan: Zeitfenster, ganzer Tag essen (Fastenpause), ganzer Tag fasten.
const { chromium } = require('playwright');
(async () => { try {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.setDefaultTimeout(8000);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (!localStorage.getItem('ff-consent-at')) localStorage.setItem('ff-consent-at', '1'); });
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(900);
  await p.click('#obNext'); await p.fill('#obName', 'Noel'); await p.click('#obNext'); await p.check('#obAdult'); await p.check('#obHealth'); await p.check('#obConsent'); await p.click('#obNext'); await p.click('#obNext'); await p.click('#obFinish'); await p.waitForTimeout(1500);
  let ok = true; const T = (n, c, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : ' ' + x)); if (!c) ok = false; };
  const mode = async d => p.evaluate(d => { const s = resolve(new Date(d), state.plan); return s ? s.mode : null; }, '2026-12-20T17:07:00');
  await p.evaluate(() => { location.hash = 'plan'; }); await p.waitForTimeout(800);
  // Standard: Sonntag hat ein Fenster (Vorlage), 17:07 ist je nach Fenster Essen oder Fasten. Erst auf ganz fasten stellen:
  await p.click('[data-i="6"][data-daymode="fast"]'); await p.waitForTimeout(400);
  T('Ganzer Tag fasten: Sonntag 17:07 ist Ebbe', (await mode()) === 'fasting', await mode());
  T('Schalter zeigt „Ganz fasten“', await p.getAttribute('[data-i="6"][data-daymode="fast"]', 'aria-pressed') === 'true');
  await p.click('[data-i="6"][data-daymode="eat"]'); await p.waitForTimeout(400);
  T('Ganzer Tag essen: Sonntag 17:07 ist Flut', (await mode()) === 'eating', await mode());
  const r6 = await p.evaluate(() => state.plan[6]); T('Regel gespeichert als ganzer Tag', r6.enabled && r6.all === true && r6.start === 0 && r6.end === 0, JSON.stringify(r6));
  const night = await p.evaluate(() => { const s = resolve(new Date('2026-12-20T00:30:00'), state.plan); return s && s.mode; }); T('Auch um 00:30 ist es Essenszeit', night === 'eating', night);
  const warn = await p.evaluate(() => validate(state.plan).filter(h => h.day === 6).length); T('Keine Warnung für den Fastenpause-Tag', warn === 0, warn);
  T('Zeitfelder sind bei „Ganz essen“ ausgeblendet', !(await p.$('#st6')));
  await p.waitForTimeout(600);
  await p.reload(); await p.waitForTimeout(1500);
  const r6b = await p.evaluate(() => state.plan[6]); T('Nach Neustart noch da', r6b.all === true && r6b.enabled, JSON.stringify(r6b));
  T('Nach Neustart: Sonntag 17:07 ist Flut', (await mode()) === 'eating', await mode());
  await p.evaluate(() => { location.hash = 'plan'; }); await p.waitForTimeout(800);
  await p.click('[data-i="6"][data-daymode="window"]'); await p.waitForTimeout(400);
  const r6c = await p.evaluate(() => state.plan[6]); T('Zurück auf Zeitfenster: Zeiten da, kein „ganzer Tag“', r6c.enabled && !r6c.all && r6c.start !== r6c.end, JSON.stringify(r6c));
  await p.evaluate(() => { location.hash = 'heute'; }); await p.waitForTimeout(800);
  await p.click('#dayAdjust').catch(() => {}); await p.waitForTimeout(500);
  T('Keine JS-Fehler', errs.length === 0, errs.join('|'));
  await b.close(); console.log(ok ? 'ALLES BESTANDEN' : 'FEHLER'); process.exit(ok ? 0 : 1);
} catch (e) { console.log('FAIL', String(e.message).split('\n').slice(0, 6).join('\n')); process.exit(1); } })();

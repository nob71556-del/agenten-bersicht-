// Prüft das Zurücksetzen: zwei Bestätigungen, Abbrechen verliert nichts, danach ist alles weg und kommt nicht zurück.
// Aufruf: node resettest.js <pfad zu ios/FastFlow/Web/webapp.html>
const { chromium } = require('playwright');
let fails = 0; const T = (n, c, x = '') => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : '  ' + x)); };
(async () => { try {
  const b = await chromium.launch(); let stored = null;
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.exposeFunction('__bridge', async m => { if (m.type === 'storage.get') return stored; if (m.type === 'storage.set') { stored = m.value; return true; } if (m.type === 'sub.status') return { state: 'active', expires: Date.now() + 9e9 }; return true; });
  await p.addInitScript(() => { window.webkit = { messageHandlers: { fastflow: { postMessage: m => window.__bridge(m) } } }; });
  await p.goto('file://' + process.argv[2]); await p.waitForFunction(() => state.ready === true); await p.waitForTimeout(400);
  await p.click('#obNext'); await p.fill('#obName', 'Noel'); await p.click('#obNext'); await p.check('#obAdult'); await p.check('#obHealth'); await p.check('#obConsent'); await p.click('#obNext'); await p.fill('#obStart', '09:00'); await p.click('#obNext'); await p.click('#obFinish'); await p.waitForTimeout(1500);
  await p.evaluate(async () => { for (let k = 1; k <= 5; k++) { const e = new Date(2026, 10, 10 + k, 12).getTime(); await store.putSession({ id: 's_x' + k, v: 2, start: e - 16 * 3600000, actualEnd: e, plannedStart: e - 16 * 3600000, plannedEnd: e, target: 960, manual: true }); } await store.putWeight({ id: 'w_1', date: Date.now() - 86400000, kg: 78.4 }); });
  await p.waitForTimeout(500);
  const dismiss = async () => { for (let i = 0; i < 6; i++) { const u = await p.$('.unlock button'); if (!u) break; await u.click(); await p.waitForTimeout(450); } };
  const counts = () => p.evaluate(() => ({ s: state.sessions.length, w: state.weights.length, n: state.profile?.name || null }));
  const tapReset = async (pg = p) => { for (let i = 0; i < 6; i++) { const u = await pg.$('.unlock button'); if (!u) break; await u.click(); await pg.waitForTimeout(450); } await pg.evaluate(() => document.getElementById('resetStart').scrollIntoView({ block: 'center' })); await pg.waitForTimeout(400); await pg.click('#resetStart'); };
  const sheet = () => p.evaluate(() => document.querySelector('.sheet')?.innerText || '');
  await dismiss(); await p.click('a[data-tab="profil"]'); await p.waitForTimeout(500);
  T('Profil hat den Knopf „Alles zurücksetzen“', !!(await p.$('#resetStart')));
  // Schritt 1, abbrechen
  await tapReset(); await p.waitForTimeout(400); let sh = await sheet();
  T('Schritt 1: Frage, Liste, Hinweis auf Abo', /Schritt 1 von 2/i.test(sh) && /Wirklich alles zurücksetzen/.test(sh) && /Historie/.test(sh) && /Gewicht/.test(sh) && /Abo bleibt bestehen/.test(sh), sh);
  T('Schritt 1: noch nichts gelöscht', (await counts()).s === 5);
  await p.click('.sheet [data-close]'); await p.waitForTimeout(500);
  T('Abbrechen schließt, Daten bleiben', !(await p.$('.sheet')) && (await counts()).s === 5);
  // Hintergrund tippen bricht ebenfalls ab
  await tapReset(); await p.waitForTimeout(400); await p.mouse.click(5, 5); await p.waitForTimeout(500);
  T('Tippen neben das Fenster bricht ab', !(await p.$('.sheet')) && (await counts()).s === 5);
  // Schritt 2, „Nein, behalten“
  await tapReset(); await p.waitForTimeout(300); await p.click('#rsNext'); await p.waitForTimeout(400); sh = await sheet();
  T('Schritt 2: Letzte Warnung, Historie weg, nicht wiederherstellbar', /Schritt 2 von 2/i.test(sh) && /Letzte Warnung/.test(sh) && /ganze Historie weg/.test(sh) && /nicht wiederhergestellt/.test(sh), sh);
  T('Schritt 2: noch nichts gelöscht', (await counts()).s === 5);
  await p.click('.sheet [data-close]'); await p.waitForTimeout(500);
  T('„Nein, behalten“: Daten bleiben', (await counts()).s === 5 && (await counts()).w === 1 && !(await p.$('.sheet')));
  T('Der gefährliche Knopf ist nie der vorgewählte (Abbrechen ist die Hauptaktion)', await (async () => { await tapReset(); await p.waitForTimeout(300); const r = await p.evaluate(() => document.querySelector('.sheet .primary').innerText); await p.click('.sheet [data-close]'); await p.waitForTimeout(400); return /Abbrechen/.test(r); })());
  // Durchführen
  await tapReset(); await p.waitForTimeout(300); await p.click('#rsNext'); await p.waitForTimeout(300); await p.click('#rsYes2'); await p.waitForTimeout(1200);
  const after = await p.evaluate(() => ({ onb: !$('onboard').hidden, app: !$('app').hidden, tab: !$('tabbar').hidden, s: state.sessions.length, w: state.weights.length, n: state.profile, sheet: !!document.querySelector('.sheet') }));
  T('Nach dem zweiten Ja: Einrichtung startet, alles leer', after.onb && !after.app && !after.tab && after.s === 0 && after.w === 0 && !after.n && !after.sheet, JSON.stringify(after));
  const file = JSON.parse(stored);
  T('Gespeicherter Stand ist leer, mit Reset-Marke', !file.profile && file.sessions.length === 0 && file.weights.length === 0 && file.meta.resetAt > 0, JSON.stringify(file.meta));
  // Neu einrichten: nichts Altes kommt zurück
  await p.click('#obNext'); await p.fill('#obName', 'Frisch'); await p.click('#obNext'); await p.check('#obAdult'); await p.check('#obHealth'); await p.check('#obConsent'); await p.click('#obNext'); await p.fill('#obStart', '08:00'); await p.click('#obNext'); await p.click('#obFinish'); await p.waitForTimeout(1500);
  const again = await counts(); T('Neu eingerichtet: leer, neuer Name', again.s === 0 && again.w === 0 && again.n === 'Frisch', JSON.stringify(again));
  await p.waitForTimeout(500); const f2 = JSON.parse(stored); T('Datei danach: nur der neue Stand', f2.profile.name === 'Frisch' && f2.sessions.length === 0);
  T('Keine JS-Fehler', errs.length === 0, errs.join());
  // Browser-Version ohne iOS: ebenfalls zwei Schritte
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 } }); const q = await c2.newPage(); await q.goto('file://' + process.argv[2]); await q.waitForFunction(() => state.ready === true); await q.waitForTimeout(400);
  await q.click('#obNext'); await q.fill('#obName', 'Web'); await q.click('#obNext'); await q.check('#obAdult'); await q.check('#obHealth'); await q.check('#obConsent'); await q.click('#obNext'); await q.click('#obNext'); await q.click('#obFinish'); await q.waitForTimeout(1500);
  const qd = async () => { for (let i = 0; i < 6; i++) { const u = await q.$('.unlock button'); if (!u) break; await u.click(); await q.waitForTimeout(450); } };
  await qd(); await q.click('a[data-tab="profil"]'); await q.waitForTimeout(500);
  T('Browser-Version: Zurücksetzen ebenfalls mit zwei Schritten', !!(await q.$('#resetStart')) && await (async () => { await tapReset(q); await q.waitForTimeout(300); await q.click('#rsNext'); await q.waitForTimeout(300); const ok = /Letzte Warnung/.test(await q.evaluate(() => document.querySelector('.sheet').innerText)); await q.click('.sheet [data-close]'); return ok; })());
  console.log(fails ? 'FEHLER: ' + fails : 'ALLES BESTANDEN'); await b.close(); process.exit(fails ? 1 : 0);
} catch (e) { console.log('FAIL', String(e.message).split('\n').slice(0, 6).join('\n')); process.exit(1); } })();

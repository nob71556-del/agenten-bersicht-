// Prüft: Daten bleiben bei App-Updates erhalten, alte Dateiformate werden gelesen, es gibt kein Zurücksetzen, keine Beispieldaten, kein Backup/iCloud.
// Aufruf: node speichertest.js <pfad zu ios/FastFlow/Web/webapp.html>
const { chromium } = require('playwright');
let fails = 0; const T = (n, c, x = '') => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : '  ' + x)); };
(async () => { try {
  const b = await chromium.launch();
  let stored = null; const calls = [];
  const open = async (initial) => {
    stored = initial; const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.exposeFunction('__bridge', async m => { calls.push(m.type); if (m.type === 'storage.get') return stored; if (m.type === 'storage.set') { try { JSON.parse(m.value); stored = m.value; return true; } catch (e) { return false; } } if (m.type === 'sub.status') return { state: 'active', expires: Date.now() + 86400000 * 300 }; return true; });
    await p.addInitScript(() => { window.webkit = { messageHandlers: { fastflow: { postMessage: m => window.__bridge(m) } } }; });
    await p.goto('file://' + process.argv[2]); await p.waitForFunction(() => state.ready === true); await p.waitForTimeout(400);
    return { p, ctx, errs };
  };
  const onboard = async p => { await p.click('#obNext'); await p.fill('#obName', 'Noel'); await p.click('#obNext'); await p.check('#obAdult'); await p.check('#obHealth'); await p.click('#obNext'); await p.fill('#obStart', '09:00'); await p.click('#obNext'); await p.click('#obFinish'); await p.waitForTimeout(1500); };

  // 1. Einrichten, Daten eintragen
  let d = await open(null); await onboard(d.p);
  await d.p.evaluate(async () => { for (let k = 1; k <= 5; k++) { const e = new Date(2026, 10, 10 + k, 12).getTime(); await store.putSession({ id: 's_x' + k, v: 2, start: e - 16 * 3600000, actualEnd: e, plannedStart: e - 16 * 3600000, plannedEnd: e, target: 960, manual: true }); } await store.putWeight({ id: 'w_1', date: Date.now() - 86400000, kg: 78.4 }); });
  await d.p.waitForTimeout(500);
  const file = JSON.parse(stored);
  T('Daten liegen in der Datei', file.profile?.name === 'Noel' && file.sessions.length >= 5 && file.weights.length === 1 && file.v === 3);
  T('Es werden keine iCloud- oder Backup-Aufrufe gemacht', !calls.some(c => /cloud|wipe|backup/i.test(c)), calls.join());
  const before = stored;
  // 2. App-Update: neue Version startet mit derselben Datei
  await d.ctx.close(); d = await open(before);
  const after = await d.p.evaluate(() => ({ name: state.profile?.name, s: state.sessions.length, w: state.weights.length, p0: state.plan[0].start, onb: !$('onboard').hidden }));
  T('Nach dem Update ist alles da, keine neue Einrichtung', after.name === 'Noel' && after.s >= 5 && after.w === 1 && after.p0 === 540 && !after.onb, JSON.stringify(after));
  // 3. Kein Zurücksetzen, keine Beispieldaten, kein Verlauf löschen, keine Sicherung
  const dismiss = async () => { for (let i = 0; i < 6; i++) { const u = await d.p.$('.unlock button'); if (!u) break; await u.click(); await d.p.waitForTimeout(450); } };
  for (const t of ['heute', 'plan', 'analyse', 'gewicht', 'profil']) { await dismiss(); await d.p.click(`a[data-tab="${t}"]`); await d.p.waitForTimeout(500); }
  const bad = await d.p.evaluate(() => {
    const txt = document.body.innerText.toLowerCase(), ids = ['resetAll', 'resetYes', 'resetNo', 'clearBtn', 'clearYes', 'demoBtn', 'cloudSync'].filter(i => document.getElementById(i));
    return { ids, words: ['zurücksetzen', 'beispieldaten', 'verlauf löschen', 'icloud', 'sicherung', 'backup', 'testmodus'].filter(w => txt.includes(w)) };
  });
  T('Profil und Analyse: keine Knöpfe zum Zurücksetzen/Löschen/Beispieldaten', bad.ids.length === 0, bad.ids.join());
  T('Keine Texte zu Zurücksetzen, Backup oder iCloud sichtbar', bad.words.length === 0, bad.words.join());
  const src = await d.p.evaluate(() => [...document.scripts].map(s => s.textContent).join('\n'));
  T('Im Programmcode gibt es keine Reset-, Cloud- oder Demo-Funktion mehr', !/resetAll|resetYes|demoBtn|clearYes|cloud\.sync|cloud\.push|CloudSnapshot|askRestore/.test(src));
  T('Gewichtseintrag löschen bleibt möglich (kein Zurücksetzen)', await d.p.evaluate(() => { location.hash = '#gewicht'; return true; }) && await (async () => { await d.p.waitForTimeout(500); return !!(await d.p.$('[data-act="delw"]')); })());
  // 4. Alte Dateiversion (vor Version 3) wird gelesen
  await d.ctx.close();
  const old = JSON.stringify({ plan: Array.from({ length: 7 }, () => ({ enabled: true, start: 720, end: 1200 })), planSaved: true, profile: { name: 'Alt', onboarded: true, since: 1 }, sessions: [{ id: 's_1', start: 1, plannedEnd: 2, actualEnd: null }], weights: [{ id: 'w_1', date: 3, kg: 70 }], days: { ov: {}, water: {} }, prefs: { flo: false, widgets: ['quick'] } });
  d = await open(old);
  const o = await d.p.evaluate(() => ({ name: state.profile?.name, flo: state.prefs.floMode, w: state.weights.length, has: state.sessions.some(s => s.id === 's_1') }));
  T('Alte Dateiversion wird übernommen', o.name === 'Alt' && o.flo === 'off' && o.w === 1 && o.has, JSON.stringify(o));
  // 5. Zusatzfelder einer neueren Version bleiben erhalten
  await d.ctx.close();
  const future = JSON.parse(before); future.v = 9; future.zukunft = { a: 1 };
  d = await open(JSON.stringify(future)); await d.p.evaluate(async () => { await store.putWeight({ id: 'w_z', date: Date.now(), kg: 70 }); }); await d.p.waitForTimeout(400);
  const written = JSON.parse(stored);
  T('Zusatzfelder einer neueren Version bleiben beim Speichern erhalten', written.zukunft?.a === 1 && written.v === 9);
  // 6. Beschädigte Datei: App startet sauber
  await d.ctx.close(); d = await open('{"plan": [ kaputt');
  T('Beschädigte Datei: App startet mit der Einrichtung, ohne Absturz', await d.p.evaluate(() => !$('onboard').hidden) && d.errs.length === 0, d.errs.join());
  await d.ctx.close();
  console.log(fails ? 'FEHLER: ' + fails : 'ALLES BESTANDEN');
  await b.close(); process.exit(fails ? 1 : 0);
} catch (e) { console.log('FAIL', String(e.message).split('\n').slice(0, 6).join('\n')); process.exit(1); } })();

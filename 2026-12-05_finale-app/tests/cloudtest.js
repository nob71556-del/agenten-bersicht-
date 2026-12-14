// Simuliert zwei iPhones mit gemeinsamem iCloud: Neues Handy, App-Update, Offline-Änderungen, Beschädigung, Gerät ohne iCloud.
// Aufruf: node cloudtest.js <pfad zu ios/FastFlow/Web/webapp.html>
const { chromium } = require('playwright');
const FILE = process.argv[2];
let fails = 0; const T = (n, c, x = '') => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : '  ' + x)); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { try {
  const b = await chromium.launch();
  const cloud = { value: null, pushes: 0 };           // gemeinsames iCloud
  const devices = [];
  async function openDevice(name, preset = {}) {
    const dev = devices.find(d => d.name === name) || { name, storage: preset.storage ?? null, pages: [] };
    if ('cloudOff' in preset) dev.cloudOff = preset.cloudOff;
    if (!devices.includes(dev)) devices.push(dev);
    if ('storage' in preset) dev.storage = preset.storage;
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Berlin' });
    const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => console.log('   JS-Fehler', name, e.message));
    await p.exposeFunction('__bridge', async m => {
      switch (m.type) {
        case 'storage.get': return dev.storage;
        case 'storage.set': try { JSON.parse(m.value); dev.storage = m.value; return true; } catch (e) { return false; }
        case 'sub.status': return { state: 'active', expires: Date.now() + 200 * 86400000 };
        case 'cloud.status': return dev.cloudOff ? { signedIn: false, entitled: false, available: false } : { signedIn: true, entitled: true, available: true };
        case 'cloud.push': if (dev.cloudOff) return { ok: false }; cloud.value = m.value; cloud.pushes++; return { ok: true };
        case 'cloud.pull': return dev.cloudOff ? null : cloud.value;
        case 'widget.pull': return { day: '', water: 0, known: false };
        case 'notifications.request': return true;
        case 'notifications.schedule': return (m.items || []).length;
        default: return true;
      }
    });
    await p.addInitScript(() => { try { localStorage.setItem('ff-consent-at', '1'); } catch (e) {} window.webkit = { messageHandlers: { fastflow: { postMessage: m => window.__bridge(m) } } }; });
    dev.page = p; dev.ctx = ctx;
    await p.goto('file://' + FILE);
    return dev;
  }
  // Beide Geräte gleichen sich ab, bis nichts mehr passiert (wie im echten Betrieb durch die iCloud-Benachrichtigung)
  const converge = async (...devs) => { for (let r = 0; r < 3; r++) for (const d of devs) { await sleep(2800); await d.page.evaluate(() => cloud.sync(true)); await sleep(300); } };
  const ready = async dev => { await dev.page.waitForFunction(() => state.ready === true, null, { timeout: 15000 }); await sleep(300); };
  const info = dev => dev.page.evaluate(() => ({ snap: buildSnapshot(true), name: state.profile?.name ?? null, sessions: state.sessions.length, weights: state.weights.length, p0: state.plan[0].start, onb: !$('onboard').hidden, app: !$('app').hidden, sig: snapSig(snapNormalize(buildSnapshot(true))), cloudOn: cloud.status?.available }));
  const onboard = async (dev, name, start) => {
    const p = dev.page; await p.click('#obNext'); await p.fill('#obName', name); await p.click('#obNext'); await p.check('#obAdult'); await p.check('#obHealth'); await p.check('#obConsent'); await p.click('#obNext');
    if (start) await p.fill('#obStart', start); await p.click('#obNext'); await p.click('#obFinish'); await sleep(1500);
  };
  const addData = (dev, nS, nW) => dev.page.evaluate(async ([nS, nW]) => {
    const real = new Date(); let n = 0;
    for (let k = 1; k <= nS; k++) { const e = new Date(real.getFullYear(), real.getMonth(), real.getDate() - k, 12).getTime(); await store.putSession({ id: 's_t' + k + '_' + Math.round(Math.random() * 1e6), v: 2, start: e - 16 * 3600000, actualEnd: e, plannedStart: e - 16 * 3600000, plannedEnd: e, target: 960, manual: true }); }
    for (let k = 0; k < nW; k++) { const d = addDays(real, -k); await store.putWeight({ id: 'w_' + toDateInput(d), date: d.getTime(), kg: 80 - k * 0.2 }); }
  }, [nS, nW]);

  // ---- 1. Gerät A: einrichten, Daten sammeln, wird in iCloud gesichert
  const A = await openDevice('A'); await ready(A);
  await onboard(A, 'Noel', '09:00'); await addData(A, 6, 4); await sleep(3600);
  let a = await info(A);
  T('A: Profil, Plan, Verlauf vorhanden', a.name === 'Noel' && a.sessions === 6 && a.weights === 4 && a.p0 === 540, JSON.stringify(a));
  T('A: Stand liegt in iCloud', !!cloud.value && cloud.pushes >= 1, 'pushes ' + cloud.pushes);
  const cl = JSON.parse(cloud.value);
  T('iCloud-Kopie enthält keine Gerätedaten', cl.device === undefined && cl.v === 3 && cl.sessions.length === 6);

  // ---- 2. Neues Handy: leer, gleiche iCloud
  const B = await openDevice('B'); await ready(B);
  let bi = await info(B);
  T('Neues Handy: Profil wiederhergestellt, keine Einrichtung', bi.name === 'Noel' && bi.app && !bi.onb, JSON.stringify(bi));
  T('Neues Handy: Verlauf und Plan wiederhergestellt', bi.sessions === 6 && bi.weights === 4 && bi.p0 === 540, JSON.stringify(bi));
  await converge(A, B); a = await info(A); bi = await info(B);
  T('Neues Handy: nach dem Abgleich gleicher Stand wie A', bi.sig === a.sig);
  if (bi.sig !== a.sig) { const x = a.snap, y = bi.snap; for (const k of Object.keys(x)) if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) console.log('   Unterschied in', k, JSON.stringify(x[k]).slice(0, 200), '|', JSON.stringify(y[k]).slice(0, 200)); }
  T('Neues Handy: lokale Datei geschrieben', !!devices.find(d => d.name === 'B').storage && JSON.parse(devices.find(d => d.name === 'B').storage).profile.name === 'Noel');

  // ---- 3. B ergänzt, A bekommt die Änderung
  await B.page.evaluate(async () => { await store.putWeight({ id: 'w_neu', date: Date.now() - 5 * 86400000, kg: 77.7 }); });
  await sleep(3600); await A.page.evaluate(() => window.ffCloudChanged()); await sleep(1500);
  a = await info(A);
  T('Änderung von B erscheint auf A', a.weights === 5, JSON.stringify(a));
  await converge(A, B); a = await info(A); bi = await info(B);
  T('Beide gleich', a.sig === bi.sig);

  // ---- 4. Beide ändern gleichzeitig (A ohne Netz)
  devices[0].cloudOff = true;
  await A.page.evaluate(async () => { await store.putSession({ id: 's_a_offline', v: 2, start: 1000, actualEnd: 9e11, plannedStart: 1000, plannedEnd: 9e11 + 1, target: 960, manual: true }); state.prefs.floMode = 'chatty'; await store.savePrefs(); });
  await B.page.evaluate(async () => { await store.putSession({ id: 's_b_neu', v: 2, start: 1000, actualEnd: 9e11 + 5, plannedStart: 1000, plannedEnd: 9e11 + 6, target: 960, manual: true }); });
  await sleep(3600);
  devices[0].cloudOff = false;
  await A.page.evaluate(() => cloud.sync(true)); await sleep(1500);
  await B.page.evaluate(() => window.ffCloudChanged()); await sleep(1500);
  await converge(A, B); a = await info(A); bi = await info(B);
  T('Offline-Änderungen: nichts geht verloren', a.sessions === 8 && bi.sessions === 8, `A ${a.sessions} B ${bi.sessions}`);
  T('Offline-Änderungen: beide Geräte identisch', a.sig === bi.sig);
  T('Einstellung von A (gesprächig) kommt auf B an', await B.page.evaluate(() => state.prefs.floMode) === 'chatty');

  // ---- 5. App-Update: gleiche Datei, neue Version startet
  const storageA = devices[0].storage;
  await A.ctx.close();
  const A2 = await openDevice('A', { storage: storageA }); await ready(A2); await sleep(2800);
  let a2 = await info(A2);
  T('Nach App-Update: alles noch da', a2.name === 'Noel' && a2.sessions === 8 && a2.weights === 5 && !a2.onb, JSON.stringify(a2));
  // alte Dateiformate (vor Version 3)
  const oldFmt = JSON.stringify({ plan: Array.from({ length: 7 }, () => ({ enabled: true, start: 720, end: 1200 })), planSaved: true, profile: { name: 'Alt', onboarded: true, since: 1 }, sessions: [{ id: 's_1', start: 1, plannedEnd: 2, actualEnd: null }, { id: 's_2', v: 2, start: 5, plannedEnd: 9, actualEnd: 8, plannedStart: 5, target: 4, manual: true }], weights: [{ id: 'w_1', date: 3, kg: 70 }], days: { ov: {}, water: {} }, prefs: { flo: false, widgets: ['quick'] } });
  cloud.value = null; const OLD = await openDevice('Old', { storage: oldFmt }); await ready(OLD);
  let o = await info(OLD);
  T('Alte Dateiversion wird übernommen', o.name === 'Alt' && o.weights === 1 && await OLD.page.evaluate(() => state.sessions.some(s => s.id === 's_1') && state.sessions.some(s => s.id === 's_2' && s.v === 2 && s.target === 4)), JSON.stringify([o.name, o.sessions, o.weights]));
  T('Alte Einstellungen bleiben (Flo aus)', await OLD.page.evaluate(() => state.prefs.floMode) === 'off');

  const storageAfinal = devices[0].storage; for (const d of devices) { try { await d.ctx.close(); } catch (e) {} } devices.length = 0;
  // ---- 6. Beschädigte lokale Datei: iCloud rettet
  cloud.value = JSON.stringify(JSON.parse(storageAfinal), (k, v) => (k === 'device' ? undefined : v));
  const BAD = await openDevice('Kaputt', { storage: '{"plan": [ kaputt' }); await ready(BAD);
  let k = await info(BAD);
  T('Beschädigte Datei: iCloud stellt wieder her', k.name === 'Noel' && k.sessions === 8, JSON.stringify(k));

  // ---- 7. Frisch eingerichtetes Gerät, ältere Sicherung taucht später auf: Rückfrage
  cloud.value = null;
  const C = await openDevice('C'); await ready(C); await onboard(C, 'Neu', '10:00'); await sleep(3200);
  cloud.value = JSON.stringify(JSON.parse(storageAfinal), (k, v) => (k === 'device' ? undefined : v));
  const r = await C.page.evaluate(() => cloud.sync()); await sleep(900);
  T('Frisches Gerät + ältere Sicherung: Rückfrage statt Überschreiben', r === 'asked' && await C.page.evaluate(() => !!document.querySelector('#rsYes')), r);
  await C.page.click('#rsYes'); await sleep(1200);
  let c = await info(C);
  T('Wiederherstellen übernimmt die Sicherung', c.name === 'Noel' && c.sessions === 8, JSON.stringify(c));

  // ---- 8. Zurücksetzen (zwei Bestätigungen) gilt auch für das andere Gerät
  cloud.value = JSON.stringify(JSON.parse(storageAfinal), (k, v) => (k === 'device' ? undefined : v));
  const R1 = await openDevice('R1'); await ready(R1);
  const R2 = await openDevice('R2'); await ready(R2);
  await R1.page.click('a[data-tab="profil"]'); await sleep(700);
  for (let i = 0; i < 6; i++) { const u = await R1.page.$('.unlock button'); if (!u) break; await u.click(); await sleep(450); } await R1.page.evaluate(() => document.getElementById('resetStart').scrollIntoView({ block: 'center' })); await sleep(400); await R1.page.click('#resetStart'); await sleep(300); await R1.page.click('#rsNext'); await sleep(300); await R1.page.click('#rsYes2'); await sleep(3600);
  const after = JSON.parse(cloud.value);
  T('Zurücksetzen: iCloud-Stand ist leer, aber mit Reset-Marke', after.meta.resetAt > 0 && after.sessions.length === 0 && !after.profile, JSON.stringify(after.meta));
  await R2.page.evaluate(() => window.ffCloudChanged()); await sleep(1800);
  let r2 = await info(R2);
  T('Zurücksetzen erreicht das andere Gerät (Einrichtung startet)', r2.onb && !r2.name && r2.sessions === 0, JSON.stringify(r2));
  await onboard(R1, 'Frisch', '08:00'); await sleep(3600);
  await R2.page.evaluate(() => window.ffCloudChanged()); await sleep(1800);
  await converge(R1, R2); r2 = await info(R2); const r1 = await info(R1);
  T('Danach neu eingerichtet: nur Neues, nichts Altes kommt zurück', r1.name === 'Frisch' && r1.sessions === 0 && r1.sig === r2.sig, JSON.stringify([r1.name, r1.sessions, r2.name]));
  // Neuinstallation nach dem Zurücksetzen: der leere Stand kommt aus iCloud, nicht der alte Verlauf
  const R3 = await openDevice('R3'); await ready(R3); const r3 = await info(R3);
  T('Neuinstallation nach Zurücksetzen: alter Verlauf kommt nicht zurück', r3.sessions === 0 && r3.name !== 'Noel', JSON.stringify([r3.name, r3.sessions]));

  // ---- 9. Ohne iCloud (nicht angemeldet oder ausgeschaltet): alles lokal, kein Fehler
  cloud.value = null; const N = await openDevice('Nur-lokal', { cloudOff: true }); await ready(N);
  await onboard(N, 'Lokal', '09:00'); await addData(N, 3, 2); await sleep(500);
  const n = await info(N);
  T('Ohne iCloud: App läuft, Daten lokal gesichert', n.name === 'Lokal' && n.sessions === 3 && JSON.parse(devices[devices.length - 1].storage).sessions.length === 3 && n.cloudOn === false, JSON.stringify(n));
  const card = await N.page.evaluate(() => { location.hash = '#profil'; return null; }); await sleep(700);
  T('Profil zeigt keinen iCloud-Text mehr', await N.page.evaluate(() => !/icloud/i.test(document.body.innerText)));
  console.log(fails ? 'FEHLER: ' + fails : 'ALLES BESTANDEN');
  await b.close(); process.exit(fails ? 1 : 0);
} catch (e) { console.log('FAIL', String(e.stack || e.message).split('\n').slice(0, 8).join('\n')); process.exit(1); } })();

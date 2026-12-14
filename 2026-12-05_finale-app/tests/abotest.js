// Prüft die Bezahlschranke: 7 Tage gratis, danach Jahresabo; Zugang nur mit aktivem Abo; Daten bleiben erhalten.
// Aufruf: node abotest.js <pfad zu ios/FastFlow/Web/webapp.html> [bilder-ordner]
const { chromium } = require('playwright');
let fails = 0; const T = (n, c, x = '') => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : '  ' + x)); };
(async () => { try {
  const b = await chromium.launch(); const shots = process.argv[3];
  const day = 86400000;
  const sub = { st: { state: 'none', trialEligible: true, price: '9,99 €' }, buy: 'success', restore: 'ok', calls: [] };
  let stored = null;
  const open = async (initial, { native = true, w = 390, h = 844 } = {}) => {
    stored = initial; const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.exposeFunction('__bridge', async m => {
      sub.calls.push(m.type);
      if (m.type === 'storage.get') return stored;
      if (m.type === 'storage.set') { try { JSON.parse(m.value); stored = m.value; return true; } catch (e) { return false; } }
      if (m.type === 'sub.status') return sub.st;
      if (m.type === 'sub.purchase') { if (sub.buy === 'success') sub.st = { state: 'trial', expires: Date.now() + 7 * day }; return { result: sub.buy }; }
      if (m.type === 'sub.restore') return { result: sub.restore };
      return true;
    });
    if (native) await p.addInitScript(() => { try { localStorage.setItem('ff-consent-at', '1'); } catch (e) {} window.webkit = { messageHandlers: { fastflow: { postMessage: m => window.__bridge(m) } } }; });
    await p.goto('file://' + process.argv[2]); await p.waitForFunction(() => state.ready === true); await p.waitForTimeout(500);
    return { p, ctx, errs };
  };
  const onboard = async p => { await p.click('#obNext'); await p.fill('#obName', 'Noel'); await p.click('#obNext'); await p.check('#obAdult'); await p.check('#obHealth'); await p.check('#obConsent'); await p.click('#obNext'); await p.fill('#obStart', '09:00'); await p.click('#obNext'); await p.click('#obFinish'); await p.waitForTimeout(1200); };
  const vis = p => p.evaluate(() => ({ pay: !$('paywall').hidden, app: !$('app').hidden, tab: !$('tabbar').hidden, txt: $('paywall').innerText, ovf: document.documentElement.scrollWidth > innerWidth + 1 }));
  const dismiss = async p => { for (let i = 0; i < 6; i++) { const u = await p.$('.unlock button'); if (!u) break; await u.click(); await p.waitForTimeout(450); } };
  const resume = async p => { await p.evaluate(() => window.ffResume()); await p.waitForTimeout(500); };

  // 1. Neuer Nutzer: nach der Einrichtung kommt die Bezahlschranke
  let d = await open(null); await onboard(d.p);
  let v = await vis(d.p);
  T('Nach der Einrichtung: Bezahlschranke statt App', v.pay && !v.app && !v.tab);
  T('Text: 7 Tage gratis, Preis, Jahr, Kündigung, Wiederherstellen, Bedingungen', /7 Tage gratis starten/.test(v.txt) && /9,99 €/.test(v.txt) && /pro Jahr/.test(v.txt) && /kündig/i.test(v.txt) && /Käufe wiederherstellen/.test(v.txt) && /Nutzungsbedingungen/.test(v.txt), v.txt);
  T('Kein Schließen-Knopf (Zugang nur mit Abo)', !(await d.p.$('#paywall [aria-label*="chließen"], #paywall .close')));
  T('Kein Überlauf nach rechts', !v.ovf);
  if (shots) await d.p.screenshot({ path: shots + '/paywall-neu.png' });
  // 2. Kauf abgebrochen
  sub.buy = 'cancelled'; await d.p.click('#pwBuy'); await d.p.waitForTimeout(400);
  v = await vis(d.p); T('Abbruch: weiter Bezahlschranke, freundliche Meldung', v.pay && !v.app && /Kein Problem/.test(v.txt), v.txt);
  // 3. Kauf ausstehend, Fehler, Store nicht erreichbar
  for (const [r, re] of [['pending', /Freigabe/], ['error', /nicht geklappt/], ['unavailable', /nicht erreichbar/]]) { sub.buy = r; await d.p.click('#pwBuy'); await d.p.waitForTimeout(400); v = await vis(d.p); T('Kauf ' + r + ': Schranke bleibt, Meldung passt', v.pay && !v.app && re.test(v.txt), v.txt); }
  // 4. Kauf erfolgreich: App öffnet sich
  sub.buy = 'success'; await d.p.click('#pwBuy'); await d.p.waitForTimeout(1500);
  v = await vis(d.p); T('Nach dem Kauf: App offen, Schranke weg, Tabs da', !v.pay && v.app && v.tab);
  await dismiss(d.p); await d.p.click('a[data-tab="profil"]'); await d.p.waitForTimeout(500);
  const card = await d.p.evaluate(() => document.querySelector('[data-view="profil"]').innerText);
  T('Profil zeigt Abo-Karte mit Gratis-Tagen und „Abo verwalten“', /7 Gratis-Tage laufen bis \d\d\.\d\d\.\d{4}/.test(card) && /Abo verwalten/.test(card), card.slice(0, 300));
  await d.p.click('[data-act="submanage"]'); await d.p.waitForTimeout(200);
  T('„Abo verwalten“ ruft Apples Verwaltung auf', sub.calls.includes('sub.manage'));
  T('Abo-Status steht nicht in der Datendatei (nichts zu verlieren)', !/"sub"|trial|expires/i.test(stored));
  // 5. Testzeit vorbei, kein Abo mehr: Schranke kommt zurück, Daten bleiben
  await d.p.evaluate(async () => { for (let k = 1; k <= 3; k++) { const e = new Date(2026, 10, 10 + k, 12).getTime(); await store.putSession({ id: 's_x' + k, v: 2, start: e - 16 * 3600000, actualEnd: e, plannedStart: e - 16 * 3600000, plannedEnd: e, target: 960, manual: true }); } });
  await d.p.waitForTimeout(500);
  sub.st = { state: 'none', trialEligible: false, price: '9,99 €' }; await resume(d.p);
  v = await vis(d.p);
  T('Abo abgelaufen: Bezahlschranke, App verborgen', v.pay && !v.app && !v.tab);
  T('Abgelaufen: freundlicher Text, kein „7 Tage gratis starten“, Knopf „Jetzt abonnieren“', /Willkommen zurück/.test(v.txt) && /Daten sind sicher/.test(v.txt) && /Jetzt abonnieren/.test(v.txt) && !/7 Tage gratis starten/.test(v.txt), v.txt);
  if (shots) await d.p.screenshot({ path: shots + '/paywall-abgelaufen.png' });
  const kept = await d.p.evaluate(() => ({ s: state.sessions.length, n: state.profile.name })); T('Daten bleiben bei abgelaufenem Abo erhalten', kept.s >= 3 && kept.n === 'Noel', JSON.stringify(kept));
  // 6. Wiederherstellen ohne / mit Abo
  sub.restore = 'ok'; await d.p.click('#pwRestore'); await d.p.waitForTimeout(500); v = await vis(d.p);
  T('Wiederherstellen ohne Abo: Meldung, Schranke bleibt', v.pay && /kein aktives Abo/.test(v.txt), v.txt);
  sub.st = { state: 'active', expires: Date.now() + 300 * day }; await d.p.click('#pwRestore'); await d.p.waitForTimeout(1200); v = await vis(d.p);
  T('Wiederherstellen mit Abo: App öffnet sich, alte Daten da', !v.pay && v.app && await d.p.evaluate(() => state.sessions.length >= 3));
  await dismiss(d.p); await d.p.click('a[data-tab="profil"]'); await d.p.waitForTimeout(400);
  T('Profil: „Jahresabo ist aktiv“', /Jahresabo ist aktiv/.test(await d.p.evaluate(() => document.querySelector('[data-view="profil"]').innerText)));
  // 7. Abo läuft unterwegs ab oder wird gekündigt und abgelaufen
  sub.st = { state: 'none', trialEligible: false, price: '9,99 €' }; await d.p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await resume(d.p);
  T('Rückkehr in die App prüft den Zugang erneut', (await vis(d.p)).pay);
  T('Keine JS-Fehler', d.errs.length === 0, d.errs.join());
  await d.ctx.close();
  // 8. Kaltstart mit aktivem Abo / ohne Abo
  sub.st = { state: 'trial', expires: Date.now() + 3 * day };
  const snap = stored; d = await open(snap); v = await vis(d.p);
  T('Start mit Gratis-Woche/Abo: direkt in die App', !v.pay && v.app && v.tab);
  await d.ctx.close(); sub.st = { state: 'none', trialEligible: false, price: '9,99 €' };
  d = await open(snap); v = await vis(d.p);
  T('Start ohne Abo: Bezahlschranke, kein App-Inhalt sichtbar', v.pay && !v.app && !v.tab);
  // 9. Store nicht erreichbar: kein Preis, kein Kaufknopf, Erneut versuchen
  await d.ctx.close(); sub.st = { state: 'none', storeError: true }; d = await open(snap); v = await vis(d.p);
  T('Ohne Preis: Hinweis und „Erneut versuchen“, kein Kaufknopf', v.pay && /Erneut versuchen/.test(v.txt) && !(await d.p.$('#pwBuy')), v.txt);
  sub.st = { state: 'none', trialEligible: true, price: '9,99 €' }; await d.p.click('#pwRetry'); await d.p.waitForTimeout(500);
  T('Nach „Erneut versuchen“ erscheint der Kaufknopf', !!(await d.p.$('#pwBuy')));
  await d.ctx.close();
  // 10. Bridge ohne Antwort (null): Schranke, kein Absturz
  sub.st = null; d = await open(snap); v = await vis(d.p);
  T('Store-Antwort fehlt: Bezahlschranke statt Absturz', v.pay && !v.app && d.errs.length === 0, d.errs.join());
  await d.ctx.close(); sub.st = { state: 'none', trialEligible: true, price: '9,99 €' };
  // 11. Browser/Chat-Version ohne iOS: keine Schranke, keine Abo-Karte
  d = await open(null, { native: false }); await onboard(d.p); v = await vis(d.p);
  T('Browser-Version: keine Bezahlschranke', !v.pay && v.app);
  await dismiss(d.p); await d.p.click('a[data-tab="profil"]'); await d.p.waitForTimeout(400);
  T('Browser-Version: keine Abo-Karte', !/Abo verwalten/.test(await d.p.evaluate(() => document.body.innerText)));
  await d.ctx.close();
  // 12. Kleine und große Handys: nichts läuft über
  sub.st = { state: 'none', trialEligible: true, price: '9,99 €' };
  for (const [w, h] of [[280, 560], [320, 568], [360, 640], [375, 667], [390, 844], [430, 932], [768, 1024], [844, 390]]) {
    d = await open(snap, { w, h }); const r = await d.p.evaluate(() => { const bad = [...document.querySelectorAll('#paywall *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length; const buy = $('pwBuy'); return { bad, ovf: document.documentElement.scrollWidth > innerWidth + 1, buy: !!buy, sc: $('paywall').scrollHeight > $('paywall').clientHeight }; });
    T(`Schranke ${w}×${h}: nichts abgeschnitten, Kaufknopf erreichbar`, r.bad === 0 && !r.ovf && r.buy, JSON.stringify(r));
    if (shots && w === 320) await d.p.screenshot({ path: shots + '/paywall-320.png' });
    await d.ctx.close();
  }
  console.log(fails ? 'FEHLER: ' + fails : 'ALLES BESTANDEN');
  await b.close(); process.exit(fails ? 1 : 0);
} catch (e) { console.log('FAIL', String(e.message).split('\n').slice(0, 8).join('\n')); process.exit(1); } })();

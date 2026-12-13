// Erzeugt die App-Store-Bilder aus der echten Web-Oberfläche (Chromium, 430x932 @3x = 1290x2796) mit Beispieldaten.
// Aufruf: node storeshots.js <Pfad zu webapp.html> <Ausgabeordner>
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[3];
  const b = await chromium.launch({ args: ['--lang=de-DE'], env: { ...process.env, LANGUAGE: 'de', LANG: 'de_DE.UTF-8', LC_ALL: 'de_DE.UTF-8' } });
  const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, hasTouch: true, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', e => console.log('JS-FEHLER', e.message));
  const dismiss = async () => { for (let i = 0; i < 6; i++) { const u = await p.$('.unlock button'); if (!u) break; await u.click(); await p.waitForTimeout(350); } };
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(800);
  await p.click('#obNext'); await p.waitForTimeout(300);
  await p.fill('#obName', 'Mia'); await p.click('#obNext'); await p.waitForTimeout(300);
  await p.check('#obAdult'); await p.check('#obHealth'); await p.check('#obConsent'); await p.click('#obNext'); await p.waitForTimeout(300);
  await p.click('#obNext'); await p.waitForTimeout(300);
  await p.click('#obFinish'); await p.waitForTimeout(1600);
  await dismiss();
  await p.evaluate(async () => {
    const real = new Date(); let n = 0;
    for (const q of fastPairs(addDays(real, -14), real, state.plan)) { n++; await store.putSession({ id: 's_' + dayKey(new Date(q.day)), v: 2, start: q.start, actualEnd: q.end, plannedStart: q.plannedStart, plannedEnd: q.plannedEnd, target: q.target, manual: true }); }
    for (let k = 14; k >= 0; k--) { const d = addDays(real, -k); await store.putWeight({ id: 'w_' + toDateInput(d), date: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 8).getTime(), kg: Math.round((84 - (14 - k) * 0.15 + Math.sin(k * 1.7) * 0.6) * 10) / 10 }); }
    renderView(false);
  });
  await p.waitForTimeout(1500); await dismiss(); await p.waitForTimeout(500);
  const shot = async (name, y = 0) => { await dismiss(); await p.evaluate(y => { document.querySelectorAll('.toast, .ripple, .confetti, .pearlburst').forEach(x => x.remove()); const bu = document.getElementById('bubble'); if (bu) bu.style.display = 'none'; window.scrollTo(0, 0); document.querySelectorAll('*').forEach(e => { if (e.scrollTop > 0) e.scrollTop = 0; }); if (y) { window.scrollTo(0, y); document.querySelectorAll('.view-host, #app, main').forEach(e => { e.scrollTop = y; }); } }, y); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/${name}.png` }); console.log('ok', name); };
  await p.click('a[data-tab="heute"]'); await p.waitForTimeout(900);
  await p.click('[data-water="1"]').catch(() => {}); await p.waitForTimeout(300); await p.click('[data-water="1"]').catch(() => {}); await p.waitForTimeout(500);
  await shot('1-heute'); await shot('5-koerper', 700);
  await p.click('a[data-tab="plan"]'); await p.waitForTimeout(900); await shot('2-plan');
  await p.click('a[data-tab="analyse"]'); await p.waitForTimeout(1200); await shot('3-analyse');
  await p.click('a[data-tab="gewicht"]'); await p.waitForTimeout(1000); await shot('4-gewicht');
  await b.close();
})();
